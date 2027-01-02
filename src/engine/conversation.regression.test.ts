// Regressions from the 2027-01-01 live validation. Deterministic, no network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { budgetVerdict } from './budgetFloor.js';
import { applyCandidateFacts } from './materialize.js';
import { computeNextBestAction } from './nbq.js';
import { composeReply, isForbidden, QUESTIONS } from './replies.js';
import { createInitialState, type CandidateFact, type NextBestAction, type ProjectState } from './types.js';

const known: Partial<ProjectState> = { project_type: 'occupied_remodel', zip: '92130', serviceable: true };
const scoped: Partial<ProjectState> = { ...known, project_scope: 'cabinetry_install' };
const full: Partial<ProjectState> = {
  ...scoped,
  budget_amount: 85000,
  budget_source: 'CUSTOMER_DECLARED',
  size_class: 'STANDARD',
  layout_change: 'KEEP_BASIC_LAYOUT',
  product_level: 'STANDARD_CUSTOM',
  primary_pain_points: ['cramped'],
};

const state = (patch: Partial<ProjectState> = {}): ProjectState => ({ ...createInitialState(), ...patch });

const justAsked = (action: NextBestAction, patch: Partial<ProjectState>): ProjectState =>
  state({ ...patch, next_best_action: action, asked: { [action]: 1 } });

const answer = (s: ProjectState, message: string, candidates: CandidateFact[] = []) =>
  applyCandidateFacts(s, candidates, [message]).state;

// --- Fix 1: order -------------------------------------------------------------------------

test('project context is asked before ZIP', () => {
  assert.equal(computeNextBestAction(state()), 'ASK_PROJECT_CONTEXT');
  assert.equal(computeNextBestAction(state({ project_type: 'occupied_remodel' })), 'ASK_ZIP');
});

test('a known out-of-area ZIP ends discovery even without project context', () => {
  assert.equal(computeNextBestAction(state({ zip: '90210', serviceable: false })), 'OUT_OF_AREA_REVIEW');
});

// --- Fixes 2 and 6: what may be said ------------------------------------------------------

const deliver = (patch: Partial<ProjectState>, draft = '') =>
  composeReply({
    mandate: 'DELIVER_FIRST_VALUE',
    before: state(patch),
    state: state(patch),
    draft,
  });

test('below floor says plainly that budget and scope do not match, without the floor', () => {
  const low = { ...full, project_scope: 'full_kitchen_project' as const, budget_amount: 18000 };
  assert.equal(budgetVerdict(state(low)), 'BELOW_FLOOR');
  const reply = composeReply({ mandate: 'ASK_SCOPE_OR_BUDGET', before: state(low), state: state(low), draft: '' });
  assert.match(reply, /budget and the scope you described do not match/);
  assert.doesNotMatch(reply, /30,?000|30k|tight/i);
});

test('at or above floor: no obvious mismatch, never "enough" or "aligned"', () => {
  assert.equal(budgetVerdict(state({ ...full, budget_amount: 22000 })), 'NO_OBVIOUS_MISMATCH');
  const reply = deliver(
    full,
    'Yes, your budget is enough. It looks adequate and aligned. That is a realistic number. You want more storage.',
  );
  assert.match(reply, /obvious mismatch/);
  assert.match(reply, /designer needs to confirm/);
  assert.match(reply, /more storage/);
  assert.doesNotMatch(reply, /enough|adequate|aligned|realistic/i);
});

test('refused or unknown budget gets no verdict', () => {
  for (const budget_source of ['CUSTOMER_REFUSED', 'SYSTEM_ASSISTED', 'UNKNOWN'] as const) {
    const patch = { ...full, budget_amount: null, budget_source };
    assert.equal(budgetVerdict(state(patch)), 'NO_VERDICT');
    assert.doesNotMatch(deliver(patch, 'Your budget and scope look aligned.'), /mismatch|match|aligned/i);
  }
});

test('invented figures and promises are removed from the draft', () => {
  const reply = composeReply({
    mandate: 'ASK_SIZE_CLASS',
    before: state(scoped),
    state: state(scoped),
    draft:
      'A typical range is $20,000 to $60,000. A designer will reach out to you. We will keep your project on file. Got it.',
  });
  assert.equal(reply, `Got it. ${QUESTIONS.ASK_SIZE_CLASS![0]}`);
});

// --- Fix 3: help with the budget ----------------------------------------------------------

test('"I don\'t know, help me" becomes SYSTEM_ASSISTED and moves on', () => {
  const next = answer(justAsked('ASK_BUDGET', scoped), "I don't know, help me.");
  assert.equal(next.budget_source, 'SYSTEM_ASSISTED');
  assert.equal(next.budget_amount, null);
  assert.notEqual(computeNextBestAction(next), 'ASK_BUDGET');
});

// --- Fix 4: no duplicate facts ------------------------------------------------------------

test('a re-sent fact writes no second event', () => {
  const fact: CandidateFact = { field: 'size_class', value: 'LARGE', confidence: 'high' };
  const first = applyCandidateFacts(state(scoped), [fact], ['large']);
  assert.equal(first.events.length, 1);
  assert.equal(applyCandidateFacts(first.state, [fact], ['large', 'ok']).events.length, 0);
});

test('a known value does not flip without the latest message saying so', () => {
  const s = state({ ...scoped, layout_change: 'MODERATE_CHANGE' });
  const flip: CandidateFact = { field: 'layout_change', value: 'KEEP_BASIC_LAYOUT', confidence: 'high' };
  assert.equal(answer(s, 'We love Wolf.', [flip]).layout_change, 'MODERATE_CHANGE');
  const corrected = answer(s, 'Actually keep the layout.', [{ ...flip, evidence: 'keep the layout' }]);
  assert.equal(corrected.layout_change, 'KEEP_BASIC_LAYOUT');
});

