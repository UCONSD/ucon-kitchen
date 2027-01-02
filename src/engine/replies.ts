// The engine owns every question, the budget statement and what may never be said. The model
// contributes only an acknowledgement or a summary, which is filtered here.
import { budgetVerdict, type BudgetVerdict } from './budgetFloor.js';
import { evaluateHardFloor } from './hardFloor.js';
import type { NextBestAction, ProjectState } from './types.js';

// [first wording, second wording]. Option order must match OPTIONS in shortAnswer.ts.
export const QUESTIONS: Partial<Record<NextBestAction, [string, string]>> = {
  ASK_PROJECT_CONTEXT: [
    'What kind of project is this: remodeling a kitchen you live with now, remodeling a vacant property, or new construction?',
    'To put it another way, which fits best: you are living in the home, the home is empty, or it is still being built?',
  ],
  ASK_ZIP: [
    'What ZIP code is the project in?',
    'I still need the location to go further — could you type the five digits of the project ZIP?',
  ],
  ASK_SCOPE: [
    'Which are you after: cabinets only, cabinets plus installation, or a full kitchen project with walls, plumbing or electrical?',
    'Let me put it differently: should we just supply cabinets, supply and install them, or take on the whole kitchen including construction work?',
  ],
  ASK_BUDGET: [
    'Do you already have a budget number in mind, or would you like help working out a range?',
    'In other words: if you have a figure, what is it? If not, just say you would like help with it.',
  ],
  ASK_SIZE_CLASS: [
    'Roughly how big is the kitchen: compact, average, large, or very large?',
    'Think of cooking with others in there — is it tight for one, fine for two, roomy, or huge?',
  ],
  ASK_LAYOUT_CHANGE: [
    'Are you keeping the basic layout, making a moderate change, or doing a major reconfiguration?',
    'Put another way: do things stay where they are, do a few things move, or do walls or plumbing move?',
  ],
  ASK_PRODUCT_OR_APPLIANCE: [
    'Which is closer to what you picture: a well-designed custom kitchen with good materials, or premium finishes, specialty details and high-end appliances?',
    'Would you rather put the money into solid, practical quality, or into premium finishes and top-tier appliances?',
  ],
  ASK_CUSTOMER_VALUE: [
    'What bothers you most about the current kitchen, or what would you most love the new one to have?',
    'If the new kitchen could fix just one thing for you, what would it be?',
  ],
  // The second wording is the follow-up to a "yes" and lists the scopes in the ASK_SCOPE order.
  ASK_SCOPE_OR_BUDGET: [
    'Would you like to change the scope or the budget?',
    'What should I change it to: cabinets only, cabinets plus installation, a full kitchen project, or a different budget number?',
  ],
};

const VERDICT_TEXT: Record<BudgetVerdict, string | null> = {
  BELOW_FLOOR: 'Your budget and the scope you described do not match.',
  NO_OBVIOUS_MISMATCH:
    "I don't see an obvious mismatch between your budget and this scope, but a designer needs to confirm that.",
  NO_VERDICT: null,
};

export const OUT_OF_AREA_TEXT =
  "That ZIP is outside our current San Diego service area, so I can't take this further here. Thank you for telling me about your kitchen.";

const CLOSE_TEXT = "I can't take this further here. Thank you for telling me about your kitchen.";

const MISSING_LABEL: Record<string, string> = {
  project_type: 'the type of project',
  zip: 'the ZIP code',
  project_scope: 'the scope of work',
  budget: 'the budget approach',
  size_class: 'the kitchen size',
  layout_change: 'the layout plans',
  product_level_or_appliance_tier: 'the level of finishes',
  pain_point_or_must_have: 'what matters most to you',
};

