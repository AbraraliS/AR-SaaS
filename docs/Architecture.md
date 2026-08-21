# Architecture.md — AR Menu SaaS

## 1. Stack Decision (refined for speed-to-build + zero/low cost)

Your original picks were already good. Small refinements below, with reasoning.

| Layer | Technology | Why |
|---|---|---|
| Framework | **Next.js 14+ (App Router)** | SSR for fast public menu loads, file-based routing, one repo for client portal + admin + public pages. |
| AR Rendering | **`<model-viewer>` (Google, web component)** | Free, open-source, handles iOS AR Quick Look + Android Scene Viewer automatically. No native app needed. |
| Auth + DB | **Supabase (Postgres + Auth + RLS)** | One vendor for auth, DB, and row-level multi-tenancy. Free tier is generous enough for MVP. |
| File Storage (glb + photos) | **Cloudflare R2** | Zero egress fees — important because `.glb` files are heavy and diners will "download" them repeatedly via AR. Supabase Storage is a fallback if you want one less vendor, but R2 is worth the extra integration for cost at scale. |
| Hosting | **Vercel (free tier)** | Native Next.js support, instant preview deploys, generous free tier for MVP traffic. |
| QR Codes | **`qrcode` npm package**, generated server-side or client-side, no external API needed | Free, no rate limits, no third-party dependency. |
| 2D→3D (Phase 1) | **Manual, admin-driven** (you use SF3D / TRELLIS locally or a hosted tool, then upload `.glb`) | Fastest to ship. Automating this is the single most expensive/risky part of the product — defer it. |
| 2D→3D (later upgrade path) | Meshy.ai / Tripo3D / Luma API | Architecture should treat "who/what produces the glb" as swappable — the DB just stores a `model_url`, so this is a drop-in replacement later, not a rebuild. |

**Why not X?** Firebase was considered but Supabase's Postgres + native RLS maps directly onto "restaurant_id-scoped data" better than Firestore's document model, and gives you real SQL for the admin dashboard's aggregate queries (view counts, footprint per client) without extra Cloud Functions.

## 2. High-Level Flow

```
Diner (public, no auth)
   ↓ scans QR / opens link
/menu/[slug]  (Next.js SSR page, reads Supabase public view)
   ↓ item has model_url?
<model-viewer src={glb_url} ar> renders 3D + AR button
   ↓
Cloudflare R2 (serves .glb + photo assets, zero egress cost)

Restaurant Owner (authenticated)
   ↓ Supabase Auth (email/password or magic link)
/dashboard/*  (RLS: restaurant_id = auth.uid()'s linked restaurant)
   ↓ create item, upload 2D photo → R2
   ↓ status: draft → pending_3d
Supabase Postgres (menu_items row updated)

Super Admin (authenticated, admin role)
   ↓ Supabase Auth + admin claim/role check
/admin/*  (RLS bypass via service role or admin policy)
   ↓ sees Kanban of pending_3d items
   ↓ downloads 2D photo, generates .glb locally
   ↓ uploads .glb → R2, sets model_url in DB
   ↓ status: pending_3d → live
```

## 3. Folder Structure

```
/app
  /(public)
    /menu/[slug]/page.tsx          → public diner-facing menu (SSR)
    /menu/[slug]/embed/page.tsx    → lightweight iframe-embeddable version
  /(auth)
    /login/page.tsx
    /signup/page.tsx
  /(client)
    /dashboard/page.tsx            → overview stats
    /dashboard/menu/page.tsx       → Menu Manager (CRUD)
    /dashboard/menu/[itemId]/page.tsx
    /dashboard/integrations/page.tsx  → QR + iframe codes
    /dashboard/settings/page.tsx
  /(admin)
    /admin/queue/page.tsx          → 3D Conversion Kanban
    /admin/clients/page.tsx        → Client Management
    /admin/clients/[id]/page.tsx
  /api
    /items/route.ts                → item CRUD (or use Supabase client directly)
    /upload/route.ts                → signed URL generation for R2 uploads
    /admin/convert/route.ts         → admin-only: set model_url, flip status
    /views/route.ts                 → increment view_count

/components
  /ar/ModelViewer.tsx               → wraps <model-viewer>, lazy-loaded
  /menu/MenuItemCard.tsx
  /dashboard/ItemForm.tsx
  /admin/KanbanBoard.tsx
  /ui/*                             → shared design-system primitives

/lib
  /supabase/client.ts                → browser client
  /supabase/server.ts                → server client (SSR/RSC)
  /supabase/admin.ts                 → service-role client, admin routes only
  /r2/client.ts                      → S3-compatible client for Cloudflare R2
  /qr.ts                             → QR generation helper
  /auth.ts                           → role/session helpers

/supabase
  /migrations/*.sql                  → schema, RLS policies
  seed.sql

/types
  database.ts                        → generated Supabase types
```

## 4. Data Model (as-is, confirmed sound)

**restaurants**: `id, slug (unique), name, theme_color, owner_id (FK to auth.users), created_at`
*(added `owner_id` — needed for RLS to link a Supabase auth user to exactly one restaurant)*

**menu_items**: `id, restaurant_id (FK), name, description, price, category, status (draft|pending_3d|live|hidden|sold_out), photo_url, model_url (nullable), view_count, created_at, updated_at`
*(added `category` since the client portal spec references categories; added `hidden`/`sold_out` as real enum values since the UI needs to toggle them, not just live)*

## 5. Row Level Security (core rule)
- `restaurants`: owner can `select/update` where `owner_id = auth.uid()`.
- `menu_items`: owner can `select/insert/update/delete` where `restaurant_id` matches a restaurant they own.
- Admin role bypasses via a `service_role` key used **only** in `/api/admin/*` server routes — never exposed client-side.
- Public menu reads use an **anon key with a narrow RLS policy**: `select` on `menu_items` where `status = 'live'` only, joined to `restaurants` by `slug`.

## 6. Asset Pipeline
1. Client uploads 2D photo → signed upload URL → R2 `photos/{restaurant_id}/{item_id}.jpg`.
2. Admin downloads photo, generates `.glb` (SF3D/TRELLIS or hosted alternative), compresses with `gltf-transform` (Draco/Meshopt).
3. Admin uploads `.glb` → R2 `models/{restaurant_id}/{item_id}.glb`.
4. `model_url` written to DB → public page automatically shows AR button (no redeploy needed, data-driven).
