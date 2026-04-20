# ICT Sniper Journal — Deployment Guide

You are deploying this to the internet so it runs on your phone and desktop, both talking to the same cloud database. Total time: ~30 minutes. No terminal, no code required.

**You will use three free services:**
1. **Supabase** — the cloud database where your trades live
2. **GitHub** — holds your app code
3. **Vercel** — runs the app and gives it a URL

Follow these in order. Do not skip.

---

## PART 1 — SUPABASE (the database) · ~10 min

### 1. Create account
- Go to **https://supabase.com**
- Click **Start your project** → sign up with GitHub or email

### 2. Create a new project
- Click **New project**
- Name: `ict-journal`
- Database password: **make one up and save it somewhere** (you will not need it for this app, but Supabase requires one)
- Region: pick the one closest to you
- Plan: **Free**
- Click **Create new project** — wait ~2 minutes while it provisions

### 3. Create the trades table
- In the left sidebar, click **SQL Editor** (the icon that looks like `>_`)
- Click **+ New query**
- Open the file `supabase_schema.sql` (in this folder) in any text editor
- Copy the entire contents and paste it into the SQL Editor
- Click **Run** (bottom-right) or press ⌘/Ctrl + Enter
- You should see **Success. No rows returned** — that means the table was created

### 4. Copy your two credentials
- In the left sidebar, click **Project Settings** (gear icon at the bottom)
- Click **API**
- You will see two values you need:
  - **Project URL** — looks like `https://xxxxxxxxxxxx.supabase.co`
  - **Project API keys → `anon` `public`** — a long string starting with `eyJ...`
- **Keep this tab open.** You will paste both into Vercel in Part 3.

---

## PART 2 — GITHUB (code storage) · ~5 min

### 1. Create account
- Go to **https://github.com** → sign up (free)

### 2. Create a new repository
- Top-right, click **+** → **New repository**
- Repository name: `ict-journal`
- Keep it **Public** (Vercel's free tier needs this) or **Private** (also works if you verify your email)
- Check **Add a README file**
- Click **Create repository**

### 3. Upload the app files
- On your repo page, click **Add file** → **Upload files**
- Open this folder on your computer: `ict-journal-webapp`
- Drag **every file and the `src` folder** into the GitHub upload area. You should be uploading:
  - `package.json`
  - `vite.config.js`
  - `index.html`
  - `.gitignore`
  - `.env.example`
  - `supabase_schema.sql`
  - `DEPLOY.md`
  - `src/` (the whole folder containing `App.jsx`, `main.jsx`, `supabase.js`)
- Scroll down, click **Commit changes**

---

## PART 3 — VERCEL (hosting) · ~10 min

### 1. Create account
- Go to **https://vercel.com**
- Click **Sign up** → choose **Continue with GitHub** (use the same GitHub account)

### 2. Import the repo
- On the Vercel dashboard, click **Add New...** → **Project**
- Find `ict-journal` in the list → click **Import**
- **Framework Preset** should auto-detect as **Vite**. If not, pick Vite manually.
- **Leave build settings as the defaults.**

### 3. Add your Supabase credentials as environment variables
Before clicking Deploy, expand the **Environment Variables** section and add two:

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | paste your **Project URL** from Supabase |
| `VITE_SUPABASE_ANON_KEY` | paste your **anon public** key from Supabase |

### 4. Deploy
- Click **Deploy**
- Wait ~1 minute while Vercel builds and launches
- When you see the confetti, click **Continue to Dashboard**
- Your live URL shows at the top — something like `ict-journal-yourname.vercel.app`

---

## PART 4 — PUT IT ON YOUR PHONE · ~1 min

### iPhone (Safari)
1. Open your Vercel URL in Safari
2. Tap the Share button (square with arrow)
3. Scroll down, tap **Add to Home Screen**
4. Name it **ICT Journal** → **Add**
5. A real-looking app icon now sits on your home screen

### Android (Chrome)
1. Open your Vercel URL in Chrome
2. Tap the three-dot menu (top-right)
3. Tap **Add to Home screen** → **Add**

---

## YOU'RE LIVE

Open the app on your phone and on your desktop. Log a trade on one → it shows on the other. Same database, always in sync.

---

## CHANGING THINGS LATER

When you want to tweak a field, color, or add a feature:

1. Open a new Claude conversation → tell Claude what you want to change
2. Claude edits the file (in the `src` folder)
3. Upload the changed file back to your GitHub repo (drag-drop replaces the old version)
4. Vercel auto-redeploys in ~30 seconds
5. Your live site updates. Same URL, same home-screen icon.

You do NOT need to re-do Supabase, GitHub account setup, or Vercel setup again — all of that is permanent.

---

## TROUBLESHOOTING

**"Supabase not configured" banner shows on the deployed site**
→ You forgot the env vars, or the names are wrong. Vercel → Project → Settings → Environment Variables → make sure both exist, spelled exactly: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Then Vercel → Deployments → click latest → **Redeploy**.

**Save fails with an error**
→ The table wasn't created. Go back to Supabase → SQL Editor and re-run `supabase_schema.sql`.

**Blank white page**
→ Open the Vercel URL, right-click → Inspect → Console tab. The error there tells us what broke. Paste it into Claude and we'll fix it.

**Phone shows different trades than desktop**
→ That means one of them is still on the OLD localStorage version. Make sure both are pointing at the Vercel URL, not a local file.

---

## BACKUP

Once a month, open the app → History tab → click **CSV ↓**. Save the file somewhere. That's your escape hatch if anything ever goes wrong.