// The engine owns all talk about money, verdicts and what happens next, so any model sentence that
// touches them is dropped whole. Phrase lists of "bad verdicts" leaked in live runs.
const FORBIDDEN = [
  // Money.
  /\$\s?\d|\b(budget\w*|price\w*|pricing|cost\w*|afford\w*|spend\w*|invest\w*|range|figure|amount|grand|\d+(\.\d+)?\s?k)\b/i,
  // Sufficiency.
  /\b(adequate\w*|aligns?|aligned|alignment|realistic\w*|sufficient\w*|suffices?|doable|feasible)\b/i,
  /\benough\b(?! (counter|storage|space|room|light|cabinet|seating|prep))/i,
  // Promises nothing behind them: no persistence, no handoff yet.
  /\b(designer\w*|team|consultation|schedul\w*|next steps?|connect you|reach(es|ing)? out|be in touch|get back to you|contact you|follow(ing)? up|call you|on file|saved?|flagg(ed|ing)|retain\w*)\b/i,
  // Speaking for the company: the model may only acknowledge or summarize the homeowner's words.
  /\b(we|us|our|ours|ucon|experts?|professionals?)\b/i,
  // Offers of help.
  /\bI( can|'ll| will| could|'d (love|like|be)| would (love|like|be)|('m| am) (happy|glad|ready|here|able|excited) to)\b|\b(let me|(happy|glad|here) to (help|assist))\b/i,
  // Reassurance.
  /\b(in \w+ hands|rest assured|(don't|no need to) worry|count on|leave (it|this|that) to|right place|take care of|look(ing)? forward)\b/i,
];

export function isForbidden(sentence: string): boolean {
  const text = sentence.replace(/’/g, "'");
  return FORBIDDEN.some((pattern) => pattern.test(text));
}

function safeSentences(draft: string): string[] {
  return draft
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s && !s.includes('?') && !isForbidden(s));
}

// The model's text is used only where it can add something: not on a re-asked question (it tends
// to "confirm" what was never said) and not after delivery (it tends to promise next steps).
export function usesDraft(mandate: NextBestAction, before: ProjectState): boolean {
  if (mandate === 'OUT_OF_AREA_REVIEW' || mandate === 'NURTURE' || before.conversation_stage === 'FIRST_VALUE') return false;
  return (before.asked[mandate] ?? 0) === 0;
}

export interface ReplyInput {
  mandate: NextBestAction;
  before: ProjectState;
  state: ProjectState;
  draft: string;
}

export function composeReply({ mandate, before, state, draft }: ReplyInput): string {
  if (mandate === 'OUT_OF_AREA_REVIEW') return OUT_OF_AREA_TEXT;
  if (mandate === 'NURTURE') {
    const changed = before.project_scope !== state.project_scope || before.budget_amount !== state.budget_amount;
    return changed
      ? `Thank you for that. The budget and the scope still do not match, so ${CLOSE_TEXT}`
      : `Understood. With the scope and the budget as they are, ${CLOSE_TEXT}`;
  }

  const parts = usesDraft(mandate, before) ? safeSentences(draft) : [];
  const justAskedForHelp = before.budget_source !== 'SYSTEM_ASSISTED' || before.conversation_stage === 'FIRST_VALUE';
  if (state.budget_source === 'SYSTEM_ASSISTED' && justAskedForHelp) {
    parts.push("No problem — I won't guess a number; a designer can help work out a range.");
  }

  if (mandate === 'DELIVER_FIRST_VALUE') {
    const verdict = VERDICT_TEXT[budgetVerdict(state)];
    if (verdict) parts.push(verdict);
    parts.push('A designer can take it from here.');
  } else if (mandate === 'SUMMARIZE_PROGRESS') {
    const missing = evaluateHardFloor(state).missing.map((m) => MISSING_LABEL[m] ?? m);
    parts.push(
      `I'm still missing ${missing.join(', ')}, so I can't give you an assessment yet. A designer would need to go through that with you.`,
    );
  } else {
    if (mandate === 'ASK_SCOPE_OR_BUDGET' && !before.asked[mandate]) parts.push(VERDICT_TEXT.BELOW_FLOOR!);
    const wording = QUESTIONS[mandate]!;
    parts.push(wording[Math.min(before.asked[mandate] ?? 0, 1)]!);
  }
  return parts.join(' ');
}
