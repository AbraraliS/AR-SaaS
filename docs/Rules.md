# Rules.md — AI Build Boundaries

These rules govern how the AI (Claude Code, Cursor, etc.) should behave while building this project. Treat this file as binding; if a request conflicts with these rules, flag the conflict instead of silently deviating.

## 1. Stack — Do Not Substitute
- Framework: **Next.js (App Router)**, TypeScript only. No JavaScript files.
- DB/Auth: **Supabase** only. Do not introduce Firebase, Prisma+Postgres-elsewhere, Clerk, NextAuth, or any other auth/DB provider without explicit approval.
- Storage: **Cloudflare R2** (S3-compatible SDK) for `.glb` and photo files. Do not store binary assets in Supabase Postgres or in the Next.js repo itself.
- AR: **`<model-viewer>`** only. Do not add Three.js/react-three-fiber unless a specific feature explicitly requires custom 3D scene control beyond what `<model-viewer>` exposes — ask first.
- Styling: Tailwind CSS + a small shared component set (see Design.md). No component library (MUI, Chakra, Ant) — keep bundle light for mobile diner performance.
- QR codes: the `qrcode` npm package, generated locally. No third-party QR API calls.

## 2. Multi-Tenancy & Security
- **Every** table containing tenant data must have RLS enabled before it's used from client code. No exceptions, no "I'll add RLS later."
- Never use the Supabase **service role key** in client-side code or in any file under `/app/(client)` or `/app/(public)`. It is only allowed inside `/app/api/admin/*` server routes and `/lib/supabase/admin.ts`.
- Public routes (`/menu/[slug]`) must only ever query `status = 'live'` items — never expose draft/pending items or other restaurants' data, even by accident via a missing filter.
- Do not build any endpoint that lets a client-role user read or write another restaurant's `restaurant_id`. If a query needs a `restaurant_id` param, cross-check it against the authenticated user's owned restaurant server-side — don't trust a client-supplied ID alone.

## 3. Error Handling
- Every Supabase/R2 call must handle the error case explicitly — no silent `catch {}`. Surface a user-facing message (toast/inline) and log the underlying error server-side.
- File uploads must validate type and size client-side **and** server-side (photos: image types, reasonable max size; `.glb`: admin-only route, size sanity-check).
- Never let an unhandled promise rejection reach the UI as a blank screen — wrap route segments in error boundaries (`error.tsx`) per route group.

## 4. What the AI Should Do
- Build feature-by-feature per Phases.md, in order. Don't jump ahead to later phases even if it seems efficient, unless asked.
- Write TypeScript types for all DB tables (generate from Supabase schema, keep `/types/database.ts` in sync) and use them everywhere — no `any` on DB shapes.
- Keep the public diner-facing page as light as possible: lazy-load `<model-viewer>`'s script, don't SSR the 3D viewer itself, don't block first paint on the `.glb`.
- Ask before adding a new npm dependency that isn't already listed in Architecture.md.
- Prefer Supabase's client-side SDK + RLS over hand-rolled API routes when a direct query is safe to expose — only build an `/api/*` route when logic needs to run server-side (admin actions, signed URLs, view-count increments to prevent spam).

## 5. What the AI Should Not Do
- Do not build online ordering, payments, or Stripe integration unless explicitly asked — it's out of scope for MVP (see PRD.md §5).
- Do not attempt to automate the 2D→3D conversion step (no calling AI mesh-generation APIs) unless explicitly instructed — MVP assumes a human admin does this.
- Do not restructure the folder layout defined in Architecture.md without discussing it first.
- Do not remove or weaken an RLS policy to "make something work faster" — fix the query instead.
- Do not invent extra data fields beyond what's in Architecture.md's schema without flagging the addition first (schema drift makes future phases harder to reason about).
- Do not commit secrets/API keys to the repo. Everything sensitive goes in `.env.local` (gitignored) and Vercel environment variables.

## 6. Code Style
- Functional React components, hooks only, no class components.
- Co-locate small components near their route unless shared across ≥2 routes, then move to `/components`.
- Prefer server components by default; mark `"use client"` only where interactivity (forms, state, `<model-viewer>` mounting) requires it.
- Keep functions small and single-purpose; extract Supabase queries into `/lib` helpers rather than inlining them across many components.

## 7. When Uncertain
If a requirement is ambiguous (e.g., exact QR code size, exact color for a "sold out" badge), make a reasonable default choice, note the assumption in code comments or the PR description, and move on rather than blocking progress — but log it in Memory.md so it can be revisited.
