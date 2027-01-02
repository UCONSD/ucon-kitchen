// Regressions from the independent review of 2027-01-01 (defects 1-8). Deterministic, no network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyCandidateFacts } from './materialize.js';
import { computeNextBestAction } from './nbq.js';
import { composeReply } from './replies.js';
import { createInitialState, type CandidateFact, type NextBestAction, type ProjectState } from './types.js';

const known: Partial<ProjectState> = { project_type: 'occupied_remodel', zip: '92130', serviceable: true };
const scoped: Partial<ProjectState> = { ...known, project_scope: 'cabinetry_install' };
const declared: Partial<ProjectState> = { ...scoped, budget_amount: 85000, budget_source: 'CUSTOMER_DECLARED' };
const complete: Partial<ProjectState> = {
  ...declared,
  size_class: 'STANDARD',
  layout_change: 'MAJOR_RECONFIGURATION',
  product_level: 'STANDARD_CUSTOM',
  primary_pain_points: ['cramped'],
};
const low: Partial<ProjectState> = { ...complete, project_scope: 'full_kitchen_project', budget_amount: 18000 };

const state = (patch: Partial<ProjectState> = {}): ProjectState => ({ ...createInitialState(), ...patch });
const justAsked = (action: NextBestAction, patch: Partial<ProjectState>): ProjectState =>
  state({ ...patch, next_best_action: action, asked: { [action]: 1 } });
const fact = (field: CandidateFact['field'], value: string | number, evidence: string): CandidateFact => ({
  field,
  value,
  confidence: 'high',
  evidence,
});
const answer = (s: ProjectState, message: string, candidates: CandidateFact[] = []) =>
  applyCandidateFacts(s, candidates, [message]).state;

// --- Defect 1: a stated amount wins over "not sure" / "help" ------------------------------

test('1: an amount in digits or words wins over "not sure" and "help"', () => {
  for (const message of [
    'Not sure, maybe eighty grand',
    'Not sure maybe eighty grand',
    "I don't know, 80k?",
    'I need help, but around $80,000',
    "I'd rather not say exactly, about eighty thousand",
  ]) {
    const assisted = fact('budget_source', 'SYSTEM_ASSISTED', message);
    for (const candidates of [[], [assisted], [fact('budget_amount', 80000, message), assisted]]) {
      const next = answer(justAsked('ASK_BUDGET', scoped), message, candidates);
      assert.equal(next.budget_amount, 80000, message);
      assert.equal(next.budget_source, 'CUSTOMER_DECLARED', message);
    }
  }
});

test('1: an amount wins when the budget was not the question just asked', () => {
  const message = 'Not sure about the budget, maybe eighty grand';
  const next = answer(justAsked('ASK_SCOPE', known), message, [
    fact('budget_source', 'SYSTEM_ASSISTED', 'Not sure about the budget'),
    fact('budget_amount', 80000, 'eighty grand'),
  ]);
  assert.equal(next.budget_amount, 80000);
  assert.equal(next.budget_source, 'CUSTOMER_DECLARED');
});

test('1: numbers that are not the budget do not become one', () => {
  for (const message of [
    "Not sure, we've lived here 8 years",
    'Not sure, the house is 2,000 square feet',
    'Not sure, we bought it in 2015',
    "I'm not sure, we're in 92130",
  ]) {
    const next = answer(justAsked('ASK_BUDGET', scoped), message);
    assert.equal(next.budget_amount, null, message);
    assert.equal(next.budget_source, 'SYSTEM_ASSISTED', message);
  }
  // Someone else's number: unclear, so the question stays open.
  const neighbor = answer(justAsked('ASK_BUDGET', scoped), 'Not sure, our neighbor paid 90k');
  assert.equal(neighbor.budget_source, 'UNKNOWN');
});

// --- Defect 2: number words are parsed and compared ---------------------------------------

test('2: a quote in words supports only the amount it names', () => {
  const cases: [string, number, boolean][] = [
    ['eighty grand', 80000, true],
    ['eighty grand', 800000, false],
    ['eighty grand', 8000, false],
    ['eighty-five thousand', 85000, true],
    ['a hundred and twenty thousand', 120000, true],
    ['one hundred fifty thousand', 150000, true],
    ['half a million', 500000, true],
    ['sixty to seventy grand', 65000, true],
    ['sixty to seventy grand', 90000, false],
    ['$60-70k', 65000, true],
    ['between 60 and 70k', 65000, true],
  ];
  for (const [quote, value, ok] of cases) {
    const message = `Our budget is ${quote}.`;
    const next = answer(state(scoped), message, [fact('budget_amount', value, quote)]);
    assert.equal(next.budget_amount, ok ? value : null, `${quote} / ${value}`);
  }
});

