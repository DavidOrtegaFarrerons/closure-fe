# Closure — frontend

React + Vite + TypeScript implementation of the Closure design ("Seal the loop").
The design source and brief live in `../project/` and `../chats/`; the backend API
contract is in `../docs/API_SPEC.md`.

## Run it

Everything runs through Docker via the root Makefile:

```sh
make dev    # Vite dev server with HMR → http://localhost:5173
make prod   # production bundle behind nginx → http://localhost:8080
make help   # all targets
```

Without Docker:

```sh
npm install
npm run dev
```

## Data layer

The app ships with an in-memory mock API (seeded with demo data) and a real HTTP
client behind the same interface. Switch with env vars (see `.env.example`):

- `VITE_API_MODE` — `mock` (default) or `live`
- `VITE_API_BASE_URL` — backend base URL when live (default `/api`)

Both implement `src/api/types.ts` (`ApiClient`); the full backend spec is in
`../docs/API_SPEC.md`.

## Layout

- `src/components/` — the design system: `LoopRing` (the signature open-ring in all
  states/sizes), `SealStamp`, `PathCard`, `ChecklistItemRow`, `MomentumBar`, chips, etc.
- `src/pages/` — one file per screen (Home/"Now", Paths index, Path detail, Milestone
  detail, Create path, Quiz, Seal ceremony, Vault, Certificate, Settings)
- `src/styles/tokens.css` — the dark/light color system from the design brief
- `src/api/` — mock + live API clients behind one interface
- `src/data/seed.ts` — demo data used in mock mode
