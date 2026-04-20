import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = (url && key) ? createClient(url, key) : null
export const isConfigured = Boolean(supabase)

// Map React form object → Supabase row
export function toDB(e) {
  return {
    trade_date: e.date || null,
    trade_time: e.time || null,
    instrument: e.instrument || null,
    session: e.session || null,
    killzone: e.killzone || null,
    htf_bias: e.htfBias || null,
    direction: e.direction || null,
    ltf_confirm: e.ltfConfirm || null,
    narrative: e.narrative || null,
    liq_swept: e.liqSwept || null,
    poi_type: e.poiType || null,
    entry_model: e.entryModel || null,
    entry_price: e.entry || null,
    stop_loss: e.sl || null,
    tp1: e.tp1 || null,
    tp2: e.tp2 || null,
    rr: e.rr || null,
    contracts: e.contracts || null,
    managed: e.managed || null,
    result: e.result || null,
    pnl: e.pnl || null,
    emotion: e.emotion || null,
    grade: e.grade || null,
    lesson: e.lesson || null,
    what_worked: e.whatWorked || null,
    what_didnt: e.whatDidnt || null,
  }
}

// Map Supabase row → React form object
export function fromDB(r) {
  return {
    id: r.id,
    date: r.trade_date || '',
    time: r.trade_time || '',
    instrument: r.instrument || '',
    session: r.session || '',
    killzone: r.killzone || '',
    htfBias: r.htf_bias || '',
    direction: r.direction || '',
    ltfConfirm: r.ltf_confirm || '',
    narrative: r.narrative || '',
    liqSwept: r.liq_swept || '',
    poiType: r.poi_type || '',
    entryModel: r.entry_model || '',
    entry: r.entry_price || '',
    sl: r.stop_loss || '',
    tp1: r.tp1 || '',
    tp2: r.tp2 || '',
    rr: r.rr || '',
    contracts: r.contracts || '',
    managed: r.managed || '',
    result: r.result || '',
    pnl: r.pnl || '',
    emotion: r.emotion || '',
    grade: r.grade || '',
    lesson: r.lesson || '',
    whatWorked: r.what_worked || '',
    whatDidnt: r.what_didnt || '',
  }
}

export async function fetchAll() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('trades')
    .select('*')
    .order('trade_date', { ascending: false })
    .order('created_at', { ascending: false })
  if (error) { console.error(error); throw error }
  return (data || []).map(fromDB)
}

export async function insertOne(entry) {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase
    .from('trades')
    .insert(toDB(entry))
    .select()
    .single()
  if (error) { console.error(error); throw error }
  return fromDB(data)
}

export async function updateOne(entry) {
  if (!supabase) throw new Error('Supabase not configured')
  const { data, error } = await supabase
    .from('trades')
    .update(toDB(entry))
    .eq('id', entry.id)
    .select()
    .single()
  if (error) { console.error(error); throw error }
  return fromDB(data)
}

export async function deleteOne(id) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('trades').delete().eq('id', id)
  if (error) { console.error(error); throw error }
}
