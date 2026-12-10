# Mocha Gift — Christmas

**A little gift. A little play. A little care.**

Mocha Gift turns a small act of care into a playful Christmas experience. Choose Hope, Joy, Warmth, Wish or Wonder; share its link or public code; and let the recipient meet Mocha, enjoy a caring moment and return a heart or star. Everyone's completed moments come together on one shared Christmas board.

The experience is designed for one-to-one sharing, one link shared with a group, and a many-to-many board. No account or app installation is required.

## Run the website locally

You will need Node.js 20.19+ or 22.12+ (Vite 8's supported versions) and npm.

```sh
npm ci
cp .env.example .env.local
```

Open `.env.local` and fill in the URL and **publishable** key from your Supabase project. These are available in the project's Connect / API settings. Do not place a secret or service-role key in a Vite variable: everything prefixed `VITE_` is visible to the browser. `.env.local` is excluded from Git.

```sh
npm run dev
```

Open the address printed by Vite. A localhost link works on your own computer; use a deployed HTTPS address for sharing with other people or devices.

## Connect the shared board

1. Open the Supabase project's **SQL Editor**.
2. Paste and run [`supabase/setup.sql`](supabase/setup.sql). It creates and seeds the five gifts, the response table and narrowly scoped database functions. Row-level security is enabled and public clients cannot directly read or write the underlying tables.
3. Start the app with the matching project URL and publishable key in `.env.local`.
4. In separate browser sessions, open a gift, pet Mocha, complete the caring action and send a heart or star. Return to the shared board and refresh to verify both sessions appear independently.

The specified Mocha Christmas Supabase project has had this setup applied. The setup file is included for reproducibility if using another project. The board currently refreshes every 15 seconds; Supabase Realtime subscriptions are not configured. Artwork is included in this repository and served with the website, not from Supabase Storage.

A sender can preview a gift without recording a moment. Only a real completed action is added to the board. If saving fails, the app asks the visitor to retry. The browser keeps a participation identifier to avoid accidental duplicates from retries or refreshing; this is not a user identity and does not prevent deliberate spam. Before broad public release, add appropriate abuse protection and review the Supabase security advisories.

## Gift codes

| Gift | Public code |
| --- | --- |
| Hope | `HOPE` |
| Joy | `JOY` |
| Warmth | `LOVE` |
| Wish | `STAR` |
| Wonder | `PAWS` |

Codes and the five ready-made links are public participation identifiers, not passwords. Personalised sender tracking and private sender views are not implemented.

## Project guide

- `src/App.jsx` — board, sharing, gift journey and interaction states.
- `src/lib/gifts.js` — editable gift names, artwork, actions and messages.
- `src/lib/supabaseClient.js` — browser connection to Supabase.
- `supabase/setup.sql` — tables, seed data and restricted functions.
- `MochaGift Christmas Assets/` and `src/assets/christmas-derived/` — artwork used by the app; the derived images preserve the illustrations extracted from the supplied card files.

```sh
npm run build   # production build
npm run lint    # static checks
```

Deployment to a hosting service is a separate step. Configure the two environment variables in the hosting project and redeploy whenever they change. Test the hosted URL on actual phones and browsers before sharing widely. Native sharing depends on the device and browser; Copy Link is the fallback.
