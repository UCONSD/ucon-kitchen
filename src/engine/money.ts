// Reads the amounts a homeowner states as money, in digits or in words.
import { NEGATION, splitClauses } from './text.js';

// min = max for a single figure; "60-70k" is one amount with min 60000 and max 70000.
export interface Amount {
  min: number;
  max: number;
}

const SMALL: Record<string, number> = Object.fromEntries(
  `zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen
   seventeen eighteen nineteen`
    .split(/\s+/)
    .map((word, i) => [word, i]),
);
const TENS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};
const SCALES: Record<string, number> = {
  k: 1e3, thousand: 1e3, grand: 1e3, m: 1e6, mil: 1e6, million: 1e6,
};
const UNITS = /^(sq|sqft|square|ft|feet|foot|inch|inches|years?|months?|weeks?|people|miles?)$/;

interface Figure {
  value: number;
  scale: number;
  isMoney: boolean;
  start: number; // token indexes, end exclusive
  end: number;
}

// Words below one thousand: "eighty-five", "a hundred and twenty", "one fifty" (150).
function readWords(tokens: string[], start: number): { value: number; end: number; hundred: boolean } | null {
  let i = start;
  const belowHundred = (): number | null => {
    const word = tokens[i] ?? '';
    if (word in TENS) {
      i++;
      const unitAt = tokens[i] === '-' ? i + 1 : i;
      const unit = SMALL[tokens[unitAt] ?? ''];
      if (unit === undefined || unit < 1 || unit > 9) return TENS[word]!;
      i = unitAt + 1;
      return TENS[word]! + unit;
    }
    if (word in SMALL) {
      i++;
      return SMALL[word]!;
    }
    return null;
  };

  let value: number | null;
  if (tokens[i] === 'a' && /^(hundred|thousand|grand|million)$/.test(tokens[i + 1] ?? '')) {
    value = 1;
    i++;
  } else {
    value = belowHundred();
  }
  if (value === null) return null;

  if (tokens[i] === 'hundred') {
    i++;
    const before = i;
    if (tokens[i] === 'and') i++;
    const rest = belowHundred();
    if (rest === null) i = before;
    return { value: value * 100 + (rest ?? 0), end: i, hundred: true };
  }
  if (value >= 1 && value <= 9 && (tokens[i] ?? '') in TENS) return { value: value * 100 + belowHundred()!, end: i, hundred: false };
  return { value, end: i, hundred: false };
}

function readFigure(tokens: string[], start: number): Figure | null {
  const token = tokens[start]!;
  const dollar = tokens[start - 1] === '$';
  let value: number;
  let end: number;
  let plainDigits = false;
  let marked = dollar;

  if (token === 'half' && tokens[start + 1] === 'a' && tokens[start + 2] === 'million') {
    return { value: 500_000, scale: 1e6, isMoney: true, start, end: start + 3 };
  }
  if (/^\d/.test(token)) {
    value = Number(token.replace(/,/g, ''));
    end = start + 1;
    plainDigits = true;
    if (token.includes(',')) marked = true;
    if (tokens[end] === 'hundred') {
      value *= 100;
      end++;
      plainDigits = false;
    }
  } else {
    const words = readWords(tokens, start);
    if (!words) return null;
    ({ value, end } = words);
  }

  const scale = SCALES[tokens[end] ?? ''] ?? 1;
  if (scale > 1) {
    value = Math.round(value * scale);
    end++;
    marked = true;
    const rest = scale === 1e3 ? readWords(tokens, end) : null; // "two thousand five hundred"
    if (rest?.hundred) {
      value += rest.value;
      end = rest.end;
    }
  }
  if (/^(dollars|bucks|usd)$/.test(tokens[end] ?? '')) {
    marked = true;
    end++;
  }

  // Unmarked digits can be a ZIP or a year.
  const looksLikeZip = plainDigits && !marked && /^\d{5}$/.test(token) && !token.endsWith('00');
  const looksLikeYear = plainDigits && !marked && value >= 1900 && value <= 2100;
  const isMoney = !looksLikeZip && !looksLikeYear && !UNITS.test(tokens[end] ?? '');
  return { value, scale, isMoney, start, end };
}

// The amount is a step, not a total: "another 10k", "15k more".
const DELTA_BEFORE = /\b(another|extra|additional|add|by)\s*(about |around )?\$?\s*$/;
const DELTA_AFTER = /^\s*(more(?! or less)|extra|less|higher|lower|on top)\b/;
const CAP = /\b(more|over|above|higher|past|beyond|exceed\w*|further|greater)\b/;
const REJECTED_AFTER =
  /^\s*(is |would be |thats )?(not (possible|doable|realistic|happening|our|my|an option)|isnt|too (much|high)|out of reach|wont work)\b/;
// Uncertainty is not a negation of the amount that follows ("not sure maybe eighty grand").
const UNSURE = /\b(not (really |quite |entirely |exactly )?(sure|certain)|dont (really )?know( exactly)?|no idea)\b(?! (if|whether))/g;

export function statedAmounts(message: string): Amount[] {
  const text = message.replace(/['’]/g, '').toLowerCase().replace(UNSURE, ' . ');
  return splitClauses(text).flatMap(({ text: clause }) => readClause(clause));
}

function readClause(clause: string): Amount[] {
  const found = [...clause.matchAll(/\$|\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?|[a-z]+|[-–]/g)];
  const tokens = found.map((m) => (m[0] === '–' ? '-' : m[0]));
  const figures: Figure[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const figure = readFigure(tokens, i);
    if (!figure) continue;
    figures.push(figure);
    i = figure.end - 1;
  }

  const amounts: Amount[] = [];
  for (let i = 0; i < figures.length; i++) {
    const first = figures[i]!;
    let last = first;
    const next = figures[i + 1];
    // Only figures joined directly are a range: "60-70k", "sixty to seventy grand", "80 or 90k".
    if (next && /^(-|to|or|and)( \$)?$/.test(tokens.slice(first.end, next.start).join(' '))) {
      const isRange = tokens[first.end] !== 'and' || tokens.slice(0, first.start).includes('between');
      if (isRange) {
        if (first.scale === 1 && first.value < 1000) first.value *= next.scale;
        last = next;
        i++;
      }
    }
    if (!last.isMoney || Math.min(first.value, last.value) < 1000) continue;

    const before = clause.slice(0, found[first.start]!.index);
    const lastToken = found[last.end - 1]!;
    const after = clause.slice(lastToken.index + lastToken[0].length);
    if (DELTA_BEFORE.test(before) || DELTA_AFTER.test(after) || REJECTED_AFTER.test(after)) continue;
    // "can't do 80k" rejects the amount; "can't spend more than 80k" states a cap.
    const negator = before.match(NEGATION);
    if (negator && !CAP.test(before.slice(negator.index))) continue;

    amounts.push({ min: Math.min(first.value, last.value), max: Math.max(first.value, last.value) });
  }
  return amounts;
}
