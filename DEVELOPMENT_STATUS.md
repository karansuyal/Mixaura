# Development status

## Milestone 1a: backend foundation (26 Dec 2026)
Done: register, login, logout, hashed server sessions, Origin check against CSRF, login rate limit,
trial credit wallet with ledger, initial migration, health check, light and dark color tokens.

Commands: `pip install -r requirements.txt`, `alembic revision --autogenerate -m initial`,
`alembic upgrade head`, `python -m pytest`.
Tests: 2 passed, 0 failed (SQLite, in-process client). PostgreSQL and a live server are untested.

Credentials needed: none yet.

Open: no frontend screens; no email verification, password reset, Google sign-in or account deletion;
rate limit is per process (use Redis, and configure trusted proxy headers when deployed); no Docker or CI.

## Architecture
Modular monolith: React/Vite web app, FastAPI API, PostgreSQL, then object storage and a
Redis job queue when image uploads arrive. AI providers sit behind adapters.
Split `main.py` into route and service modules as the second module is added.
Serve web and API under one site (e.g. app. and api. subdomains) so the session cookie works.

## Next: 1b
React app: sign-up and sign-in screens, dashboard shell, theme switch, then the landing page.

## Visual direction from the references
- Editors: dark canvas, floating tool bar, before/after panels (OpenArt).
- Dashboard: quiet sidebar, project thumbnails, compact credit meter (Meepo).
- Product Studio: upload, preview and presets columns with a batch strip below (AIProdShot).

## Milestone 1a.1: hardening and 1b preparation (26 Dec 2026)
This replaces the 1a test results and "Next" note above.
- CORS with credentials for the one configured origin.
- Validation errors no longer echo passwords; `no-store` on API responses.
- Old session revoked on sign-in; expired sessions of that user removed; broken hashes handled; rehash on login.
- SQLite foreign keys on; config loaded from `backend/.env`; unsafe production settings refused.
- Dependencies pinned. Vite, React and TypeScript scaffold with API client and tokens.

Tests: 7 passed on SQLite and on PostgreSQL 16. Migration upgrade, check, downgrade, upgrade passed on both
(schema unchanged). Frontend build passed. Not tested: Windows, a real browser session against a live server.

Remaining: email verification, password reset, Google sign-in, account deletion; rate limit is in memory,
per process and per IP; registration reveals whether an email exists; no breached-password check;
no Docker or CI.

## Next: 1b
Sign-up and sign-in screens, protected dashboard shell, light/dark switch.

## Milestone 1b (26 Dec 2026): replaces the earlier "Next: 1b" note
Done: sign-up and login with validation and errors; protected routes; session restore; responsive dashboard;
credits, profile, logout; persisted theme; empty state and studio placeholders. UI primitives are hand-written
in shadcn style (no shadcn CLI or Radix). Backend unchanged.
Tests: build passed, 7 backend tests passed, e2e/run.py passed in Chromium against the live API.
Not tested: Windows, Safari, Firefox, real phones; light theme not visually reviewed.
Remaining: projects API, settings, password reset, email verification, Google sign-in, account deletion.

## Milestone 2a: Image Studio basics (26 Dec 2026)
Done, all in the browser: upload and drag-and-drop, crop, resize, rotate, flip, undo/redo, original view,
PNG/JPG/WebP export with quality. No credits used; images are not uploaded or saved.
Tests: build, e2e/image.py and e2e/run.py (results reported with delivery). Real phones and Windows untested.
Remaining: saved projects, zoom/pan, layers, text, OCR, background removal.


## Credit history and admin overview (27 Dec 2026)
Added GET /api/v1/credits/history and /api/v1/admin/stats (ADMIN_EMAILS), with Credits and Admin pages.
Remaining: payments, subscriptions, admin user management and audit logs, AI provider features, email verification.


## PDF Studio Phase 1: Organize (27 Dec 2026)
Merge, split, extract, delete, reorder, rotate, duplicate, insert. POST /api/v1/pdf/organize (pypdf), sign-in required, no credits charged, files not stored.
Limits: 20 files, 50 MB, 200 pages. Encrypted PDFs are refused. Bookmarks are not kept.
Remaining phases: more editing (text, images, highlight, draw, shapes), convert, OCR and security, AI assistant, optimize, batch and forms.

## PDF Studio Phase 2a (27 Dec 2026)
Watermark, header, footer, page numbers, drawn signature (visual only, not a certificate signature), one-page preview.

## PDF Studio Phase 2b (27 Dec 2026)
Place text, image, highlight, freehand draw, rectangle, ellipse and line; erase; undo/redo.
Remaining in Phase 2: editing text already in the PDF; moving or resizing placed items.

## PDF Studio Phase 3 (27 Dec 2026)
PDF to Word (text), Excel (bordered tables), PowerPoint (page pictures), JPG, PNG. Images to PDF via upload.
Not done: Word/Excel/PowerPoint to PDF (needs LibreOffice in a Docker deploy), layout-preserving Word, OCR.