// --- Fix 5: short answers and no loops ----------------------------------------------------

test('a medium answer to the question just asked is accepted', () => {
  const next = answer(justAsked('ASK_SIZE_CLASS', scoped), "I'd say average", [
    { field: 'size_class', value: 'STANDARD', confidence: 'medium' },
  ]);
  assert.equal(next.size_class, 'STANDARD');
});

test('"the second one" picks the second option', () => {
  assert.equal(answer(justAsked('ASK_SCOPE', known), 'The second one.').project_scope, 'cabinetry_install');
  assert.equal(answer(justAsked('ASK_SIZE_CLASS', scoped), 'the second one').size_class, 'STANDARD');
});

test('"just cabinets" and "85k" are complete answers', () => {
  assert.equal(answer(justAsked('ASK_SCOPE', known), 'Just cabinets').project_scope, 'cabinetry_only');
  const budget = answer(justAsked('ASK_BUDGET', scoped), '85k');
  assert.equal(budget.budget_amount, 85000);
  assert.equal(budget.budget_source, 'CUSTOMER_DECLARED');
});

test('bare "yes" fills nothing, even if the model guesses, and is asked once more in other words', () => {
  const s = justAsked('ASK_SCOPE', known);
  const next = answer(s, 'Yes', [
    { field: 'project_scope', value: 'full_kitchen_project', confidence: 'high', evidence: 'yes' },
  ]);
  assert.equal(next.project_scope, 'unknown_scope');
  assert.equal(computeNextBestAction(next), 'ASK_SCOPE');
  const reply = composeReply({
    mandate: 'ASK_SCOPE',
    before: s,
    state: next,
    draft: "It's wonderful you're considering a full kitchen remodel.",
  });
  assert.equal(reply, QUESTIONS.ASK_SCOPE![1]);
  for (const [first, second] of Object.values(QUESTIONS)) assert.notEqual(first, second);
});

test('no question is asked a third time; below the floor there is no delivery', () => {
  const stuck = state({ ...scoped, asked: { ASK_BUDGET: 2 } });
  assert.equal(computeNextBestAction(stuck), 'ASK_SIZE_CLASS');
  const end = state({ ...full, budget_source: 'UNKNOWN', budget_amount: null, asked: { ASK_BUDGET: 2 } });
  assert.equal(computeNextBestAction(end), 'SUMMARIZE_PROGRESS');
});

// --- Fix 7: evidence ----------------------------------------------------------------------

const scopeGuess = (evidence: string, confidence: CandidateFact['confidence'] = 'high'): CandidateFact => ({
  field: 'project_scope',
  value: 'full_kitchen_project',
  confidence,
  evidence,
});

test('scope without the homeowner\'s words is not written or held', () => {
  const message = 'The kitchen is dark and we never have enough counter space.';
  for (const guess of [
    scopeGuess(''),
    scopeGuess('full kitchen remodel'), // never said
    scopeGuess('The kitchen is dark'), // said, but does not name a scope
    scopeGuess('full', 'medium'),
  ]) {
    const next = answer(state(known), message, [guess]);
    assert.equal(next.project_scope, 'unknown_scope');
    assert.equal(next.pending_corrections.length, 0);
    assert.equal(computeNextBestAction(next), 'ASK_SCOPE');
  }
});

test('quotes match ignoring case, punctuation and extra spaces', () => {
  const next = answer(state(known), 'We want a FULL   kitchen remodel — walls, plumbing.', [
    scopeGuess('full kitchen remodel walls plumbing'),
  ]);
  assert.equal(next.project_scope, 'full_kitchen_project');
});

test('a budget is not filled from a number that was never said', () => {
  const guess: CandidateFact = { field: 'budget_amount', value: 50000, confidence: 'high', evidence: 'yes' };
  assert.equal(answer(state(scoped), 'yes', [guess]).budget_amount, null);
  const years: CandidateFact = { ...guess, evidence: '8 years' };
  assert.equal(answer(state(scoped), "We've lived here 8 years", [years]).budget_amount, null);
});

// --- Leaks seen in the live re-runs -------------------------------------------------------

test('money talk and next-step promises from the model are dropped', () => {
  for (const leaked of [
    'That sounds like a solid budget for new cabinets and installation.',
    'They will schedule a consultation to discuss your ideas in more detail.',
    'The next step is to connect you with a designer who will help bring your vision to life.',
    'You might consider a budget range that reflects quality and installation costs.',
  ]) {
    assert.ok(isForbidden(leaked), leaked);
  }
  assert.ok(!isForbidden('A dark kitchen with not enough counter space is frustrating.'));
});

test('after delivery the reply is engine text only', () => {
  const s = state({ ...full, conversation_stage: 'FIRST_VALUE' });
  const reply = composeReply({ mandate: 'DELIVER_FIRST_VALUE', before: s, state: s, draft: 'We look forward to it!' });
  assert.doesNotMatch(reply, /look forward/);
});

test('a direct answer is recorded even when the model quote is missing', () => {
  const guess: CandidateFact = { field: 'project_scope', value: 'cabinetry_install', confidence: 'high', evidence: '' };
  const next = answer(justAsked('ASK_SCOPE', known), 'New cabinets plus installation.', [guess]);
  assert.equal(next.project_scope, 'cabinetry_install');
  const unrelated = answer(justAsked('ASK_SCOPE', known), 'Not sure what you mean.', [guess]);
  assert.equal(unrelated.project_scope, 'unknown_scope');
});
