# Memory.md — Living Progress Log

**Purpose:** This file is the AI's persistent memory across sessions/chats. Update it at the end of every work session (or every completed task) so a new chat/tool can pick up context instantly without re-reading the whole codebase.

**Rule for the AI:** At the start of any session, read this file first, before touching code. At the end of a session (or after finishing a meaningful chunk of work), append an update — don't rewrite history, just add to it.

---

## How to Update This File
Each entry should be short and scannable:
```
## [Date] — [Phase X: Name]
**Done:** what was actually completed and verified working
**In progress:** what's half-built, and exactly where it was left off
**Decisions:** any deviation from PRD/Architecture/Rules/Design, and why
**Next:** the immediate next task
**Watch out:** any gotcha the next session needs to know (e.g., a migration not yet run, a key not yet set)
```

---

## Current Status
**Phase:** Not started (Phase 0 pending)
**Last updated:** —

---

## Log

### [Not yet started]
**Done:** Nothing yet — this is the initial project setup. PRD.md, Architecture.md, Rules.md, Phases.md, and Design.md have been written and approved as the source of truth.
**In progress:** —
**Decisions:** See Architecture.md §1 for stack rationale (Supabase, R2, model-viewer, Vercel). See PRD.md §5 for explicitly deferred scope.
**Next:** Begin Phase 0 — project setup (Next.js init, Supabase project, R2 bucket, initial migration, empty Vercel deploy).
**Watch out:** No environment variables or credentials exist yet. Nothing has been deployed. Nothing in this repo is code yet — only planning docs.

---

## Open Questions / Parking Lot
*(Anything ambiguous that got a "reasonable default" during build should be logged here for later review — see Rules.md §7.)*

- (none yet)

## Known Deviations from Original Docs
*(If code ends up differing from PRD/Architecture/Rules/Design for a good reason, log it here so the docs and reality don't silently drift apart.)*

- (none yet)
