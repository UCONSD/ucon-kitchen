# Development workflow — UCON Kitchen

Detail moved out of `CLAUDE.md`. Read before starting a feature, fix or dev session.
Short form and modes: `CLAUDE.md`. Per-session checklist: `specs/session-checklist.md`.
[Owner] unless labelled otherwise.

## Phases

0-Filter → 1-Spec → 2-Design → 3-Implementation → 4-Validation → 5-Release.

- Chat / Cowork sessions: phases 0–2 (filter, spec, design) and reviewing Claude Code's
  work. **Production code is written in Claude Code sessions, not in chat.**
- Before any feature, run **Phase 0**: whose time does it save; framework
  cash → margin → capacity → risk → founder dependency; could it be an SOP instead.
- Every spec lives in `specs/` before a dev session opens. No spec = no session.
- Architectural decisions end with a drafted `DECISIONS.md` entry to commit at release.
- Andriy is not a professional developer: explain in plain language, show code/diffs
  before applying ("show first, then change"), understand the root cause before any fix.

## Spec templates

Recommendation, not [Owner]: `specs/spec-template.md` for features, `docs/spec-template.md`
for single stories.

The former `CLAUDE.md` named both as mandatory:

- `specs/spec-template.md` — feature spec: filter, problem, user, behavior, Project State
  impact, acceptance criteria, risk notes, decision log.
- `docs/spec-template.md` — story spec (version 2026-08-30; a copy, source in UCON Business
  OS): explains the structure and the size limit.

## Session discipline

- **Usable context is ~100k tokens**, whatever the advertised window. Watch the counter on
  every turn.
- **At ~100k the session ends.** Close it and open a new one with a new spec. Work produced
  past that line costs more to verify than to redo.
- **Auto-compact is a red flag.** The model drops what it judged unimportant and does not
  report what. If it fired during coding, re-verify the session's output in full and do not
  continue the session.
- **Code review is always a separate session**, never the one that wrote the code. Tests
  written by the same model in the same line of reasoning turn CI green on wrong code: a
  misreading of the task lands in the code and in the test identically.
- **The planning session does not make decisions the coding session will make from its own
  context.** A spec says WHICH files change and what the result must be, not HOW.
- **Progressive disclosure.** `CLAUDE.md` is always in context, so it holds pointers and
  only what is always needed.
- **Code comments explain "why this way and not otherwise".** They are the main long-lived
  context: specs are archived once executed, the code stays.
- **Own on write, not read.** Cowork/chat owns `specs/` and `docs/` for writing; Claude Code
  owns code; either can read anything.

## Feature workflow

- **Uncertainty goes left.** The first one or two stories of an epic are done with the owner
  in the loop, turn by turn — that is where design decisions get made. The rest run as a
  loop with review at the end.
- **Tracer bullet.** A new feature starts as one thin scenario through every layer
  (Postgres → API → UI → report). Everything else grows on top once it runs end to end.
- **Epic stories are written immediately before work on the epic starts.** After the first
  story the remaining ones change.
- **No parallelism inside an epic.** Between epics, parallelise along the dependency graph.
- **When the result is wrong, first locate the error.** Error in the spec → fix the spec and
  regenerate the code in full; do not patch code against a wrong spec. Error in the coding →
  do not touch the spec.
- **Blast radius 0** (a couple of lines in one file): no spec needed. Review by a separate
  session is still mandatory.
- **Do not give screenshots to the coding agent** — expensive in tokens. Hand it the
  structure instead.

## Git and machines

- Commit author must be `andrew@ucon.us`.
- Repo lives at `~/dev/ucon-kitchen` on both Macs, **outside iCloud** (iCloud corrupts git
  repos). Remote: `github.com/UCONSD/ucon-kitchen` (private); token in macOS Keychain.
- Cowork / Claude Desktop sandbox sessions can edit docs and specs but cannot write to
  `.git/objects`; commit from Claude Code. [Assumed] — may be outdated.
- Bridge sessions only (no access to Andriy's terminal): `~/.ucon/bin/cl '<command>'` runs
  it and logs the output to `~/dev/_claude/terminal.log`. [Assumed]
