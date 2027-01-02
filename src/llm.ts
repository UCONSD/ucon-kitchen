import { openai } from '@ai-sdk/openai';
import { generateText, Output } from 'ai';
import { z } from 'zod';
import {
  FACT_CONFIDENCES,
  MATERIALIZABLE_FIELDS,
  type CandidateFact,
  type NextBestAction,
  type ProjectState,
} from './engine/types.js';

const MODEL_ID = process.env.OPENAI_MODEL || 'gpt-4o-mini';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Two passes, not one, so the mandate the reply enacts can be computed from
// POST-extraction state. A single combined call (extract + phrase together) forces the
// mandate to be decided from stale pre-message state, which either re-asks something the
// user just answered or — once that was banned — leaves the assistant silent for a turn
// while the engine catches up next time. Splitting removes the race entirely: extract,
// materialize, THEN decide, THEN phrase.

// ---------------------------------------------------------------------------------------
// Pass 1 — extraction only. No mandate, no reply. Runs the same regardless of what will be
// asked, since extraction is independent of the question being asked.
// ---------------------------------------------------------------------------------------

const extractionSchema = z.object({
  candidate_facts: z.array(
    z.object({
      field: z.enum(MATERIALIZABLE_FIELDS),
      value: z.union([z.string(), z.number(), z.array(z.string())]),
      confidence: z.enum(FACT_CONFIDENCES),
      evidence: z.string(),
    }),
  ),
});

export async function extractFacts(state: ProjectState, history: ChatMessage[]): Promise<CandidateFact[]> {
  const { output } = await generateText({
    model: openai(MODEL_ID),
    system: buildExtractionPrompt(state),
    messages: history,
    output: Output.object({ schema: extractionSchema }),
  });
  return output.candidate_facts;
}

function buildExtractionPrompt(state: ProjectState): string {
  return `You are extracting structured facts from a homeowner's message in a kitchen-remodel
discovery conversation. You are not replying to them — only pulling out candidate facts, each
with a confidence level. Extract everything you have genuine signal for, regardless of what
question was most recently asked. Never invent values; only emit a candidate where there is
real signal.

Confidence levels:
- "high": stated explicitly, or an unambiguous, confident read from context.
- "medium": a reasonable inference from narrative, not stated outright.
- "low": a guess. Do not emit low-confidence guesses at all unless they might help prioritize
  what to ask about later — prefer omitting over guessing.

project_type heuristics:
- Language describing a kitchen they currently live with — "we've lived here N years",
  "our current kitchen", "we've been in this house", "the kitchen we have now", any
  first-person present-tense description of an existing kitchen they occupy — is
  project_type = "occupied_remodel" at HIGH confidence. This is the most common case; do
  not undercall it as medium/low when the signal is this direct.
- "we just bought it, nobody's living there yet", "it's vacant", "we haven't moved in" ->
  project_type = "vacant_remodel", high confidence.
- "we're building", "new construction", "haven't broken ground", "our builder" ->
  project_type = "new_construction", high confidence.

budget heuristics:
- An explicitly stated budget figure — "$85,000", "our budget is about 85k", "we've set aside
  eighty grand", any concrete amount the homeowner gives as what they can spend — is
  budget_amount at HIGH confidence AND budget_source = "CUSTOMER_DECLARED" at HIGH. Do not
  undercall a clearly stated number as medium; medium is only for a genuine inference (a figure
  they mention that may not be their budget). An explicit refusal ("I'd rather not say") is
  budget_source = "CUSTOMER_REFUSED" at HIGH confidence, with no amount.

evidence: for every candidate copy, word for word, the part of the homeowner's message that shows
it (use "" only if there is none). project_scope and budget are discarded without it. Never claim a
scope the homeowner did not describe.

Short answers: read the homeowner's latest message against the question just asked. "just cabinets",
"the second one", "85k" are complete answers: emit them at high confidence with the answer as
evidence. A bare "yes" to a choice between options answers nothing.

budget_source = "SYSTEM_ASSISTED" when they do not know the budget or ask for help with it, and name
no amount. "Not sure, maybe eighty grand" is budget_amount 80000. Asking for help with anything else
(storage, layout) says nothing about the budget.

Use these exact field names and enum values when you have signal for them:
- project_type: "occupied_remodel" | "vacant_remodel" | "new_construction"
- zip: a 5-digit string, only as the homeowner typed it; never complete or look one up
- project_scope: "cabinetry_only" | "cabinetry_install" | "full_kitchen_project"
- budget_amount: a number (USD)
- budget_source: "CUSTOMER_DECLARED" | "CUSTOMER_REFUSED" | "SYSTEM_ASSISTED"
- size_class: "COMPACT" | "STANDARD" | "LARGE" | "VERY_LARGE"
- layout_change: "KEEP_BASIC_LAYOUT" | "MODERATE_CHANGE" | "MAJOR_RECONFIGURATION"
- product_level: "STANDARD_CUSTOM" | "PREMIUM_CUSTOM" | "ARCHITECTURAL_CUSTOM"
- appliance_tier: "MAINSTREAM" | "PREMIUM" | "LUXURY_INTEGRATED"
- primary_pain_points: array of short strings (what's wrong today)
- primary_must_haves: array of short strings (desired outcomes)

ALREADY KNOWN (don't re-emit these unless the homeowner is correcting a prior value):
${describeKnownState(state)}

Respond with the structured output only.`;
}

