import { budgetVerdict, isBudgetHandled } from './budgetFloor.js';
import { evaluateHardFloor } from './hardFloor.js';
import type { NextBestAction, ProjectState } from './types.js';

// A question is asked at most twice (the second time reworded), so no conversation can loop.
export const MAX_ASKS = 2;

// The priority ladder from specs/2026-08-10-conversation-playbook.md §4.5, reduced to the fields
// this slice actually tracks (no photos, no site_work_complexity/layout_type/island — see
// hardFloor.ts). The engine alone picks; DELIVER_FIRST_VALUE happens only above the hard floor.
export function computeNextBestAction(state: ProjectState): NextBestAction {
  // A ZIP already known to be out of area ends discovery, whatever else is unknown.
  if (state.serviceable === false) return 'OUT_OF_AREA_REVIEW';

  const gaps: [boolean, NextBestAction][] = [
    [state.project_type === null, 'ASK_PROJECT_CONTEXT'], // P0
    [state.zip === null, 'ASK_ZIP'], // P1
    [state.project_scope === 'unknown_scope', 'ASK_SCOPE'], // P2
    [!isBudgetHandled(state.budget_source), 'ASK_BUDGET'], // P3
    [state.size_class === 'UNKNOWN', 'ASK_SIZE_CLASS'], // P4
    [state.layout_change === 'UNKNOWN', 'ASK_LAYOUT_CHANGE'],
    [state.product_level === 'UNKNOWN' && state.appliance_tier === 'UNKNOWN', 'ASK_PRODUCT_OR_APPLIANCE'],
    [state.primary_pain_points.length === 0 && state.primary_must_haves.length === 0, 'ASK_CUSTOMER_VALUE'], // P5
  ];
  const next = gaps.find(([open, action]) => open && (state.asked[action] ?? 0) < MAX_ASKS);
  if (next) return next[1];

  // QUAL-MISMATCH-001: below the floor there is one question, plus one follow-up when they agree
  // without naming the new value. Then close; never a designer.
  if (budgetVerdict(state) === 'BELOW_FLOOR') {
    const timesAsked = state.asked.ASK_SCOPE_OR_BUDGET ?? 0;
    return timesAsked === 0 || (timesAsked < MAX_ASKS && state.open_to_change) ? 'ASK_SCOPE_OR_BUDGET' : 'NURTURE';
  }

  // Nothing left to ask: deliver above the floor, otherwise say what is missing.
  return evaluateHardFloor(state).met ? 'DELIVER_FIRST_VALUE' : 'SUMMARIZE_PROGRESS';
}
