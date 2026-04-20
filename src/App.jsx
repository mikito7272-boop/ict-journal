import { useState, useEffect } from "react";
import { isConfigured, fetchAll, insertOne, updateOne, deleteOne } from "./supabase.js";

const bg = "#faf8f5";
const ink = "#1a1a1a";
const muted = "#888";
const accent = "#c0392b";
const line = "#ddd";
const green = "#27ae60";
const red = "#c0392b";

const EMPTY = {
  id: null, date: "", time: "", instrument: "NQ", session: "",
  killzone: "", htfBias: "", direction: "", ltfConfirm: "",
  narrative: "", liqSwept: "", poiType: "", entryModel: "",
  entry: "", sl: "", tp1: "", tp2: "", rr: "", contracts: "",
  managed: "", result: "", pnl: "", emotion: "", grade: "",
  lesson: "", whatWorked: "", whatDidnt: "",
};

// ── HELPERS ──────────────────────────────────────────────────────────────────

function exportCSV(entries) {
  const headers = Object.keys(EMPTY).filter(k => k !== "id");
  const rows = entries.map(e => headers.map(h => `"${(e[h] || "").toString().replace(/"/g, '""')}"`).join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ict-journal-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── SMALL COMPONENTS ─────────────────────────────────────────────────────────

function Label({ text }) {
  return <div style={{ fontSize: 9, letterSpacing: 3, color: muted, marginBottom: 5 }}>{text}</div>;
}

function Block({ title, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{ fontSize: 9, letterSpacing: 5, color: accent, marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
        {title}<div style={{ flex: 1, height: 1, background: line }} />
      </div>
      {children}
    </div>
  );
}

function Field({ label, fieldKey, form, set, options, type }) {
  const s = {
    width: "100%", border: "none", borderBottom: `1px solid ${line}`,
    background: "transparent", fontFamily: "inherit", fontSize: 13,
    color: ink, padding: "6px 0", boxSizing: "border-box", appearance: "none",
    WebkitAppearance: "none",
  };
  return (
    <div>
      <Label text={label} />
      {options
        ? <select value={form[fieldKey]} onChange={e => set(fieldKey, e.target.value)} style={s}>
            <option value="">—</option>
            {options.map(o => <option key={o}>{o}</option>)}
          </select>
        : <input type={type || "text"} value={form[fieldKey]}
            onChange={e => set(fieldKey, e.target.value)} style={s} />}
    </div>
  );
}

function SetupBanner() {
  return (
    <div style={{ background: "#fef3c7", borderBottom: "2px solid #f59e0b", padding: "16px 20px", fontFamily: "'Palatino Linotype','Book Antiqua',serif", fontSize: 13, color: "#78350f" }}>
      <strong>Supabase not configured.</strong> Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in Vercel → Project Settings → Environment Variables, then redeploy. See DEPLOY.md for full setup.
    </div>
  );
}

// ── FORM ─────────────────────────────────────────────────────────────────────

function JournalForm({ onSave, editing, onCancelEdit, busy }) {
  const [form, setForm] = useState(editing || { ...EMPTY });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => { if (editing) setForm(editing); else setForm({ ...EMPTY }); }, [editing]);

  const handleSave = async () => {
    if (!form.date || !form.instrument) {
      alert("Fill in at least Date and Instrument before saving.");
      return;
    }
    await onSave(form);
    setForm({ ...EMPTY });
  };

  return (
    <div style={{ fontFamily: "'Palatino Linotype','Book Antiqua',serif", background: bg, color: ink, padding: "32px 24px" }}>
      <div style={{ maxWidth: 780, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ borderBottom: `3px double ${ink}`, paddingBottom: 16, marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontSize: 9, letterSpacing: 6, color: muted, marginBottom: 6 }}>ICT FUTURES TRADING JOURNAL</div>
            <div style={{ fontSize: 30, fontWeight: "bold", letterSpacing: 1 }}>THE SNIPER</div>
            <div style={{ fontSize: 11, color: muted, marginTop: 4, letterSpacing: 2 }}>ONE SETUP · ONE SHOT · FULL PRECISION</div>
          </div>
          <div>
            <Label text="DATE" />
            <input type="date" value={form.date} onChange={e => set("date", e.target.value)}
              style={{ border: "none", borderBottom: `1px solid ${line}`, background: "transparent", fontFamily: "inherit", fontSize: 14, color: ink, padding: "4px 0" }} />
          </div>
        </div>

        {/* I. Context */}
        <Block title="I. CONTEXT">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 14 }}>
            <Field label="ENTRY TIME" fieldKey="time" form={form} set={set} type="time" />
            <Field label="INSTRUMENT" fieldKey="instrument" form={form} set={set} options={["ES","NQ","YM","RTY","MES","MNQ","CL","MCL","GC","MGC"]} />
            <Field label="SESSION" fieldKey="session" form={form} set={set} options={["London","NY AM","NY PM","Asian"]} />
            <Field label="KILL ZONE" fieldKey="killzone" form={form} set={set}
              options={["London Open (2–5am ET)","NY Open (8:30–11am ET)","NY PM (1:30–4pm ET)","Silver Bullet — 3am","Silver Bullet — 10am","Silver Bullet — 2pm"]} />
          </div>
        </Block>

        {/* II. Bias */}
        <Block title="II. BIAS & NARRATIVE">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 14 }}>
            <Field label="HTF BIAS (D / 4H)" fieldKey="htfBias" form={form} set={set}
              options={["Bullish — Premium","Bullish — Discount","Bearish — Premium","Bearish — Discount","Consolidating"]} />
            <Field label="DIRECTION" fieldKey="direction" form={form} set={set} options={["Long","Short"]} />
            <Field label="LTF CONFIRMATION" fieldKey="ltfConfirm" form={form} set={set}
              options={["CHoCH (Change of Character)","BOS (Break of Structure)","Displacement Candle","MSS on 1m / 5m","SMT Divergence"]} />
          </div>
          <div>
            <Label text="DAILY NARRATIVE — WHAT IS PRICE DOING AND WHY AM I TRADING THIS?" />
            <textarea value={form.narrative} onChange={e => set("narrative", e.target.value)}
              placeholder="e.g. NQ is in Premium after Friday's HOD. Expecting Judas swing up into 4H OB at NY open, then short targeting Tuesday's SSL below 18,850..."
              rows={3} style={{ width:"100%",border:"none",borderBottom:`1px solid ${line}`,background:"transparent",fontFamily:"inherit",fontSize:13,color:ink,resize:"vertical",boxSizing:"border-box",padding:"6px 0" }} />
          </div>
        </Block>

        {/* III. ICT Setup */}
        <Block title="III. ICT SETUP">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
            <Field label="LIQUIDITY SWEPT" fieldKey="liqSwept" form={form} set={set}
              options={["Buy-Side Liq (BSL)","Sell-Side Liq (SSL)","Equal Highs (EQH)","Equal Lows (EQL)","Swing High","Swing Low","New Week OG (NWOG)","New Day OG (NDOG)"]} />
            <Field label="PD ARRAY / POI" fieldKey="poiType" form={form} set={set}
              options={["Bullish OB","Bearish OB","Bullish FVG","Bearish FVG","Breaker Block","Mitigation Block","OTE Zone (.62–.79)","SIBI","BISI","Propulsion Block"]} />
            <Field label="ENTRY MODEL" fieldKey="entryModel" form={form} set={set}
              options={["OTE Retracement (.62–.79)","Silver Bullet","Judas Swing","AMD (Accum / Manip / Dist)","2022 Presentation Model","ICT Unicorn","Seek & Destroy","Other"]} />
          </div>
        </Block>

        {/* IV. Risk */}
        <Block title="IV. RISK PARAMETERS">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 14, marginBottom: 14 }}>
            <Field label="ENTRY" fieldKey="entry" form={form} set={set} />
            <Field label="STOP LOSS" fieldKey="sl" form={form} set={set} />
            <Field label="TP1 (PARTIALS)" fieldKey="tp1" form={form} set={set} />
            <Field label="TP2 / FINAL" fieldKey="tp2" form={form} set={set} />
            <Field label="R:R RATIO" fieldKey="rr" form={form} set={set} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
            <Field label="CONTRACTS / SIZE" fieldKey="contracts" form={form} set={set} />
            <Field label="TRADE MANAGED AS" fieldKey="managed" form={form} set={set}
              options={["Stopped out at SL","Moved to breakeven, stopped","Scaled out at TP1, runner to TP2","Let full position run to TP2","Closed early — fear","Closed early — planned"]} />
          </div>
        </Block>

        {/* V. Outcome */}
        <Block title="V. OUTCOME & DEBRIEF">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 20 }}>
            <Field label="RESULT" fieldKey="result" form={form} set={set} options={["Win","Loss","Breakeven","No trade taken"]} />
            <Field label="P&L ($)" fieldKey="pnl" form={form} set={set} />
            <Field label="EMOTIONAL STATE" fieldKey="emotion" form={form} set={set}
              options={["Calm / Disciplined","FOMO — rushed entry","Revenge — after a loss","Overconfident","Hesitant / missed entry","Anxious but held plan"]} />
          </div>

          <div style={{ marginBottom: 20 }}>
            <Label text="TRADE GRADE" />
            <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
              {[{g:"A",desc:"Perfect"},{g:"B",desc:"Good"},{g:"C",desc:"Marginal"},{g:"D",desc:"Forced"},{g:"F",desc:"Rule break"}].map(({g,desc}) => (
                <button key={g} onClick={() => set("grade", g)}
                  style={{ flex:"1 1 50px",padding:"10px 0",background:form.grade===g?accent:"transparent",border:`1px solid ${form.grade===g?accent:line}`,color:form.grade===g?"#fff":muted,fontFamily:"inherit",fontSize:16,cursor:"pointer",transition:"all 0.15s",minWidth:50 }}>
                  {g}
                  <div style={{ fontSize:8,letterSpacing:1,marginTop:3,color:form.grade===g?"rgba(255,255,255,0.7)":"#bbb" }}>{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {[{label:"KEY LESSON / WHAT DID PRICE TEACH YOU?",key:"lesson",ph:"e.g. Entered before the sweep confirmed. Wait for SSL to print before looking for longs."},
            {label:"WHAT WORKED WELL?",key:"whatWorked",ph:"e.g. Kill zone timing was perfect. Waited for FVG fill before entering."},
            {label:"ONE THING TO FIX BEFORE NEXT TRADE:",key:"whatDidnt",ph:"e.g. Stop moving SL after entry. It's valid or it's not."}
          ].map(f => (
            <div key={f.key} style={{ marginBottom: 14 }}>
              <Label text={f.label} />
              <textarea value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.ph} rows={2}
                style={{ width:"100%",border:"none",borderBottom:`1px solid ${line}`,background:"transparent",fontFamily:"inherit",fontSize:13,color:ink,resize:"vertical",boxSizing:"border-box",padding:"6px 0" }} />
            </div>
          ))}
        </Block>

        <div style={{ borderTop:`3px double ${ink}`,paddingTop:20,display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap" }}>
          {editing && (
            <button onClick={onCancelEdit}
              style={{ background:"transparent",color:muted,border:`1px solid ${line}`,padding:"12px 32px",fontFamily:"inherit",fontSize:12,letterSpacing:3,cursor:"pointer" }}>
              CANCEL
            </button>
          )}
          <button onClick={handleSave} disabled={busy}
            style={{ background:busy?"#888":accent,color:"#fff",border:"none",padding:"14px 48px",fontFamily:"inherit",fontSize:12,letterSpacing:3,cursor:busy?"wait":"pointer" }}>
            {busy ? "SAVING…" : editing ? "UPDATE ENTRY" : "COMMIT TO LOG"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── HISTORY ──────────────────────────────────────────────────────────────────

function History({ entries, onEdit, onDelete, onExport }) {
  const [filter, setFilter] = useState("All");
  const instruments = ["All", ...new Set(entries.map(e => e.instrument).filter(Boolean))];
  const filtered = filter === "All" ? entries : entries.filter(e => e.instrument === filter);
  const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));
  const resultColor = r => r === "Win" ? green : r === "Loss" ? red : muted;

  return (
    <div style={{ fontFamily:"'Palatino Linotype','Book Antiqua',serif",background:bg,color:ink,padding:"32px 24px",minHeight:"60vh" }}>
      <div style={{ maxWidth:780,margin:"0 auto" }}>
        <div style={{ borderBottom:`3px double ${ink}`,paddingBottom:16,marginBottom:28 }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-end",flexWrap:"wrap",gap:12 }}>
            <div>
              <div style={{ fontSize:9,letterSpacing:6,color:muted,marginBottom:6 }}>ICT FUTURES TRADING JOURNAL</div>
              <div style={{ fontSize:28,fontWeight:"bold",letterSpacing:1 }}>TRADE HISTORY</div>
              <div style={{ fontSize:11,color:muted,marginTop:4 }}>{entries.length} entries logged</div>
            </div>
            <div style={{ display:"flex",gap:8,flexWrap:"wrap",alignItems:"center" }}>
              {instruments.map(i => (
                <button key={i} onClick={() => setFilter(i)}
                  style={{ padding:"6px 14px",background:filter===i?ink:"transparent",color:filter===i?"#fff":muted,border:`1px solid ${line}`,fontFamily:"inherit",fontSize:10,letterSpacing:2,cursor:"pointer" }}>
                  {i}
                </button>
              ))}
              <button onClick={onExport}
                style={{ padding:"6px 14px",background:"transparent",color:accent,border:`1px solid ${accent}`,fontFamily:"inherit",fontSize:10,letterSpacing:2,cursor:"pointer" }}>
                CSV ↓
              </button>
            </div>
          </div>
        </div>

        {sorted.length === 0
          ? <div style={{ textAlign:"center",color:muted,padding:60,fontSize:13 }}>No trades logged yet. Start with the Log Trade tab.</div>
          : sorted.map(e => (
            <div key={e.id} style={{ borderBottom:`1px solid ${line}`,paddingBottom:20,marginBottom:20 }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10,flexWrap:"wrap",gap:8 }}>
                <div>
                  <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:4,flexWrap:"wrap" }}>
                    <span style={{ fontWeight:"bold",fontSize:16 }}>{e.instrument}</span>
                    <span style={{ fontSize:12,color:muted }}>{e.date}</span>
                    {e.session && <span style={{ fontSize:10,letterSpacing:2,color:muted,border:`1px solid ${line}`,padding:"2px 8px" }}>{e.session}</span>}
                    {e.direction && <span style={{ fontSize:10,letterSpacing:2,padding:"2px 8px",background:e.direction==="Long"?"#eafaf1":"#fdf0f0",color:e.direction==="Long"?green:red }}>{e.direction.toUpperCase()}</span>}
                  </div>
                  <div style={{ fontSize:11,color:muted }}>{[e.killzone,e.entryModel,e.poiType].filter(Boolean).join(" · ")}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  {e.result && <div style={{ fontWeight:"bold",fontSize:15,color:resultColor(e.result) }}>{e.result}</div>}
                  {e.pnl && <div style={{ fontSize:13,color:parseFloat(e.pnl)>=0?green:red,fontWeight:"bold" }}>{parseFloat(e.pnl)>=0?"+":""}{e.pnl}</div>}
                  {e.grade && <div style={{ fontSize:11,color:muted,marginTop:4 }}>Grade: <strong>{e.grade}</strong></div>}
                </div>
              </div>
              {e.narrative && (
                <div style={{ fontSize:12,color:"#555",fontStyle:"italic",borderLeft:`2px solid ${line}`,paddingLeft:12,marginBottom:8 }}>"{e.narrative}"</div>
              )}
              {e.lesson && <div style={{ fontSize:11,color:muted }}><strong style={{ color:accent }}>Lesson:</strong> {e.lesson}</div>}
              <div style={{ display:"flex",gap:12,marginTop:12 }}>
                <button onClick={() => onEdit(e)} style={{ background:"transparent",border:`1px solid ${line}`,color:muted,padding:"4px 16px",fontFamily:"inherit",fontSize:10,letterSpacing:2,cursor:"pointer" }}>EDIT</button>
                <button onClick={() => onDelete(e.id)} style={{ background:"transparent",border:`1px solid ${line}`,color:"#dba",padding:"4px 16px",fontFamily:"inherit",fontSize:10,letterSpacing:2,cursor:"pointer" }}>DELETE</button>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// ── STATS ─────────────────────────────────────────────────────────────────────

function Stats({ entries }) {
  const traded = entries.filter(e => e.result && e.result !== "No trade taken");
  const wins = traded.filter(e => e.result === "Win").length;
  const losses = traded.filter(e => e.result === "Loss").length;
  const be = traded.filter(e => e.result === "Breakeven").length;
  const winRate = traded.length ? ((wins / traded.length) * 100).toFixed(1) : 0;
  const totalPnl = entries.reduce((sum, e) => sum + (parseFloat(e.pnl) || 0), 0);
  const rrs = entries.map(e => parseFloat(e.rr)).filter(n => !isNaN(n) && n > 0);
  const avgRR = rrs.length ? (rrs.reduce((a,b)=>a+b,0)/rrs.length).toFixed(2) : "—";

  const gradeCount = {};
  entries.forEach(e => { if (e.grade) gradeCount[e.grade] = (gradeCount[e.grade]||0)+1; });

  const modelCount = {};
  entries.forEach(e => { if (e.entryModel) modelCount[e.entryModel] = (modelCount[e.entryModel]||0)+1; });
  const topModels = Object.entries(modelCount).sort((a,b)=>b[1]-a[1]).slice(0,5);

  const emotionCount = {};
  entries.forEach(e => { if (e.emotion) emotionCount[e.emotion] = (emotionCount[e.emotion]||0)+1; });
  const topEmotions = Object.entries(emotionCount).sort((a,b)=>b[1]-a[1]).slice(0,4);

  const StatBox = ({ label, value, color, sub }) => (
    <div style={{ border:`1px solid ${line}`,padding:16,textAlign:"center" }}>
      <div style={{ fontSize:9,letterSpacing:3,color:muted,marginBottom:8 }}>{label}</div>
      <div style={{ fontSize:28,fontWeight:"bold",color:color||ink }}>{value}</div>
      {sub && <div style={{ fontSize:10,color:muted,marginTop:4 }}>{sub}</div>}
    </div>
  );

  const Bar = ({ label, count, total, color }) => (
    <div style={{ marginBottom:10 }}>
      <div style={{ display:"flex",justifyContent:"space-between",marginBottom:4 }}>
        <span style={{ fontSize:11,color:ink }}>{label}</span>
        <span style={{ fontSize:11,color:muted }}>{count}</span>
      </div>
      <div style={{ height:6,background:"#eee" }}>
        <div style={{ height:"100%",width:`${total?((count/total)*100):0}%`,background:color||ink,transition:"width 0.5s" }} />
      </div>
    </div>
  );

  return (
    <div style={{ fontFamily:"'Palatino Linotype','Book Antiqua',serif",background:bg,color:ink,padding:"32px 24px",minHeight:"60vh" }}>
      <div style={{ maxWidth:780,margin:"0 auto" }}>
        <div style={{ borderBottom:`3px double ${ink}`,paddingBottom:16,marginBottom:28 }}>
          <div style={{ fontSize:9,letterSpacing:6,color:muted,marginBottom:6 }}>ICT FUTURES TRADING JOURNAL</div>
          <div style={{ fontSize:28,fontWeight:"bold",letterSpacing:1 }}>PERFORMANCE STATS</div>
          <div style={{ fontSize:11,color:muted,marginTop:4 }}>{entries.length} entries logged</div>
        </div>

        {entries.length === 0
          ? <div style={{ textAlign:"center",color:muted,padding:60,fontSize:13 }}>No data yet. Log some trades first.</div>
          : <>
              <div style={{ fontSize:9,letterSpacing:5,color:accent,marginBottom:16,display:"flex",alignItems:"center",gap:12 }}>
                OVERVIEW <div style={{ flex:1,height:1,background:line }} />
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(140px, 1fr))",gap:14,marginBottom:28 }}>
                <StatBox label="WIN RATE" value={`${winRate}%`} color={parseFloat(winRate)>=50?green:red} sub={`${wins}W / ${losses}L / ${be}BE`} />
                <StatBox label="TOTAL P&L" value={`${totalPnl>=0?"+":""}$${totalPnl.toFixed(0)}`} color={totalPnl>=0?green:red} />
                <StatBox label="AVG R:R" value={avgRR} />
                <StatBox label="TOTAL TRADES" value={entries.length} sub={`${traded.length} executed`} />
              </div>

              <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(280px, 1fr))",gap:28,marginBottom:28 }}>
                <div>
                  <div style={{ fontSize:9,letterSpacing:5,color:accent,marginBottom:16,display:"flex",alignItems:"center",gap:12 }}>
                    EXECUTION GRADES <div style={{ flex:1,height:1,background:line }} />
                  </div>
                  {["A","B","C","D","F"].map(g => (
                    <Bar key={g} label={`Grade ${g}`} count={gradeCount[g]||0} total={entries.length}
                      color={g==="A"?green:g==="B"?"#2980b9":g==="C"?"#f39c12":g==="D"?"#e67e22":red} />
                  ))}
                </div>
                <div>
                  <div style={{ fontSize:9,letterSpacing:5,color:accent,marginBottom:16,display:"flex",alignItems:"center",gap:12 }}>
                    TOP ENTRY MODELS <div style={{ flex:1,height:1,background:line }} />
                  </div>
                  {topModels.length === 0
                    ? <div style={{ fontSize:12,color:muted }}>No data yet.</div>
                    : topModels.map(([model, count]) => <Bar key={model} label={model} count={count} total={entries.length} color={ink} />)
                  }
                </div>
              </div>

              <div style={{ fontSize:9,letterSpacing:5,color:accent,marginBottom:16,display:"flex",alignItems:"center",gap:12 }}>
                EMOTIONAL PATTERNS <div style={{ flex:1,height:1,background:line }} />
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))",gap:10,marginBottom:28 }}>
                {topEmotions.length === 0
                  ? <div style={{ fontSize:12,color:muted }}>No data yet.</div>
                  : topEmotions.map(([emotion, count]) => (
                      <div key={emotion} style={{ border:`1px solid ${line}`,padding:"12px 16px",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                        <span style={{ fontSize:11,color:ink }}>{emotion}</span>
                        <span style={{ fontSize:14,fontWeight:"bold",color:muted }}>{count}x</span>
                      </div>
                    ))
                }
              </div>

              {(() => {
                const pts = [...entries].filter(e=>e.date&&e.pnl).sort((a,b)=>new Date(a.date)-new Date(b.date));
                if (pts.length < 2) return null;
                let running = 0;
                const points = pts.map(e => { running += parseFloat(e.pnl)||0; return running; });
                const max = Math.max(...points, 1);
                const min = Math.min(...points, 0);
                const range = max - min || 1;
                const W = 700, H = 120, pad = 20;
                const cx = i => pad + (i / (points.length - 1)) * (W - pad * 2);
                const cy = v => H - pad - ((v - min) / range) * (H - pad * 2);
                const d = points.map((v,i) => `${i===0?"M":"L"}${cx(i)},${cy(v)}`).join(" ");
                return (
                  <div>
                    <div style={{ fontSize:9,letterSpacing:5,color:accent,marginBottom:16,display:"flex",alignItems:"center",gap:12 }}>
                      EQUITY CURVE <div style={{ flex:1,height:1,background:line }} />
                    </div>
                    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ border:`1px solid ${line}`,background:"#fff",display:"block" }}>
                      <line x1={pad} y1={cy(0)} x2={W-pad} y2={cy(0)} stroke={line} strokeWidth="1" strokeDasharray="4,4" />
                      <path d={d} fill="none" stroke={points[points.length-1]>=0?green:red} strokeWidth="2" />
                      {points.map((v,i) => <circle key={i} cx={cx(i)} cy={cy(v)} r="3" fill={v>=0?green:red} />)}
                    </svg>
                    <div style={{ display:"flex",justifyContent:"space-between",fontSize:9,color:muted,marginTop:4 }}>
                      <span>{pts[0]?.date}</span>
                      <span>{pts[pts.length-1]?.date}</span>
                    </div>
                  </div>
                );
              })()}
            </>
        }
      </div>
    </div>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState("journal");
  const [entries, setEntries] = useState([]);
  const [editing, setEditing] = useState(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // Initial load from Supabase
  useEffect(() => {
    if (!isConfigured) { setLoading(false); return; }
    (async () => {
      try {
        const rows = await fetchAll();
        setEntries(rows);
      } catch (e) {
        setError(`Could not load entries: ${e.message || e}`);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async (entry) => {
    setBusy(true);
    setError(null);
    try {
      if (entry.id) {
        const updated = await updateOne(entry);
        setEntries(list => list.map(e => e.id === updated.id ? updated : e));
      } else {
        const inserted = await insertOne(entry);
        setEntries(list => [inserted, ...list]);
      }
      setEditing(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      setTab("history");
    } catch (e) {
      setError(`Save failed: ${e.message || e}`);
      alert(`Save failed: ${e.message || e}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this entry permanently?")) return;
    try {
      await deleteOne(id);
      setEntries(list => list.filter(e => e.id !== id));
    } catch (e) {
      alert(`Delete failed: ${e.message || e}`);
    }
  };

  const handleEdit = (entry) => {
    setEditing(entry);
    setTab("journal");
    window.scrollTo(0, 0);
  };

  const tabs = [
    { id:"journal", label:"LOG TRADE" },
    { id:"history", label:`HISTORY (${entries.length})` },
    { id:"stats",   label:"STATS" },
  ];

  return (
    <div style={{ background: bg, minHeight: "100vh" }}>
      {!isConfigured && <SetupBanner />}
      {error && (
        <div style={{ background:"#fee2e2",color:"#991b1b",padding:"10px 20px",fontSize:12,fontFamily:"'Palatino Linotype',serif" }}>
          {error}
        </div>
      )}

      {/* Nav */}
      <div style={{ background:ink,display:"flex",alignItems:"center",padding:"0 20px",position:"sticky",top:0,zIndex:100,overflowX:"auto" }}>
        <div style={{ fontSize:9,letterSpacing:3,color:"#555",marginRight:20,whiteSpace:"nowrap",paddingTop:2 }}>THE SNIPER</div>
        {tabs.map(t => (
          <button key={t.id} onClick={() => { setEditing(null); setTab(t.id); }}
            style={{ padding:"14px 18px",background:"transparent",border:"none",borderBottom:tab===t.id?`2px solid ${accent}`:"2px solid transparent",color:tab===t.id?"#fff":"#666",fontFamily:"'Palatino Linotype','Book Antiqua',serif",fontSize:10,letterSpacing:3,cursor:"pointer",whiteSpace:"nowrap" }}>
            {t.label}
          </button>
        ))}
        {saved && <div style={{ marginLeft:"auto",fontSize:10,letterSpacing:3,color:green,whiteSpace:"nowrap",paddingLeft:16 }}>✓ SAVED</div>}
        {loading && <div style={{ marginLeft:"auto",fontSize:10,letterSpacing:3,color:muted,whiteSpace:"nowrap",paddingLeft:16 }}>LOADING…</div>}
      </div>

      {tab === "journal" && <JournalForm onSave={handleSave} editing={editing} onCancelEdit={() => setEditing(null)} busy={busy} />}
      {tab === "history" && <History entries={entries} onEdit={handleEdit} onDelete={handleDelete} onExport={() => exportCSV(entries)} />}
      {tab === "stats"   && <Stats entries={entries} />}
    </div>
  );
}
