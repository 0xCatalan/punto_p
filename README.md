# Punto P

Website for the Punto P pizzeria: https://www.pizzapuntop.com. Built with Vite, TypeScript, GSAP and Supabase.

| Page | Path | Source |
| --- | --- | --- |
| Animated home page | `/` | `index.html`, `src/main.ts` |
| Public menu | `/menu.html` | `menu.html`, `src/menu.ts` |
| Admin panel (login required) | `/admin/` | `admin/index.html`, `src/admin.ts` |

## Develop

Needs Docker running for the local database.

```bash
npm install
make db        # start local Supabase
make reset     # create the tables and load the sample menu
make dev       # run the site against the local database
```

To use the admin panel locally, create a user in Supabase Studio (`make status` prints its URL).

## Test

```bash
npm test
```

The tests use an in-memory database, so they need neither Docker nor a network connection.

## Build

```bash
npm run build      # type-checks, then outputs the site to dist/
npm run preview    # serves dist/ locally
```

## Database

The schema lives in `supabase/migrations/`. `.env.development` points to the local database and `.env.production` to the live one.

To apply new migrations to production:

```bash
npx supabase db push --remote --dry-run   # preview
npx supabase db push --remote
```

- Any signed-in user can edit the menu, so keep public sign-ups disabled in the Supabase dashboard. Don't run `supabase config push`: the local config allows sign-ups.
- Create admin users from the Supabase dashboard (Authentication > Users).

## Deploy on Vercel (free tier)

1. Push this folder to a GitHub repo and import it at vercel.com/new.
2. Vercel detects Vite automatically. Confirm the settings:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Deploy. Every push to the main branch redeploys.

## Editing

- Menu: from the admin panel. The sample-menu note is in the footer of `menu.html`; remove it once the real menu is in.
- Logo: `index.html` (the SVG paths come from `logos/sgv/logo_black.svg`). Parts are tagged `.letter`, `.disc` and `.swirl`.
- Colors: `src/style.css` (`--red`, and the `data-theme` blocks).
- Animation: `src/main.ts` (intro, idle motion and the color swap).