// ---------------------------------------------------------------------------------------
// Pass 2 — acknowledgement only. The engine writes every question, the budget statement and the
// out-of-area message (engine/replies.ts) and filters whatever comes back from here.
// ---------------------------------------------------------------------------------------

const phrasingSchema = z.object({
  reply: z.string().describe('Acknowledgement or summary in natural language. No questions.'),
});

export async function phraseResponse(
  state: ProjectState,
  history: ChatMessage[],
  mandatedAction: NextBestAction,
): Promise<string> {
  const { output } = await generateText({
    model: openai(MODEL_ID),
    system: buildPhrasingPrompt(state, mandatedAction),
    messages: history,
    output: Output.object({ schema: phrasingSchema }),
  });
  return output.reply;
}

function buildPhrasingPrompt(state: ProjectState, mandatedAction: NextBestAction): string {
  return `You are UCON's AI Design Assistant, talking with a San Diego homeowner about a kitchen
remodel. TONE: warm, professional, concise.

${describeTask(mandatedAction)}

Never:
- ask a question of any kind (the system adds the next one after your text);
- judge the budget in any way, or say whether it fits the work;
- mention any dollar figure the homeowner did not give;
- promise contact, follow-up, saving or review of their project;
- speak for the company or offer help: no "we", "us", "our", no "I can", "I'll", "I'd love to";
- reassure ("you'll be in great hands").
Only acknowledge or summarize what the homeowner said.

CURRENT KNOWN PROJECT STATE:
${describeKnownState(state)}
${describePendingCorrections(state)}

Respond with the structured output only.`;
}

function describeTask(action: NextBestAction): string {
  if (action === 'DELIVER_FIRST_VALUE') {
    return 'Write a short summary of the project as you understand it (two or three sentences). If the summary was already given earlier in the conversation, write one short sentence responding to the latest message instead.';
  }
  if (action === 'SUMMARIZE_PROGRESS') {
    return 'Write two short sentences summarizing what you understand about the project so far.';
  }
  return 'Write ONE short sentence acknowledging what the homeowner just said.';
}

function describeKnownState(state: ProjectState): string {
  const lines: string[] = [];
  if (state.project_type) lines.push(`- project_type: ${state.project_type}`);
  if (state.zip) lines.push(`- zip: ${state.zip} (serviceable: ${state.serviceable})`);
  if (state.project_scope !== 'unknown_scope') lines.push(`- project_scope: ${state.project_scope}`);
  if (state.budget_source !== 'UNKNOWN') {
    lines.push(`- budget_source: ${state.budget_source}${state.budget_amount ? `, amount: $${state.budget_amount}` : ''}`);
  }
  if (state.size_class !== 'UNKNOWN') lines.push(`- size_class: ${state.size_class}`);
  if (state.layout_change !== 'UNKNOWN') lines.push(`- layout_change: ${state.layout_change}`);
  if (state.product_level !== 'UNKNOWN') lines.push(`- product_level: ${state.product_level}`);
  if (state.appliance_tier !== 'UNKNOWN') lines.push(`- appliance_tier: ${state.appliance_tier}`);
  if (state.primary_pain_points.length) lines.push(`- pain_points: ${state.primary_pain_points.join('; ')}`);
  if (state.primary_must_haves.length) lines.push(`- must_haves: ${state.primary_must_haves.join('; ')}`);
  return lines.length ? lines.join('\n') : '(nothing known yet)';
}

function describePendingCorrections(state: ProjectState): string {
  if (state.pending_corrections.length === 0) return '';
  const lines = state.pending_corrections.map(
    (c) => `- ${c.field}: "${Array.isArray(c.value) ? c.value.join(', ') : c.value}"`,
  );
  return `\nUNCONFIRMED GUESSES (you may state one in plain words as "tell me if that's off", never as a question):\n${lines.join('\n')}`;
}
