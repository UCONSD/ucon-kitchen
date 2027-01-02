import { correctsBudget, hasEvidence, isAboutBudget, isQuoted, isTypedZip, reopensBudget } from './evidence.js';
import { isServiceable } from './serviceability.js';
import { FIELDS_BY_ACTION, resolveMismatchAnswer, resolveShortAnswer } from './shortAnswer.js';
import { BUDGET_SOURCES } from './types.js';
import type {
  ApplianceTier,
  BudgetSource,
  CandidateFact,
  LayoutChange,
  MaterializableField,
  ProductLevel,
  ProjectEvent,
  ProjectScope,
  ProjectState,
  ProjectType,
  SizeClass,
} from './types.js';

// Upper sanity ceiling for a materialized budget figure. Not a business/qualification rule
// (those live in budgetFloor.ts) — purely a validation guard to reject absurd or injected
// amounts. Generous enough that no realistic kitchen budget is rejected; revisit from real leads.
const MAX_BUDGET_AMOUNT = 10_000_000;

// Runtime guard so an arbitrary LLM-proposed string can never be cast into BudgetSource.
function isBudgetSource(value: string): value is BudgetSource {
  return (BUDGET_SOURCES as readonly string[]).includes(value);
}

// Fields that set the budget floor or verdict: high confidence plus the homeowner's own words.
const EVIDENCE_FIELDS: MaterializableField[] = ['project_scope', 'budget_amount', 'budget_source'];

// Confidence-gated materialization. high -> write + fact.captured; medium -> held as a soft
// correction, unless it answers the question just asked; low -> ignored. project_scope and budget
// are never written or held without evidence. The LLM only proposes candidates — this function is
// the only place ProjectState is written.
export function applyCandidateFacts(
  state: ProjectState,
  candidates: CandidateFact[],
  userMessages: string[] = [],
): { state: ProjectState; events: ProjectEvent[] } {
  let next: ProjectState = { ...state, pending_corrections: [...state.pending_corrections] };
  const events: ProjectEvent[] = [];
  const latest = userMessages.slice(-1);

  const last = state.next_best_action;
  const asked = last && (last === 'NURTURE' || (state.asked[last] ?? 0) > 0) ? last : null;
  const askedFields = (asked && FIELDS_BY_ACTION[asked]) || [];
  const short = asked && latest[0] !== undefined ? resolveShortAnswer(asked, latest[0]) : null;

  const mismatch =
    (asked === 'ASK_SCOPE_OR_BUDGET' || asked === 'NURTURE') && latest[0] !== undefined
      ? resolveMismatchAnswer(latest[0], state.asked.ASK_SCOPE_OR_BUDGET ?? 0)
      : null;
  const trustedFacts = short?.kind === 'fact' ? [short.fact] : (mismatch?.facts ?? []);

  let proposed = candidates;
  // "Yes" to a choice question: the model would have to guess, so nothing it says counts.
  if (short?.kind === 'ambiguous') {
    proposed = candidates.filter((c) => !askedFields.includes(c.field) && !EVIDENCE_FIELDS.includes(c.field));
  }
  if (short?.kind === 'fact') {
    proposed = [...candidates.filter((c) => !askedFields.includes(c.field)), short.fact];
  }

  if (mismatch) {
    const resolved = mismatch.facts.map((f) => f.field);
    proposed = [
      // Refusing or asking for help here does not unsay the declared amount: only a new amount or
      // scope reopens the verdict.
      ...proposed.filter((c) => !resolved.includes(c.field) && c.field !== 'budget_source'),
      ...mismatch.facts,
    ];
  }

  for (const candidate of proposed) {
    if (candidate.confidence === 'low') continue;
    const trusted = trustedFacts.includes(candidate);
    const guarded = EVIDENCE_FIELDS.includes(candidate.field);
    const answersQuestion = askedFields.includes(candidate.field);

    if (guarded) {
      if (candidate.confidence !== 'high') continue;
      // A direct answer to the question just asked is its own quote: the model's quote can be
      // missing or paraphrased, and the reply must still name the thing (evidence.ts).
      // A known value is replaced only by the latest message, so a re-sent old one cannot return.
      const quoted =
        hasEvidence(candidate, isKnown(next, candidate.field) ? latest : userMessages) ||
        (answersQuestion && hasEvidence({ ...candidate, evidence: latest[0] }, latest));
      if (!trusted && !quoted) continue;
      if (!trusted && !budgetMayChange(next, candidate, answersQuestion, latest[0] ?? '')) continue;
    }

    if (candidate.field === 'zip' && !isTypedZip(String(candidate.value), userMessages)) continue;

    const written = writeField(next, candidate.field, candidate.value);
    // Invalid value: no write, no event, no pending entry — the question stays open.
    if (written === null) continue;
    // Already known: the model re-sends facts every turn; do not log them again.
    if (JSON.stringify(written) === JSON.stringify(next)) continue;

    if (candidate.confidence === 'medium' && !answersQuestion) {
      next.pending_corrections = [
        ...next.pending_corrections.filter((c) => c.field !== candidate.field),
        { field: candidate.field, value: candidate.value },
      ];
      continue;
    }

    // A known value changes only when the homeowner's latest message says so.
    if (isKnown(next, candidate.field) && !trusted && !answersQuestion && !isQuoted(candidate.evidence, latest)) continue;

    next = written;
    next.pending_corrections = next.pending_corrections.filter((c) => c.field !== candidate.field);
    events.push({
      type: 'fact.captured',
      payload: {
        key: candidate.field,
        value: candidate.value,
        source: trusted ? 'short_answer' : 'llm_inferred',
        confidence: candidate.confidence,
      },
      actor: trusted ? 'system' : 'llm',
      created_at: new Date().toISOString(),
    });
  }

  if (asked === 'ASK_SCOPE_OR_BUDGET') {
    const changed = next.project_scope !== state.project_scope || next.budget_amount !== state.budget_amount;
    next.open_to_change = !changed && (mismatch?.willing ?? false);
  }

  return { state: next, events };
}