test('2: unrelated numbers do not form a range with the budget', () => {
  const message = "We've lived here 8 years and our budget is 85k";
  assert.equal(answer(state(scoped), message, [fact('budget_amount', 30000, message)]).budget_amount, null);
  assert.equal(answer(state(scoped), message, [fact('budget_amount', 85000, message)]).budget_amount, 85000);
});

test('2: a refused amount is not a budget, a cap is', () => {
  assert.equal(
    answer(state(scoped), "We can't do eighty grand", [fact('budget_amount', 80000, 'eighty grand')]).budget_amount,
    null,
  );
  assert.equal(
    answer(state(scoped), "We can't spend more than eighty grand", [fact('budget_amount', 80000, 'eighty grand')])
      .budget_amount,
    80000,
  );
});

// --- Defects 3 and 4: what counts as naming a scope ---------------------------------------

const scopeFrom = (message: string, value: string, evidence = message) =>
  answer(state(known), message, [fact('project_scope', value, evidence)]).project_scope;

test('3: negated work does not support a scope', () => {
  for (const [message, value] of [
    ["We don't want to touch any walls or plumbing", 'full_kitchen_project'],
    ['No walls, plumbing, or electrical', 'full_kitchen_project'],
    ['Leave the walls and the plumbing alone', 'full_kitchen_project'],
    ['Cabinets only, no installation', 'cabinetry_install'],
    ['Cabinets without installation', 'cabinetry_install'],
    ['Just cabinets, my contractor will install them', 'cabinetry_install'],
    ['Not a full kitchen remodel', 'full_kitchen_project'],
    ["We don't want just cabinets", 'cabinetry_only'],
  ] as const) {
    assert.equal(scopeFrom(message, value), 'unknown_scope', message);
  }
});

test('3: a quote cannot hide the negation around it', () => {
  const message = "We don't want to touch any walls or plumbing";
  assert.equal(scopeFrom(message, 'full_kitchen_project', 'touch any walls or plumbing'), 'unknown_scope');
});

test('3: a negation elsewhere does not block a stated scope', () => {
  for (const [message, value] of [
    ['Cabinets only, no installation', 'cabinetry_only'],
    ["Don't touch the walls, just cabinets", 'cabinetry_only'],
    ['Cabinets plus installation, no plumbing', 'cabinetry_install'],
    ["We don't have enough storage and want a full kitchen remodel", 'full_kitchen_project'],
    ['No, we want a full kitchen remodel', 'full_kitchen_project'],
    ['Take out a wall, move the plumbing and redo the electrical', 'full_kitchen_project'],
  ] as const) {
    assert.equal(scopeFrom(message, value), value, message);
  }
});

test('3: negated and unclear answers to the scope question leave it open', () => {
  for (const message of ["Don't touch the walls", 'Do you also install?', 'Maybe installation, maybe not']) {
    const next = answer(justAsked('ASK_SCOPE', known), message);
    assert.equal(next.project_scope, 'unknown_scope', message);
    assert.equal(computeNextBestAction(next), 'ASK_SCOPE');
  }
  assert.equal(
    answer(justAsked('ASK_SCOPE', known), 'Cabinets only, no installation').project_scope,
    'cabinetry_only',
  );
});

test('4: "whole", "full" and "entire" must refer to the kitchen or the project', () => {
  for (const message of [
    'We cook for the whole family',
    'The whole family cooks in the kitchen',
    'We need a full-size fridge',
    'It takes the entire day to clean',
    'The whole kitchen is dark',
    'We want a wall oven and an electric range',
  ]) {
    assert.equal(scopeFrom(message, 'full_kitchen_project'), 'unknown_scope', message);
  }
  for (const message of ['We want to redo the whole kitchen', 'A full remodel', 'The entire project, please']) {
    assert.equal(scopeFrom(message, 'full_kitchen_project'), 'full_kitchen_project', message);
  }
});

// --- Defect 5: a declared budget changes only when the message is about the budget ---------

