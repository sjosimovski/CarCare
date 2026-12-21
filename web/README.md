# web (React frontend)

The single-page app users interact with. Talks only to the gateway
(`/api/...`), never to the services directly.

## Structure (feature-first)
```
src/
├─ app/           App shell: providers, router, theme, 404
├─ layouts/       AppLayout (sidebar + topbar), AuthLayout
├─ components/
│  ├─ ui/         design-system primitives (Button, Card, Input, Dialog, …)
│  └─ shared/     composed helpers (PageHeader, EmptyState, ConfirmDialog, …)
├─ features/      one folder per feature, each self-contained:
│  ├─ auth/           api · AuthContext · Login/Register · ProtectedRoute
│  ├─ vehicles/       api · hooks · Card · Form · List + Detail pages
│  ├─ service-records/ api · hooks · Form · Table · Timeline · History page
│  └─ dashboard/      api · hooks · StatCard · charts/ · Dashboard page
└─ lib/           apiClient, tokenStore, formatters, cn
```
A feature owns its own `api/`, `hooks`, `components` and `pages`, and imports
only from `components/` and `lib/` — never from another feature. This keeps the
code easy to navigate and to extend.

## Key ideas
- **Theme:** CSS variables in `index.css`; a script in `index.html` sets the
  theme before first paint (no flash). See `app/theme.tsx`.
- **Data:** TanStack Query hooks wrap every API call (caching, loading, errors).
- **Auth:** `apiClient` attaches the access token and silently refreshes it on a
  401. `AuthContext` holds the user.
- **Validation:** forms use the SAME Zod schemas as the backend
  (`@carcare/shared`).

## Local development
```bash
npm install          # from the repo root (workspaces)
npm run dev          # http://localhost:5173 (proxies /api to the gateway :8080)
```
For a full local stack use `docker compose up` from the repo root instead.
