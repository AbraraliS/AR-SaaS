# PRD.md — AR Menu SaaS (Concierge MVP)

## 1. Objective
Build a multi-tenant SaaS that lets restaurants and hotels offer 3D, web-based Augmented Reality menus, with no app download required for diners.

- **Restaurant owners** handle data entry (dish info, pricing, 2D reference photos).
- **Platform admin (you)** handles 2D-to-3D conversion behind the scenes as a "concierge" service — this is the manual, high-touch part of the MVP that gets automated later.

The MVP intentionally trades automation for speed-to-market: a human-in-the-loop 3D pipeline is far faster to ship than a fully automated one, and validates demand before you invest in AI-generation infra.

## 2. Target Users

| Role | Description | Auth |
|---|---|---|
| **Diner** | Restaurant/hotel guest scanning a QR code or visiting a link. Wants to see a dish in AR before ordering. | None (public) |
| **Restaurant Owner (Client)** | Manages their own menu, uploads photos, tracks status. | Supabase Auth, scoped by RLS |
| **Super Admin (You)** | Converts 2D photos to 3D `.glb` models, manages all clients/billing. | Supabase Auth, admin role |

## 3. Problem Statement
Diners often can't tell what a dish looks like from a text menu. Photos help but don't convey scale, texture, or plating. AR previews increase confidence and average order value, but 3D content creation is currently too expensive/slow for most restaurants to do themselves. This product provides the platform + a managed conversion service so restaurants don't need any 3D skills.

## 4. Core Features (MVP Scope)

### 4.1 Client Portal
- **Dashboard**: counts of live / pending / draft items, total AR views (from `view_count`).
- **Menu Manager**: CRUD for dishes (name, description, price, category), 2D photo upload, visibility toggle (Live / Hidden / Sold Out).
- **Integration & Distribution**: downloadable QR codes (per item and per full menu), copy-paste `<iframe>` embed snippet.
- **Settings**: restaurant name, slug, logo, brand color (used to theme the public menu and iframe).

### 4.2 Public Diner Menu
- Public route `/menu/[slug]` — no login.
- Grid/list of live items; each shows 2D photo, name, description, price.
- If `model_url` exists → "View in AR" button using `<model-viewer>` (falls back gracefully to a 3D turntable view on desktop, native AR quick-look on mobile).
- Optimized for SSR/fast load (Next.js), since it's often opened over restaurant Wi-Fi.

### 4.3 Super Admin Dashboard
- **3D Conversion Queue** (Kanban): `Needs 3D` → `Processing` → `Live`. Drag or button-based status transitions.
- **Client Management**: list of restaurants, subscription/plan status, storage footprint (R2 usage), quick impersonation/view-as-client for support.
- Direct `.glb` upload per item, which sets `model_url` and flips status to `live`.

## 5. Out of Scope for MVP (explicitly deferred)
- Automated 2D→3D AI generation (SF3D/TRELLIS/Meshy API) — planned as Phase 2+ upgrade, architecture should not block it.
- Online ordering / payments.
- Multi-language menus.
- Native mobile app (web AR via `<model-viewer>` covers iOS Quick Look + Android Scene Viewer).
- Team seats / multiple staff logins per restaurant.
- Analytics beyond raw view counts (heatmaps, funnels) — later.

## 6. Success Metrics
- Time from "client signs up" → "first live AR item" (target: under 48 hours in MVP, since admin conversion is manual).
- % of menu items that reach `live` status.
- AR view count per item vs. non-AR baseline (once available).
- Client retention after first billing cycle.

## 7. Monetization (for context, not building billing in MVP)
Simple flat monthly SaaS fee per restaurant, possibly tiered by item count. Stripe integration is a fast-follow, not MVP-blocking — track "subscription status" as a manual admin-set field first.

## 8. Non-Functional Requirements
- Multi-tenant data isolation enforced at the database layer (RLS), not just app logic.
- Public menu pages must load fast on mobile data (SSR + lightweight assets, lazy-load `.glb` only on interaction).
- `.glb` files should be compressed (Draco/Meshopt) to keep AR load times low.
- Zero/near-zero infra cost at low scale (see Architecture.md for stack rationale).