## PDF Studio Phases 4, 6, 7 (27 Dec 2026)
Password add/remove, redaction (rasterised), metadata removal, text extraction, on-device OCR, compress, flatten, repair, text compare, batch, fillable text fields.
Not done: AI assistant (needs a paid API key and cost approval), Office to PDF (needs LibreOffice), editing existing PDF text.

## Image Studio sections (27 Dec 2026)
Card home with a separate section per existing tool, plus the all-in-one editor. No new processing features.

## Design Studio Milestone 1 (27 Dec 2026)
Layered canvas editor: text, shapes, images; drag, resize, rotate, centre snap, grid, zoom; layer order, hide, lock, duplicate; undo/redo; shortcuts; PNG/JPG/WebP export; autosave (local draft, then the saved project). Editable data is stored after the image bytes in the project file; no backend or DB change.
Verified: type check, build, 4 model tests (`node --experimental-strip-types --test tests/design.test.ts` in frontend). Not verified: in-browser interaction.
Known limits: one undo step per keystroke; projects saved before this open as flat images only; 10 MB and 20-project limits apply.
Not built: multi-select, group, crop, multiple pages, SVG/PDF export, transparent background, template library, typography, elements library, brand kit, AI tools.

## Design Studio editor completion (27 Dec 2026)
Added: up to 20 pages, shift-click multi-select and groups, star/hexagon/arrow, fonts, spacing, line height, outline, gradient, shadow, 10 searchable layouts, more sizes and custom size, transparent PNG, multi-page PDF (raster).
Verified: build and 4 model tests. Not verified: in-browser interaction; no new tests for these features.
Not built: crop, curved text, font upload, SVG export, favourites/recent templates, asset library, brand kit, AI tools (need provider key and backend adapters).

## Product Studio Milestone 1 (27 Dec 2026)
Editor: up to 10 images, plain-background removal (colour flood fill, not AI), crop, rotate, flip, adjustments, position, shadow, reflection, gradients/transparent, headline/price, compare, per-image undo/redo, variations, PNG/JPG/WebP export, save to projects. Runs in the browser; uses no credits; originals are not modified or uploaded (saved projects hold the output only, so edits can't be reopened).
Verified: production build; 7 unit tests (design and product). Not verified: in-browser interaction, mobile layout.
Next: M2 AI removal/scenes via FastAPI adapters with credit charging (needs provider and key); M3 photography styles and mockups; M4 e-commerce and marketing templates; M5 AI assistant and batch ZIP.

## Product Studio tools (27 Dec 2026)
Added: 8 flat mockups, marketplace size presets, feature and dimension graphics, marketing creatives, studio light, apply-to-all, batch ZIP (PNG/JPG/WebP), measured photo check (not AI), tabbed tool layout.
Verified: build, unit tests, ZIP opens in Python. Not verified: in-browser interaction.
Not built: AI background removal/scenes, product recognition, titles, descriptions, SEO keywords (need provider key, backend adapters, credit charging); photorealistic mockups.

## Homepage redesign, Milestone 1 (27 Dec 2026)
Done: dark visual system scoped to the homepage, sticky navbar with studios menu and mobile menu, hero, studio cards, title and meta tags.
Pending: M2 before/after slider, bento features, how it works, scroll reveal; M3 pricing, FAQ, CTA, footer; M4 responsive, accessibility and performance review.
Missing: AI generation, payments, Privacy Policy and Terms pages.

## Homepage redesign, Milestone 2 (27 Dec 2026)
Done: before/after slider (demonstration artwork), bento features, how it works, CSS scroll reveal.
Pending: M3 pricing, FAQ, CTA, footer; M4 responsive, accessibility and performance review.

## Homepage redesign, Milestone 3 (27 Dec 2026)
Done: why Mixaura, pricing, FAQ, final CTA, footer.
Pending: M4 responsive, accessibility and performance review; Privacy Policy and Terms pages; payments.

## Homepage redesign, Milestone 4 (27 Dec 2026)
Done: skip link, Escape and outside click close menus, font preconnect, lazy Design Studio and Browse pages.
Tested: Chromium at 320 to 1920px, menu, tabs, slider, FAQ, anchors, signup and login links, axe.
Not tested: Safari, Firefox, real phones, Lighthouse.

## Homepage premium visual upgrade (1 Jan 2027)
Done: navy/violet tokens; new hero with layered real screenshots; poster demo moved to its own section; studio cards in a two-column grid; navbar stays sticky on all sections; features and How it works cards; highlighted Free plan; FAQ expand animation; new CTA and footer.
Components updated: Hero, Studios, Navbar, Features, Pricing, Footer, landing.css; e2e/run.py heading text.
Preserved: Tool Finder, poster demo, before/after slider, routes, login/signup links, pricing data. No new dependencies, no backend changes.
Tested: TypeScript + production build, 8 unit tests, Chromium at 320/375/430/768/1024/1366/1920px (no horizontal overflow), mobile menu, search, slider value, in-page anchors.
Not tested: e2e/run.py, clicking through login/signup/studios with a backend, Safari, Firefox, real phones, Lighthouse.
Remaining: no Privacy Policy/Terms pages (links not added); no real Product Studio screenshot (drawn preview used); Showcase layout unchanged apart from theme; hero copy says "powered by AI" but AI generation is not built yet.
