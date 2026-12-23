# Repository Instructions for Claude

## Scope & Safety
- Read relevant files and types before editing; summarize your plan for non-trivial or multi-file changes.
- Keep diffs strictly scoped to the task. Do not refactor unrelated code, rename symbols, or alter existing business logic unless requested.
- Never hardcode secrets, API keys, tokens, or PII. Treat `.env*`, credentials, and build artifacts as off-limits.
- Preserve existing branch workflows (`staging` / `production`, cherry-picks, rebases) and never run destructive Git commands (`reset --hard`, force-push, branch deletion) unless explicitly instructed.

## Stack & Code Style
- TypeScript + React (Vite) with clean, production-ready code.
- Avoid inline comments unless explaining a non-obvious invariant or safety guard.
- Match existing Ant Design, Styled Components / Tailwind, and scoped CSS conventions in the repo.
- Keep `tabular-nums` or explicit formatting on IDs, dates, timestamps, and financial figures.

## Domain Invariants (CRM & Emergency Flows)
- Do not blank out existing state on partial socket or API updates; merge safely and guard against stale async responses.
- Never treat an unverified `dropoffPoint` as a hospital in `EmergencyStatus`—require `OtherHospitalDetails` acceptance (`IsAccepted === true`), a verified hospital match, or explicit hospital/clinic confirmation before showing it under Hospital Details.
- Preserve auditability: keep `StatusTrack` / verification metadata (`Type`, `UpdatedPersonID`, `Note`, `Comments`) intact when modifying emergency actions.

## Anvayaa One Landing / App Context
- Maintain brand consistency (deep plum/burgundy `#914573` / `#7D2954` / `#531736`, champagne gold `#E2B986` / `#F6E2B3`, and the `A1` mark) and `prefers-reduced-motion` support.
- Keep media/demo slots (`mediaSrc` for `.mp4`/`.webm`/`.gif`) modular with safe fallbacks.

## Verification Before Finishing
- Run typecheck, lint, and targeted tests/build for touched packages.
- Note any build memory requirements (e.g., `NODE_OPTIONS=--max-old-space-size=4096` if a Vite/chunked build needs it) and report any checks you could not run.