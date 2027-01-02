// Shared reading of the homeowner's words: matching quotes, and splitting a message into clauses
// that are either stated or negated.

// For matching quotes. Case, punctuation and extra spaces are ignored; thousands separators and
// apostrophes vanish so "$85,000" matches "85000" and "don't" matches "dont". A dot between digits
// survives ("1.5k").
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/(?<=\d),(?=\d)/g, '')
    .replace(/['’]/g, '')
    .replace(/(?<!\d)\.|\.(?!\d)/g, ' ')
    .replace(/[^a-z0-9.]+/g, ' ')
    .trim();
}

export interface Clause {
  text: string; // lower case, no apostrophes; digits, "$", "," and "-" kept for money.ts
  negated: boolean;
}

export const NEGATION =
  /\b(no|not|never|none|nor|neither|dont|wont|cant|cannot|isnt|arent|doesnt|didnt|shouldnt|wouldnt|couldnt|without|except|excluding|exclude|skip|drop|avoid|instead of|rather than|other than)\b/;

// Negative in form only; left in, they would flip what follows.
const IDIOMS: [RegExp, string][] = [
  [/\b(cant wait|why not|no (problem|doubt|worries)|not a problem)\b/g, ' '],
  [/\bnot (only|just)\b/g, 'also'],
];

// "No walls, plumbing, or electrical": after a negated clause, a comma segment made only of these
// words continues the list, so it is negated too.
const LIST_WORDS = new Set(
  `and or nor the any a our either walls wall plumbing electrical wiring work construction demo demolition
   installation install installing move moving touch touching redo redoing change changes changing remove removing`
    .split(/\s+/),
);

export function isList(words: string): boolean {
  return words.split(/\s+/).every((word) => LIST_WORDS.has(word));
}

export function splitClauses(message: string): Clause[] {
  let text = message.toLowerCase().replace(/['’]/g, '');
  for (const [pattern, replacement] of IDIOMS) text = text.replace(pattern, replacement);

  const clauses: Clause[] = [];
  // A new sentence, or a turn such as "but ..." / "and we want ...", starts a fresh clause.
  const sentences = text.split(
    /(?<!\d)[.]|[.](?!\d)|[!?;\n()]+|—|\s[-–]\s|\b(?:but|however|so|instead(?! of))\b|\band (?=(?:we|i|id|want|need|would|plan)\b)|(?<=^\s*(?:no|nope)) (?=(?:we|i|id|lets|just|only)\b)/,
  );
  for (const sentence of sentences) {
    let carry = false;
    for (const segment of sentence.split(/,(?!\d)|(?<!\d),|:/)) {
      const part = segment.trim();
      if (!part) continue;
      const negated: boolean = NEGATION.test(part) || (carry && isList(part));
      // A bare "No, ..." answers the question; it does not negate what follows.
      carry = negated && !/^(no|nope)$/.test(part);
      clauses.push({ text: part, negated });
    }
  }
  return clauses;
}