test('5: "help with storage" does not touch the budget', () => {
  const message = 'We need help with storage';
  const assisted = fact('budget_source', 'SYSTEM_ASSISTED', message);
  const next = answer(state(declared), message, [assisted]);
  assert.equal(next.budget_source, 'CUSTOMER_DECLARED');
  assert.equal(next.budget_amount, 85000);
  // Nor does it close the budget question before it was answered.
  assert.equal(answer(state(scoped), message, [assisted]).budget_source, 'UNKNOWN');
  assert.equal(answer(justAsked('ASK_BUDGET', scoped), message, [assisted]).budget_source, 'UNKNOWN');
});

test('5: an unrelated price does not replace the declared budget', () => {
  const next = answer(state(declared), 'We saw a fridge that costs $15,000', [
    fact('budget_amount', 15000, '$15,000'),
  ]);
  assert.equal(next.budget_amount, 85000);
});

test('5: a message about the budget still changes it', () => {
  const raised = answer(state(declared), 'Actually our budget is $95,000', [fact('budget_amount', 95000, '$95,000')]);
  assert.equal(raised.budget_amount, 95000);
  const message = "I'm not sure about the budget anymore, can you help?";
  const unsure = answer(state(declared), message, [fact('budget_source', 'SYSTEM_ASSISTED', message)]);
  assert.equal(unsure.budget_source, 'SYSTEM_ASSISTED');
});

// --- Defects 6 and 7: ZIP ------------------------------------------------------------------

test('6: a ZIP that is not five digits is not stored and is asked again', () => {
  for (const zip of ['9213', '921300', '9213O', 'San Diego']) {
    const s = justAsked('ASK_ZIP', { project_type: 'occupied_remodel' });
    const next = answer(s, zip, [fact('zip', zip, zip)]);
    assert.equal(next.zip, null, zip);
    assert.equal(next.serviceable, null);
    assert.equal(computeNextBestAction(next), 'ASK_ZIP');
  }
  const s = justAsked('ASK_ZIP', { project_type: 'occupied_remodel' });
  assert.equal(answer(s, '92130', [fact('zip', '92130', '92130')]).serviceable, true);
  assert.equal(answer(s, "it's 92130-1234", [fact('zip', '92130', '92130')]).zip, '92130');
});

test('7: a ZIP the homeowner never typed is not accepted', () => {
  const s = justAsked('ASK_ZIP', { project_type: 'occupied_remodel' });
  for (const message of ['San Diego, Carmel Valley', '9213', 'call 8589213055']) {
    for (const evidence of ['', message]) {
      const next = answer(s, message, [fact('zip', '92130', evidence)]);
      assert.equal(next.zip, null, message);
      assert.equal(next.pending_corrections.length, 0);
    }
  }
});

// --- Defect 8: below the floor ------------------------------------------------------------

// The engine half of runTurn, without the model.
function turn(before: ProjectState, message: string, candidates: CandidateFact[] = []) {
  const after = applyCandidateFacts(before, candidates, [message]).state;
  const mandate = computeNextBestAction(after);
  const reply = composeReply({ mandate, before, state: after, draft: '' });
  const asked = mandate.startsWith('ASK_')
    ? { ...after.asked, [mandate]: (after.asked[mandate] ?? 0) + 1 }
    : after.asked;
  return { state: { ...after, next_best_action: mandate, asked }, mandate, reply };
}

const firstAsk = () => turn(state(low), 'Nothing fancy.');

test('8: below the floor asks one question and offers no designer', () => {
  const { mandate, reply } = firstAsk();
  assert.equal(mandate, 'ASK_SCOPE_OR_BUDGET');
  assert.match(reply, /budget and the scope you described do not match/);
  assert.match(reply, /change the scope or the budget\?/);
  assert.equal(reply.split('?').length, 2, 'exactly one question');
  assert.doesNotMatch(reply, /designer|30,?000|30k/i);
});

test('8: a new budget or scope recomputes the verdict', () => {
  for (const message of ['We could go up to $45,000', 'Ok, 45k', "Let's make it forty-five thousand"]) {
    const next = turn(firstAsk().state, message);
    assert.equal(next.state.budget_amount, 45000, message);
    assert.equal(next.mandate, 'DELIVER_FIRST_VALUE', message);
    assert.match(next.reply, /obvious mismatch/);
  }
  const next = turn(firstAsk().state, 'Then just cabinets, no installation');
  assert.equal(next.state.project_scope, 'cabinetry_only');
  assert.equal(next.mandate, 'DELIVER_FIRST_VALUE');
});

