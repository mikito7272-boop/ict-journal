# ICT Sniper Journal — Web App v2

Personal ICT futures trading journal. Cloud-synced across phone + desktop via Supabase.

## Quick start

See **DEPLOY.md** for the full 30-minute walkthrough (Supabase → GitHub → Vercel → phone home screen).

## Stack

- **React 18** + **Vite** (the app itself)
- **Supabase** (free Postgres database + API)
- **Vercel** (free static hosting)

## Files

```
ict-journal-webapp/
├── src/
│   ├── App.jsx          Main React app (form, history, stats)
│   ├── main.jsx         Entry point
│   └── supabase.js      Supabase client + DB mapping
├── index.html           HTML shell with PWA meta tags
├── package.json         Dependencies
├── vite.config.js       Build config
├── .env.example         Template for environment variables
├── .gitignore           Files Git ignores
├── supabase_schema.sql  SQL to create the trades table
├── DEPLOY.md            Step-by-step deployment
└── README.md            This file
```

## Environment variables

Required in Vercel (or a local `.env.local` file for development):

- `VITE_SUPABASE_URL` — your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — your Supabase anon public key

## Making changes

1. Edit a file (typically `src/App.jsx`)
2. Commit to GitHub (drag-drop via web UI works fine)
3. Vercel auto-rebuilds and redeploys in ~30 seconds

## Backup

Use the **CSV ↓** button on the History tab to export all trades as a CSV file.
