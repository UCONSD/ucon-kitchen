import type { ChatMessage } from '../llm.js';
import { extractFacts, phraseResponse } from '../llm.js';
import { computeFirstValueConfidence } from './hardFloor.js';
import { applyCandidateFacts } from './materialize.js';
import { composeReply, usesDraft } from './replies.js';
import { computeNextBestAction } from './nbq.js';
import type { NextBestAction, ProjectEvent, ProjectState } from './types.js';

export interface TurnResult {
  state: ProjectState;
  events: ProjectEvent[];
  reply: string;
  // The single mandate for this turn — computed from POST-extraction state, so it's both
  // "what the reply enacted" and "the fresh, non-stale action" at once. There is no separate
  // pre/post distinction anymore: extraction always happens before the mandate is decided.
  mandate: NextBestAction;
}

// One turn: extract (LLM) -> materialize (engine) -> decide (engine) -> acknowledge (LLM) ->
// compose the reply (engine: filters the draft, appends the question or the budget statement).
export async function runTurn(state: ProjectState, history: ChatMessage[]): Promise<TurnResult> {
  const userMessages = history.filter((m) => m.role === 'user').map((m) => m.content);
  const candidateFacts = await extractFacts(state, history);
  const { state: materialized, events } = applyCandidateFacts(state, candidateFacts, userMessages);

  const mandate = computeNextBestAction(materialized);
  const draft = usesDraft(mandate, state) ? await phraseResponse(materialized, history, mandate) : '';
  const reply = composeReply({ mandate, before: state, state: materialized, draft });

  let nextState: ProjectState = { ...materialized, next_best_action: mandate };
  if (mandate.startsWith('ASK_')) {
    nextState.asked = { ...materialized.asked, [mandate]: (materialized.asked[mandate] ?? 0) + 1 };
  }

  if (mandate === 'DELIVER_FIRST_VALUE') {
    const confidence = computeFirstValueConfidence(materialized);
    nextState = { ...nextState, conversation_stage: 'FIRST_VALUE', first_value_confidence: confidence };
    // Delivered once; later turns are follow-up talk, not a new delivery.
    if (state.conversation_stage !== 'FIRST_VALUE') {
      events.push({
        type: 'first_value.delivered',
        payload: { first_value_confidence: confidence },
        actor: 'system',
        created_at: new Date().toISOString(),
      });
    }
  }

  return { state: nextState, events, reply, mandate };
}