test('8: declining closes politely, with no promises and no repeat', () => {
  for (const message of [
    'No',
    'No thanks, leave everything as it is.',
    "No, I can't change the budget.",
    "We can't do 45k.",
    "I'd rather not discuss the budget.",
    'So is $18,000 enough for that?',
  ]) {
    const closed = turn(firstAsk().state, message);
    assert.equal(closed.mandate, 'NURTURE', message);
    assert.equal(closed.state.budget_amount, 18000, message);
    assert.match(closed.reply, /Thank you/);
    assert.doesNotMatch(closed.reply, /\?|designer|contact|follow up|in touch|saved?/i);
    assert.equal(turn(closed.state, 'Ok, thanks.').mandate, 'NURTURE');
  }
});

test('8: a change that is still below the floor closes, the question is not repeated', () => {
  const next = turn(firstAsk().state, 'I could do $20,000');
  assert.equal(next.state.budget_amount, 20000);
  assert.equal(next.mandate, 'NURTURE');
  assert.match(next.reply, /still do not match/);
});

test('8: willing but no value gets one follow-up for the value, never two', () => {
  for (const message of ['Yes', 'The budget', 'I could add another 10k', "Let's skip the walls and plumbing"]) {
    const again = turn(firstAsk().state, message);
    assert.equal(again.mandate, 'ASK_SCOPE_OR_BUDGET', message);
    assert.equal(again.state.budget_amount, 18000, message);
    assert.notEqual(again.reply, firstAsk().reply);
    assert.equal(turn(again.state, 'Yes').mandate, 'NURTURE', message);
    assert.equal(turn(again.state, '$45,000').mandate, 'DELIVER_FIRST_VALUE', message);
    assert.equal(turn(again.state, 'the first one').state.project_scope, 'cabinetry_only', message);
  }
});

test('8: coming back with a new budget after the close is recomputed', () => {
  const closed = turn(firstAsk().state, 'No');
  assert.equal(turn(closed.state, 'Ok, we can do 45k').mandate, 'DELIVER_FIRST_VALUE');
});

test('8: an old budget re-sent by the model does not undo the new one', () => {
  const raised = turn(firstAsk().state, '$45,000').state;
  const { state: next } = applyCandidateFacts(
    raised,
    [fact('budget_amount', 18000, '$18,000')],
    ['Our budget is $18,000', '$45,000', 'Great, what happens next?'],
  );
  assert.equal(next.budget_amount, 45000);
});

test('8: asking for help does not turn a below-floor budget into a designer referral', () => {
  const message = "I'm not sure about the budget, can you help?";
  const next = turn(firstAsk().state, message, [fact('budget_source', 'SYSTEM_ASSISTED', message)]);
  assert.equal(next.state.budget_source, 'CUSTOMER_DECLARED');
  assert.equal(next.mandate, 'ASK_SCOPE_OR_BUDGET');
  assert.doesNotMatch(next.reply, /designer/);
});

test('8: unclear replies get the follow-up, a step is not read as a total', () => {
  for (const message of ['I can go $10k higher', 'What would you suggest?', 'Cabinets instead']) {
    const next = turn(firstAsk().state, message);
    assert.equal(next.mandate, 'ASK_SCOPE_OR_BUDGET', message);
    assert.equal(next.state.budget_amount, 18000, message);
  }
});

test('3: listing the trades answers the scope question', () => {
  for (const message of ['Walls, plumbing and electrical', 'Walls and plumbing too']) {
    assert.equal(answer(justAsked('ASK_SCOPE', known), message).project_scope, 'full_kitchen_project', message);
  }
});

// --- Live S6b leak: the model offered help to a project that was then declined ------------

test('model sentences that speak for the company, offer help or reassure are dropped', () => {
  const draftReply = (draft: string) =>
    composeReply({ mandate: 'ASK_SIZE_CLASS', before: state(scoped), state: state(scoped), draft });
  const question = draftReply('');
  for (const leaked of [
    'We can definitely assist with your kitchen remodel in 92130.',
    "We'd love to help you.",
    'Our experts can handle this.',
    'I can help you get this done.',
    'You will be in great hands.',
    "We're happy to take this on.",
    'We’re happy to take this on.',
    "I'd love to hear more.",
    "I'll take care of it.",
    'Happy to help!',
  ]) {
    assert.equal(draftReply(leaked), question, leaked);
  }
  for (const kept of [
    'A dark kitchen with little counter space is frustrating.',
    'You want a bigger island and a pantry.',
  ]) {
    assert.equal(draftReply(kept), `${kept} ${question}`, kept);
  }
});
