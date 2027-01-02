// Short replies to the question just asked, resolved without the model. Ordinals are safe only
// because question wording and option order are owned by the engine (replies.ts).
import { asksForBudgetHelp, dropsWork, isOtherCost, refusesBudget, statedScope } from './evidence.js';
import { statedAmounts } from './money.js';
import { NEGATION, normalize, splitClauses } from './text.js';
import type { CandidateFact, MaterializableField, NextBestAction } from './types.js';

export const FIELDS_BY_ACTION: Partial<Record<NextBestAction, MaterializableField[]>> = {
  ASK_PROJECT_CONTEXT: ['project_type'],
  ASK_ZIP: ['zip'],
  ASK_SCOPE: ['project_scope'],
  ASK_BUDGET: ['budget_amount', 'budget_source'],
  ASK_SIZE_CLASS: ['size_class'],
  ASK_LAYOUT_CHANGE: ['layout_change'],
  ASK_PRODUCT_OR_APPLIANCE: ['product_level', 'appliance_tier'],
  ASK_CUSTOMER_VALUE: ['primary_pain_points', 'primary_must_haves'],
  ASK_SCOPE_OR_BUDGET: ['project_scope', 'budget_amount'],
  // After the close a new scope or budget is still heard.
  NURTURE: ['project_scope', 'budget_amount'],
};

// Same order as the options in the question wording. null = the option carries no value by itself
// ("I have a number in mind" still needs the number).
const OPTIONS: Partial<Record<NextBestAction, { field: MaterializableField; values: (string | null)[] }>> = {
  ASK_PROJECT_CONTEXT: { field: 'project_type', values: ['occupied_remodel', 'vacant_remodel', 'new_construction'] },
  ASK_SCOPE: { field: 'project_scope', values: ['cabinetry_only', 'cabinetry_install', 'full_kitchen_project'] },
  ASK_BUDGET: { field: 'budget_source', values: [null, 'SYSTEM_ASSISTED'] },
  ASK_SIZE_CLASS: { field: 'size_class', values: ['COMPACT', 'STANDARD', 'LARGE', 'VERY_LARGE'] },
  ASK_LAYOUT_CHANGE: {
    field: 'layout_change',
    values: ['KEEP_BASIC_LAYOUT', 'MODERATE_CHANGE', 'MAJOR_RECONFIGURATION'],
  },
  ASK_PRODUCT_OR_APPLIANCE: { field: 'product_level', values: ['STANDARD_CUSTOM', 'PREMIUM_CUSTOM'] },
};

export type ShortAnswer = { kind: 'ambiguous' } | { kind: 'fact'; fact: CandidateFact } | null;

export function resolveShortAnswer(asked: NextBestAction, message: string): ShortAnswer {
  const text = normalize(message);
  const fact = (field: MaterializableField, value: string | number): ShortAnswer => ({
    kind: 'fact',
    fact: { field, value, confidence: 'high', evidence: message },
  });

  // A bare yes/no to a choice (or open) question says nothing about which one.
  if (/^(yes|yeah|yep|yup|sure|ok|okay|correct|right|no|nope)( please| thanks)?$/.test(text)) {
    return { kind: 'ambiguous' };
  }

  const ordinal = text.match(/^(?:the )?(first|second|third|fourth|last|1|2|3|4)(?: one| option)?(?: please)?$/);
  const options = OPTIONS[asked];
  if (ordinal && options) {
    const word = ordinal[1]!;
    const index =
      word === 'last' ? options.values.length - 1 : { first: 0, second: 1, third: 2, fourth: 3 }[word] ?? Number(word) - 1;
    const value = options.values[index];
    return value ? fact(options.field, value) : { kind: 'ambiguous' };
  }

  if (asked === 'ASK_SCOPE') {
    const scope = clearScope(message);
    if (scope) return fact('project_scope', scope);
  }

  if (asked === 'ASK_BUDGET') {
    // A stated amount comes first: "not sure, maybe eighty grand" is an answer.
    const amount = clearAmount(message);
    if (amount !== null) return fact('budget_amount', amount);
    if (statedAmounts(message).length === 0) {
      if (refusesBudget(message)) return fact('budget_source', 'CUSTOMER_REFUSED');
      if (asksForBudgetHelp(message)) return fact('budget_source', 'SYSTEM_ASSISTED');
    }
  }

  return null;
}

// Resolved without the model only when there is one reading; anything else is left open.
function clearScope(message: string): string | null {
  if (/\?|\b(not sure|unsure)\b/i.test(message)) return null;
  const hedged = splitClauses(message).some(
    ({ text, negated }) => !negated && /\b(maybe|perhaps|might|possibly|depends|or)\b/.test(text),
  );
  return hedged ? null : statedScope(message);
}

function clearAmount(message: string): number | null {
  const amounts = statedAmounts(message);
  const [only] = amounts;
  return amounts.length === 1 && only!.min === only!.max && !isOtherCost(message) ? only!.min : null;
}

// Agreement or doubt, as opposed to a refusal or an unrelated reply.
const WILLING =
  /^(yes|yeah|yep|yup|sure|ok|okay|maybe|possibly|either|both|first|second)\b|\b(scope|budget|change|changing|raise|increase|higher|more|add|stretch|reduce|lower|cut|smaller|cheaper|less|adjust|flexible|unsure|help|suggest|recommend|cabinets?|install\w*)\b/;
const FIXED = /\b(keep|leave|stays?|same|fixed|final|firm|max|maximum|(all|everything) (we|i) have)\b/;

// The reply to "would you like to change the scope or the budget?" (QUAL-MISMATCH-001).
export function resolveMismatchAnswer(message: string, timesAsked: number): { facts: CandidateFact[]; willing: boolean } {
  const facts: CandidateFact[] = [];
  const add = (field: MaterializableField, value: string | number) =>
    facts.push({ field, value, confidence: 'high', evidence: message });

  // The second wording lists the three scopes in the ASK_SCOPE order.
  const ordinal = timesAsked > 1 ? resolveShortAnswer('ASK_SCOPE', message) : null;
  const scope = ordinal?.kind === 'fact' ? ordinal.fact.value : clearScope(message);
  if (scope) add('project_scope', scope as string);
  const amount = clearAmount(message);
  if (amount !== null) add('budget_amount', amount);

  const willing =
    dropsWork(message) ||
    /\b(not sure|dont know)\b/.test(normalize(message)) ||
    splitClauses(message).some(({ text, negated }) => {
      const words = normalize(text).replace(/^the /, '');
      return !negated && !NEGATION.test(words) && WILLING.test(words) && !FIXED.test(words);
    });
  return { facts, willing };
}
