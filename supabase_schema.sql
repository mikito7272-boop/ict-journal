-- ICT Sniper Journal — Supabase schema
-- Run this in Supabase → SQL Editor → New Query → Run.
-- This creates the single `trades` table the app reads/writes, and opens it
-- to anon-key clients (fine for a personal journal on a private URL).

create table if not exists trades (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz      default now(),

  trade_date   date,
  trade_time   text,
  instrument   text,
  session      text,
  killzone     text,

  htf_bias     text,
  direction    text,
  ltf_confirm  text,
  narrative    text,

  liq_swept    text,
  poi_type     text,
  entry_model  text,

  entry_price  text,
  stop_loss    text,
  tp1          text,
  tp2          text,
  rr           text,
  contracts    text,
  managed      text,

  result       text,
  pnl          text,
  emotion      text,
  grade        text,

  lesson       text,
  what_worked  text,
  what_didnt   text
);

-- Enable Row Level Security, then open it up for the anon role.
-- This is intentional for a single-user personal app: anyone with the anon
-- key and table name can read/write. Your Vercel URL is not publicly
-- indexed, so in practice this is private. If you later want real auth
-- (multi-user or public), we add Supabase Auth and restrict policies.

alter table trades enable row level security;

drop policy if exists "trades_anon_all" on trades;
create policy "trades_anon_all"
  on trades
  for all
  using (true)
  with check (true);

-- Helpful indexes for sorting and filtering
create index if not exists trades_date_idx       on trades (trade_date desc);
create index if not exists trades_created_idx    on trades (created_at desc);
create index if not exists trades_instrument_idx on trades (instrument);