// Asking for help with storage is not asking for help with the budget, and the price of a fridge is
// not the budget: a budget field moves only when the message is about the budget.
function budgetMayChange(
  state: ProjectState,
  { field, value }: CandidateFact,
  answersQuestion: boolean,
  message: string,
): boolean {
  if (answersQuestion || field === 'project_scope') return true;
  const isDeclared = state.budget_source === 'CUSTOMER_DECLARED';
  if (field === 'budget_amount') return !isDeclared || correctsBudget(message);
  return isDeclared ? reopensBudget(message) : value !== 'SYSTEM_ASSISTED' || isAboutBudget(message);
}

// Scalar fields only: pain points and must-haves accumulate.
function isKnown(state: ProjectState, field: MaterializableField): boolean {
  if (field === 'primary_pain_points' || field === 'primary_must_haves') return false;
  const value = state[field];
  return value !== null && value !== 'UNKNOWN' && value !== 'unknown_scope';
}

const ALLOWED: Partial<Record<MaterializableField, readonly string[]>> = {
  project_type: ['occupied_remodel', 'vacant_remodel', 'new_construction'],
  project_scope: ['cabinetry_only', 'cabinetry_install', 'full_kitchen_project'],
  size_class: ['COMPACT', 'STANDARD', 'LARGE', 'VERY_LARGE'],
  layout_change: ['KEEP_BASIC_LAYOUT', 'MODERATE_CHANGE', 'MAJOR_RECONFIGURATION'],
  product_level: ['STANDARD_CUSTOM', 'PREMIUM_CUSTOM', 'ARCHITECTURAL_CUSTOM'],
  appliance_tier: ['MAINSTREAM', 'PREMIUM', 'LUXURY_INTEGRATED'],
};

// Returns the updated state, or null when the engine rejects the candidate as invalid.
function writeField(
  state: ProjectState,
  field: MaterializableField,
  value: CandidateFact['value'],
): ProjectState | null {
  const allowed = ALLOWED[field];
  if (allowed && !allowed.includes(String(value))) return null;
  switch (field) {
    case 'project_type':
      return { ...state, project_type: String(value) as ProjectType };
    case 'zip': {
      const zip = String(value);
      return { ...state, zip, serviceable: isServiceable(zip) };
    }
    case 'project_scope':
      return { ...state, project_scope: String(value) as ProjectScope };
    case 'budget_amount': {
      // Money-adjacent: coerce once and require a sane, positive amount within a generous ceiling.
      // An invalid figure (NaN, <= 0, absurdly large, or non-numeric text/array) is rejected — we
      // write neither the amount nor a derived budget_source, so ASK_BUDGET stays unresolved rather
      // than advancing on garbage. A valid stated amount IS a declared budget, so budget_source is
      // derived here (a refusal or request for help carries no
      // amount).
      const amount = Number(value);
      if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_BUDGET_AMOUNT) return null;
      return { ...state, budget_amount: amount, budget_source: 'CUSTOMER_DECLARED' };
    }
    case 'budget_source': {
      // Never trust an arbitrary LLM string on a money-adjacent field: accept only the declared
      // BudgetSource enum values. An unrecognized value is rejected so it can't mark the budget
      // "handled" and let ASK_BUDGET advance without a valid handled-budget state.
      const source = String(value);
      // CUSTOMER_DECLARED only ever comes with an amount (above); alone it would mark the budget
      // handled without a number.
      if (!isBudgetSource(source) || source === 'UNKNOWN') return null;
      if (source === 'CUSTOMER_DECLARED') return state.budget_amount === null ? null : state;
      return { ...state, budget_source: source };
    }
    case 'size_class':
      return { ...state, size_class: String(value) as SizeClass };
    case 'layout_change':
      return { ...state, layout_change: String(value) as LayoutChange };
    case 'product_level':
      return { ...state, product_level: String(value) as ProductLevel };
    case 'appliance_tier':
      return { ...state, appliance_tier: String(value) as ApplianceTier };
    case 'primary_pain_points':
      return { ...state, primary_pain_points: mergeArray(state.primary_pain_points, value) };
    case 'primary_must_haves':
      return { ...state, primary_must_haves: mergeArray(state.primary_must_haves, value) };
  }
}

// Pain points / must-haves accumulate across turns rather than overwrite (a homeowner's
// narrative reveals them incrementally). Capped at 4 — this slice only requires 1-2.
function mergeArray(existing: string[], value: CandidateFact['value']): string[] {
  const incoming = Array.isArray(value) ? value : [String(value)];
  const merged = [...existing];
  for (const item of incoming) {
    if (!merged.includes(item)) merged.push(item);
  }
  return merged.slice(0, 4);
}
