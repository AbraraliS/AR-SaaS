# Phases.md — Build Roadmap

Each phase should be fully working and demoable before moving to the next. Do not start a phase until the previous one's checklist is done.

## Phase 0 — Project Setup
- Init Next.js (App Router, TypeScript, Tailwind) repo.
- Create Supabase project; set up `.env.local` with keys.
- Create Cloudflare R2 bucket + API tokens.
- Deploy empty app to Vercel to confirm the pipeline works end-to-end.
- Set up `/supabase/migrations` with initial schema: `restaurants`, `menu_items` (per Architecture.md §4), RLS enabled (policies can be minimal/permissive for now, tightened in Phase 1).

**Done when:** empty Next.js app is live on a Vercel URL, Supabase tables exist, R2 bucket accepts a test upload via script.

## Phase 1 — Auth & Multi-Tenancy Foundation
- Supabase Auth: signup/login pages for Restaurant Owners.
- On signup, create a linked `restaurants` row (`owner_id = auth.uid()`), prompt for restaurant name → auto-generate `slug`.
- Implement real RLS policies (owner-scoped read/write on both tables).
- Basic authenticated `/dashboard` shell (empty, just proves auth + routing works).
- Admin role: manually flag one user as admin (e.g., a `is_admin` boolean or Postgres role), build minimal `/admin` shell gated on that flag.

**Done when:** a restaurant owner can sign up, land in an empty dashboard, and cannot see another tenant's data even by guessing IDs. Admin can log in to a separate empty `/admin` shell.

## Phase 2 — Menu Manager (Client Portal core)
- CRUD UI for `menu_items`: create/edit/delete, fields per schema.
- 2D photo upload → R2 (signed upload URL flow).
- Status toggle: Live / Hidden / Sold Out (for items already `live`) and the Draft → Pending 3D submit action.
- Dashboard overview: counts by status, total view count (0 for now).

**Done when:** an owner can fully manage their menu's text/photo content and move an item from Draft to "Pending 3D."

## Phase 3 — Public Menu Page
- `/menu/[slug]` SSR page: fetch live items for that restaurant, render cards with photo, name, description, price.
- Pending/draft items never appear here (verify RLS + query filter both enforce this).
- Basic theming: pull `theme_color` from `restaurants` and apply to the page.
- Mobile-first responsive layout (this is the page real diners will use).

**Done when:** a real, publicly reachable menu page works for a seeded test restaurant with photos-only (no AR yet).

## Phase 4 — 3D Conversion Admin Workflow
- Admin Kanban board: `Needs 3D` (pending_3d items) → `Processing` → `Live`, pulling across all restaurants.
- Admin item detail view: see 2D photo, download it, upload resulting `.glb` to R2, save `model_url`, flip status to `live`.
- Client Management page: list of restaurants, item counts, storage footprint (basic — can be estimated, not exact billing-grade at this stage).

**Done when:** you (admin) can take a real pending item end-to-end to `live` using only the UI, no manual DB edits.

## Phase 5 — AR Rendering on Public Menu
- Integrate `<model-viewer>` component, lazy-loaded, only mounted for items with `model_url`.
- "View in AR" button appears only when live + has a model.
- Test on real iOS (Quick Look) and Android (Scene Viewer) devices.
- Increment `view_count` when a diner opens the AR view (simple API route, debounced/rate-limited to avoid spam-inflated counts).

**Done when:** a diner can scan a QR code, open the public menu, tap a dish, and see it in AR on their own phone.

## Phase 6 — Distribution Tools
- QR code generation (per-item and full-menu), downloadable as PNG/SVG.
- `<iframe>` embed code generator + a lightweight `/menu/[slug]/embed` route optimized for embedding (no nav chrome).
- Settings page: logo upload, brand color picker, restaurant name/slug edit (with slug-change safety warnings, since QR codes point to it).

**Done when:** an owner can generate a QR code and an iframe snippet and both correctly load the live menu.

## Phase 7 — Polish & Launch Readiness
- Empty states, loading states, error boundaries across all routes.
- Basic analytics view on the client dashboard (view counts per item, simple bar list — no charts library needed yet).
- Manual subscription-status field on `restaurants` (admin-editable), gate dashboard access on it if desired.
- Performance pass: Lighthouse check on public menu page, image compression, `.glb` size sanity checks.

**Done when:** the product is stable enough to onboard a first real paying restaurant.

## Future Phases (post-MVP, not built now)
- Automated 2D→3D via Meshy/Tripo API, replacing the manual admin step.
- Stripe billing.
- Multi-staff seats per restaurant.
- Advanced analytics (funnels, heatmaps).
