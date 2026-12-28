# CLAUDE.md — UCON Kitchen

Global rules (`~/.claude/CLAUDE.md`) apply; only project rules are here.
Labels: [Owner] set by Andriy · [Code] path:line · TO VERIFY open.

## Purpose and MVP boundary [Owner]
AI Design Assistant runs kitchen discovery, builds structured Project State, qualifies, hands off to a
human designer. The MVP ends at that handoff — **not** a kitchen planner or production configurator.
The "What NOT to build now" list in `docs/ROADMAP.md` is binding.

## Stack and commands
- Today: in-memory TypeScript (ESM) terminal slice; `tsx`, Vercel AI SDK, `@ai-sdk/openai`, `zod`.
  [Code] package.json:5-18
- Target, not built: Next.js on Vercel (`project.ucon.us`), OpenAI Responses API, Supabase (Postgres,
  Auth, Storage), PostHog; Stripe deferred. [Owner] README.md, DECISIONS.md

```bash
npm ci              # install
npm test            # src/**/*.test.ts
npx tsc --noEmit    # type check (no npm script)
npm run roleplay    # chat; needs OPENAI_API_KEY in .env.local, calls OpenAI (paid)
```

No build, lint or dev-server script. [Code] package.json:5-8, src/cli.ts:7-13

## Layout
`src/cli.ts` entry · `src/llm.ts` prompts, model calls · `src/engine/` deterministic rules, tests ·
`specs/` · `docs/` · `DECISIONS.md`.
Skip when searching: `node_modules/`, `.next/`, `out/`, `build/`, `dist/`, `coverage/`, `package-lock.json`.

## Isolation from the UCON Field App [Owner]
No shared code, schema, auth or data with `ucon-field-app`; never import or reference its codebase
(only accounts and workflow are shared). Why: a change here must never reach live field data or its rules.

## Non-negotiable architecture rules [Owner]
- **The chat transcript is not the database**; Project State + append-only events are the truth.
  Why: otherwise a smart conversation sits on a dumb system.
- **The LLM never writes milestone transitions**; it emits events, the rules engine computes them.
  Why: transitions must be deterministic, auditable, testable.
- **The engine alone decides `next_best_action`; the LLM only phrases it.** Why: the LLM drifted off-mandate.
- **No business logic inside the Vercel AI SDK** (streaming/UI only). Why: same as transitions.
- **Modular monolith**, not microservices; keep conversation, project state, qualification, rules, files,
  human review, analytics separate. Why: right size for a solo MVP, extractable later.
- **Automation first → human when valuable → deterministic validation when critical.** For the first
  20–50 customers a five-minute manual backend step stays manual. Why: automate only proven repetition.

## Modes [Owner]
- **FULL** (mandatory): auth, permissions/RLS, money, live data. Clean-session security review and
  real-device acceptance test before merge to `main`.
- **LIGHT**: low-risk internal work. **HOTFIX**: prod broken — fix, retroactive spec, same-day security
  review if auth/rules were touched.
- FULL surfaces here: any Supabase **RLS** policy (the security boundary); **anonymous traffic**
  (rate limit, abuse/cost — AI inference is paid per conversation); **PII** (contact, address, photos);
  **budget/qualification** data (money-adjacent).

## Workflow (mandatory) [Owner]
Full text: `docs/DEV_WORKFLOW.md` — read before any feature or fix.

- 0-Filter → 1-Spec → 2-Design → 3-Implementation → 4-Validation → 5-Release. Chat/Cowork do 0–2 and
  review (and write `specs/`, `docs/`); production code only in Claude Code.
- Phase 0: whose time it saves; cash → margin → capacity → risk → founder dependency; could an SOP do it.
- No spec in `specs/`, no coding session (exception: a couple of lines in one file). Templates (recommendation, not
  [Owner]): `specs/spec-template.md` for features, `docs/spec-template.md` for single stories.
- Code review is always a separate session. Session ends at ~100k tokens; after auto-compact re-verify all.
- Show diffs before applying, explain plainly, find root cause first. Comments explain why.
- Architectural decisions go to `DECISIONS.md` (4 columns) at release.
- Claude commits and pushes after Andriy's click (global rule).

## Index — read when
| File | Inside · read when |
|---|---|
| `README.md` | Product brief, target stack, repo map · first contact |
| `DECISIONS.md` | Decisions, reasons, rejected options · before changing architecture or stack |
| `docs/PROJECT_STATE.md` | State, data model, events, guards · before touching state or rules |
| `docs/ARCHITECTURE.md` | Modules, data flow, environments · adding a module, layer, channel |
| `docs/ROADMAP.md` | MVP scope, not-to-build, success criterion · scoping |
| `docs/PRODUCT_BRIEF.md` | Full handoff, Russian, 1200 lines · need original intent; read by section |
| `docs/DEV_WORKFLOW.md` | Full workflow, sessions, git/machines · starting a feature or session |
| `docs/spec-template.md` | Story spec template (copy of UCON Business OS) · writing a story |
| `docs/ucon-module-map.md` | UCON module map, draft, Russian (copy) · cross-repo questions |
| `docs/sessions/` | Proven, not tested, owed · resuming the conversation loop |
| `docs/validation/` | Happy-path validation prompt · Phase 4 |
| `specs/2026-08-10-required-information-model.md` | Required facts, confidence · changing fields |
| `specs/2026-08-10-qualification-rules-engine.md` | Statuses, budget floors, service area · changing `src/engine/` |
| `specs/2026-08-10-conversation-playbook.md` | Question order logic · changing prompts |
| `specs/2026-08-11-conversation-loop-mvp.md` | Built slice, acceptance criteria · working on the loop |
| `specs/spec-template.md`, `specs/session-checklist.md` | Feature spec, checklist · before a dev session |
