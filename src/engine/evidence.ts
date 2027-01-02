// QUAL-SCOPE-001: project_scope, budget and zip are written only when the homeowner's own words say
// so. The model supplies a quote; the engine checks the quote was really said AND that the message
// it came from names the thing claimed. The model's confidence alone is never enough.
import { statedAmounts } from './money.js';
import { isList, normalize, splitClauses } from './text.js';
import type { CandidateFact, ProjectScope } from './types.js';

export function isQuoted(quote: string | undefined, messages: string[]): boolean {
  const needle = normalize(quote ?? '');
  if (!needle) return false;
  return messages.some((m) => ` ${normalize(m)} `.includes(` ${needle} `));
}

// The whole message is read, not the quote alone: a quote can cut off the "don't" before it.
export function hasEvidence(candidate: CandidateFact, userMessages: string[]): boolean {
  const { field, value, evidence } = candidate;
  return userMessages.some((message) => {
    if (!isQuoted(evidence, [message])) return false;
    if (field === 'project_scope') return statedScope(message) === value;
    if (field === 'budget_source') {
      if (statedAmounts(message).length > 0) return false; // a stated amount wins
      return value === 'SYSTEM_ASSISTED' ? asksForBudgetHelp(message) : value === 'CUSTOMER_REFUSED' && refusesBudget(message);
    }
    if (field === 'budget_amount') {
      const amount = Number(value);
      // Inside a stated range counts: "60-70k" supports 65000.
      return statedAmounts(message).some(({ min, max }) => amount >= min && amount <= max);
    }
    return true;
  });
}

// --- ZIP ----------------------------------------------------------------------------------

export function isTypedZip(value: string, messages: string[]): boolean {
  return /^\d{5}$/.test(value) && messages.some((m) => new RegExp(`(?<!\\d)${value}(?!\\d)`).test(m));
}

// --- Scope --------------------------------------------------------------------------------

const ONLY_CABINETS =
  /\b(only|just)\b( (the|a|some|our|new|need|want|replace|replacing|supply|buy|order|custom|kitchen))* cabinet|\bcabinet(s|ry)?( only| and nothing else)\b|\b(supply only|(just|only) supply)\b/;
const CABINETS = /\bcabinet(s|ry)?\b/;
const INSTALL = /\binstall/;
// Installation done by somebody else is not ours to do.
const BY_OTHERS = /\b(ourselves|myself|contractor|installer|handyman|husband|wife|someone else|own (guy|crew|people))\b/;

// "full / whole / entire" has to be about the kitchen or the project, and not a remark about it
// ("the whole kitchen is dark") or the extent of the cabinets ("cabinets for the whole kitchen").
const WHOLE_KITCHEN =
  /(?<!\b(for|throughout|across|in|around) (the |our |my )?)\b(full|whole|entire|complete|total)( (new|custom|scale|gut|blown))* (kitchen|project|remodel|renovation|reno|overhaul|makeover)\b(?! (is|are|was|has|feels|looks|seems|smells|gets|needs)\b)|\bgut(ting)? (the|our|it|job|remodel|renovation|everything)\b/;
const TRADES =
  /(?<!\b(on|along|against) (the |our )?)\bwalls?\b(?! (oven|cabinet|unit|mounted|hung|color|colour|paint|tile))|\bplumbing\b|\belectrical\b|\bwiring\b|\brewir/;
const WORK =
  /\b(mov|remov|relocat|knock|tear|take|taking|demo|open|redo|replac|rerout|rewir|updat|chang|touch|work|done|rip|includ|with)/;
const KEEP = /\b(keep|keeping|leave|leaving|stays?|staying|untouched|alone|as is|as they are|as it is)\b/;

// The one scope the message states. null when it names none, or more than one that conflict.
export function statedScope(message: string): ProjectScope | null {
  let only = false;
  let cabinets = false;
  let install = false;
  let noInstall = false;
  let full = false;
  for (const { text, negated } of splitClauses(message)) {
    const words = normalize(text);
    if (!negated) {
      only ||= ONLY_CABINETS.test(words);
      cabinets ||= CABINETS.test(words);
      if (!KEEP.test(words)) full ||= WHOLE_KITCHEN.test(words) || (TRADES.test(words) && (WORK.test(words) || isList(words.replace(/ (too|also|as well|please)$/, ''))));
    } else if (/\bcabinet(s|ry)? (without|with no|no|not)\b/.test(words)) {
      cabinets = true;
    }
    if (INSTALL.test(words)) {
      if (negated || BY_OTHERS.test(words)) noInstall = true;
      else install = true;
    }
  }
  if (full) return only || noInstall ? null : 'full_kitchen_project';
  if (install) return noInstall ? null : 'cabinetry_install';
  return only || (cabinets && noInstall) ? 'cabinetry_only' : null;
}

// "Let's skip the walls and plumbing": the scope shrinks, but to what is not said.
export function dropsWork(message: string): boolean {
  return splitClauses(message).some(({ text, negated }) => negated && TRADES.test(normalize(text)));
}

// --- Budget ------------------------------------------------------------------------------

const BUDGET_TOPIC = /\b(budget\w*|afford|price range|how much|spend(ing)?(?! (\w+ )*time))\b/;
const HELP =
  /\b(help|dont know|not (really |quite |entirely )?(sure|certain)|unsure|no idea|suggest\w*|recommend\w*|guidance|what (would|does|should)|how much|no (number|budget))\b/;
// Help or doubt about something else: "help with storage", "not sure about the layout".
const OTHER_TOPIC =
  /\b(help|sure|certain|unsure|idea|know|suggest\w*|recommend\w*|guidance)( me| us)? ((with|about|on|for|of) (?!((the|our|a|my|any|your) )?(budget|range|number|figure|price|pricing|costs?|money|amount|that|this|it)\b)|(choosing|picking|designing|planning)\b)/;
const REFUSAL =
  /\b((rather|prefer|like) not( to)?( (say|share|disclose|discuss|give|tell|talk|get into)|$)|not comfortable|(wont|not going to|dont want to) (say|share|disclose|discuss|tell)|private)\b/;

export function asksForBudgetHelp(message: string): boolean {
  return splitClauses(message).some(({ text }) => HELP.test(normalize(text)) && !OTHER_TOPIC.test(normalize(text)));
}

export function refusesBudget(message: string): boolean {
  return splitClauses(message).some(({ text }) => REFUSAL.test(normalize(text)));
}

export function isAboutBudget(message: string): boolean {
  return splitClauses(message).some(({ text }) => BUDGET_TOPIC.test(normalize(text)));
}

// The clause that asks for help or refuses must itself mention the budget.
export function reopensBudget(message: string): boolean {
  return splitClauses(message).some(({ text }) => {
    const words = normalize(text);
    return BUDGET_TOPIC.test(words) && (HELP.test(words) || REFUSAL.test(words)) && !OTHER_TOPIC.test(words);
  });
}

// An amount that belongs to something or somebody else.
const OTHER_COST =
  /\b(costs?|paid|pay|quoted?|neighbou?rs?|friends?|worth|fridge|refrigerator|range|oven|cooktop|dishwasher|hood|countertops?|floor(s|ing)?)\b/;
const CORRECTION = /\b(actually|correction|i meant|make it|make that|go (up )?to|up to|stretch|raise|increase|lower)\b/;

export function isOtherCost(message: string): boolean {
  return OTHER_COST.test(normalize(message));
}

export function correctsBudget(message: string): boolean {
  return isAboutBudget(message) || (CORRECTION.test(normalize(message)) && !isOtherCost(message));
}
