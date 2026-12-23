"use client";
import { ReactNode, useEffect, useRef, useState } from "react";
import { Users, Package, Wallet, ClipboardList, Siren, Briefcase, Mic, ShieldCheck, FileSearch, Lock, Play, Pause } from "lucide-react";

const LOGO = "/logo-mark.svg";
const LAUNCH_URL = "#top"; // set to the assistant's internal URL
const GUIDE_URL = "#how-it-works"; // set to the quick guide
// Plug in .mp4, .webm or .gif paths; empty shows the animated mockup.
const MEDIA: Record<string, string> = { customer: "", emergency: "", partner: "", finance: "" }; // .mp4 or .webm

type Tone = "ok" | "warn" | "bad" | "plain";
type Row = [string, string, Tone?];
const TONE: Record<Tone, string> = { ok: "#15803D", warn: "#9A5304", bad: "#CF1322", plain: "#0F172A" };

const BENTO: { icon: typeof Users; title: string; text: string; rows: Row[]; wide?: boolean }[] = [
  { icon: Users, title: "Customers & Dependents", text: "Beneficiary profile, age and gender, sponsor, emergency contacts, city, onboarding preferences and linked family.", rows: [["Sponsor", "Customer A"], ["Beneficiary", "74 F, Hyderabad"], ["Emergency contact", "On file", "ok"]], wide: true },
  { icon: Package, title: "Packages & Subscription History", text: "Active plan, start and end dates, the renewal timeline and early-renewal overlaps.", rows: [["Original end", "31 Mar 2027"], ["Revised end", "30 Mar 2028", "warn"]] },
  { icon: Wallet, title: "Payments & Wallets", text: "Plan and request receipts, wallet balance, ledger, pending invoices and payment status.", rows: [["Plan received", "₹48,000", "ok"], ["Wallet", "₹8,450"], ["Pending", "₹2,300", "bad"]] },
  { icon: ClipboardList, title: "Requests & Service History", text: "Care visits, bookings, open and closed tickets, assigned staff and unresolved backlogs.", rows: [["REQ-1042", "Open", "warn"], ["REQ-0998", "Closed", "ok"]], wide: true },
  { icon: Siren, title: "Emergencies & Response Logs", text: "Real or false classification, ambulance and driver tracking, hospital acceptance or drop-off fallback, closure notes.", rows: [["EMG-0072", "Real", "bad"], ["Ambulance", "Tracked"], ["Hospital", "Drop-off fallback", "warn"]], wide: true },
  { icon: Briefcase, title: "Employees & Operations", text: "Care Manager and Support Executive workloads, SLA adherence, follow-up queues and city trends.", rows: [["Follow-ups due", "14", "warn"], ["SLA met", "92%", "ok"]] },
];

const STEPS = [["Ask in Plain English", "Type a customer name, ID, city or operational question."], ["Instant Cross-Module Synthesis", "Records from CRM, packages, wallets, requests and emergency logs come together."], ["Verify & Act with Confidence", "Check cited IDs, dates and figures before you call, renew or escalate."]];
const ROLES = [["Care Managers", "Pre-visit context, dependent details, language preferences and open requests."], ["Support Executives", "Fast lookup during live calls and emergency verification."], ["Finance & Billing", "Plan receipts, request payments, wallet reconciliation and renewal overlaps."], ["Leadership & Ops Heads", "City metrics, real vs. false emergency ratios and backlog snapshots."]];
const TRUST = [{ icon: Lock, t: "Internal-Only Access", d: "Role-based permissions for Anvayaa staff." }, { icon: FileSearch, t: "Source-Backed Answers", d: "Answers cite Request IDs, Customer IDs and dates." }, { icon: ShieldCheck, t: "Audit-Safe Read Flow", d: "Guides decisions without silently changing production records." }];
const NAV = [["Ask", "top"], ["Ecosystem", "ecosystem"], ["Modules", "modules"], ["Onboarding", "onboarding"], ["Emergencies", "emergencies"], ["Partners", "partners"], ["Live Demos", "demos"], ["How It Works", "how-it-works"], ["Roles", "roles"], ["Security", "security"]];

const CSS = `
html{scroll-behavior:smooth}
.ao{background:#FAF8FA;color:#334155;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-x:clip}
.ao h1,.ao h2,.ao h3{color:#0F172A;letter-spacing:-.025em;font-weight:800}
.ao .card h3.ink{color:#0F172A}.ao section,.ao footer{scroll-margin-top:110px}
.ao a:focus-visible,.ao button:focus-visible,.ao input:focus-visible{outline:3px solid #C98E58;outline-offset:2px}
.plum{background:linear-gradient(135deg,#914573,#7D2954 45%,#531736)}.ao .plum h2,.ao .plum h3{color:#F6E2B3}
.btn{background:#7D2954;color:#fff}.gold{background:#F6E2B3;color:#531736}
.card{background:#fff;border:1px solid #E2E8F0;border-radius:18px;box-shadow:0 20px 40px -32px #531736}
.glow{border:1px solid #E2B986;box-shadow:0 0 40px -12px #E2B986}
@media (prefers-reduced-motion:no-preference){
.rv{opacity:0;transform:translateY(20px);transition:opacity .6s,transform .6s}.rv.in{opacity:1;transform:none}
.row{animation:enter .5s both}.float{animation:float 5s ease-in-out infinite}.slide{transition:transform .35s}
.bar{transform:scaleX(0);transform-origin:left;transition:transform 1.2s .3s}.in .bar{transform:none}}
.paused *{animation-play-state:paused!important}
@keyframes enter{from{opacity:0;transform:translateY(8px)}}@keyframes float{50%{transform:translateY(-8px)}}
.ao{position:relative}
#top{background:radial-gradient(60% 40% at 50% 0%,rgba(226,185,134,.28),transparent 70%),radial-gradient(40% 35% at 10% 25%,rgba(145,69,115,.14),transparent 70%)}
.ao h2:after{content:"";display:block;width:56px;height:4px;border-radius:4px;background:#C98E58;margin-top:12px}
#top h2:after,footer h2:after{display:none}
.ao .card{transition:box-shadow .3s,translate .3s}.ao article.card:hover{translate:0 -5px;box-shadow:0 26px 44px -28px #531736}
.nav{overflow-x:auto;white-space:nowrap;max-width:100%}.nav a{padding:6px 2px;border-bottom:2px solid transparent}.nav a:hover{border-color:#C98E58}
.progress{position:absolute;left:0;bottom:-1px;height:3px;width:100%;background:#C98E58;transform-origin:left;transform:scaleX(0)}
@supports(animation-timeline:scroll()){.progress{animation:grow linear both;animation-timeline:scroll()}}
@keyframes grow{to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){.ao .card{transition:none}.ao article.card:hover{translate:none}.progress{display:none}}`;

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.15 });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return [ref, seen] as const;
}

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return <div ref={ref} className={`rv ${seen ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

const Rows = ({ rows }: { rows: readonly Row[] }) => (
  <dl className="text-sm">{rows.map(([k, v, t = "plain"], i) => (
    <div key={k} className="row flex justify-between gap-3 py-2 border-t border-slate-200" style={{ animationDelay: `${i * 0.1}s` }}>
      <dt>{k}</dt><dd className="font-bold text-right" style={{ color: TONE[t] }}>{v}</dd>
    </div>))}</dl>
);

const Mark = ({ size = 40 }: { size?: number }) => <img src={LOGO} alt="" width={size} height={size} style={{ borderRadius: size * 0.24 }} />;
const wrap = "max-w-6xl mx-auto px-5";
const H2 = ({ children }: { children: ReactNode }) => <h2 className="text-3xl md:text-4xl mb-8">{children}</h2>;

type Block = { h: string; rows?: Row[]; bars?: [string, number, number, string][]; table?: string[][] };
type Answer = { chip: string; keys: RegExp; title: string; sub: string; stats: Row[]; blocks: Block[] };

const ANSWERS: Answer[] = [
  { chip: "Tell me everything about Customer A", keys: /customer|cus-?0001|dependent|subscription|renew/i, title: "Customer A · CUS-0001", sub: "Registered April 2022 · Customer for 4 years 8 months · Active",
    stats: [["Total revenue", "₹2,32,500"], ["Total expense", "₹1,20,000"], ["Margin (48%)", "₹1,12,500", "ok"], ["Times renewed", "4"]],
    blocks: [
      { h: "Registration & dependents", rows: [["Sponsor city", "Bengaluru"], ["Dependent 1", "Mother, 74"], ["Dependent 2", "Father, 78"], ["Emergency contact", "On file", "ok"]] },
      { h: "Current subscription", rows: [["Plan", "Sample Care Plan"], ["Renewed early", "10 Dec 2026", "warn"], ["Original end", "31 Mar 2027"], ["Revised end", "30 Mar 2028"]] },
      { h: "Benefits used this term", bars: [["Care Manager visits", 17, 24, "17 of 24"], ["Doctor consults", 5, 12, "5 of 12"], ["Lab collections", 3, 4, "3 of 4"], ["Ambulance assists", 1, 2, "1 of 2"]] },
      { h: "Where the expense went", bars: [["Care Manager visits", 78000, 120000, "₹78,000"], ["Service requests", 24600, 120000, "₹24,600"], ["Emergencies", 11400, 120000, "₹11,400"], ["Onboarding & admin", 6000, 120000, "₹6,000"]] },
      { h: "History by year", table: [["Year", "Event", "Plan amount"], ["2022", "Registered", "₹36,000"], ["2023", "Renewal 1", "₹40,000"], ["2024", "Renewal 2", "₹42,000"], ["2025", "Renewal 3", "₹48,000"], ["2026", "Renewal 4 (early)", "₹48,000"]] },
      { h: "Read before quoting margin", rows: [["Paid requests in revenue", "₹18,500"], ["Advance for term not yet started", "₹48,000", "warn"]] },
    ] },
  { chip: "Status of request REQ-1042", keys: /request|req-?\d|ticket|backlog/i, title: "REQ-1042 · Care visit", sub: "Customer A · Raised 17 Dec 2026",
    stats: [["Status", "Open", "warn"], ["Age", "6 days", "bad"], ["Billed", "₹1,500"], ["Cost so far", "₹600"]],
    blocks: [{ h: "Timeline", table: [["Date", "Action", "By"], ["17 Dec", "Raised", "Sponsor"], ["18 Dec", "Assigned", "Care Manager 1"], ["20 Dec", "Visit rescheduled", "Care Manager 1"]] }, { h: "Next step", rows: [["Visit completion", "Pending", "bad"], ["Owner", "Care Manager 1"]] }] },
  { chip: "Today's wallet transactions", keys: /wallet|transaction|incoming|outgoing|pms|today/i, title: "Wallet movement · 23 Dec 2026", sub: "All customer wallets, today",
    stats: [["Opening", "₹4,12,600"], ["Incoming", "+₹65,500", "ok"], ["Outgoing", "−₹25,500", "bad"], ["Closing", "₹4,52,600"]],
    blocks: [{ h: "Transactions", table: [["Time", "Ref", "Detail", "Amount"], ["09:12", "TXN-501", "Plan renewal", "+₹48,000"], ["10:05", "TXN-502", "Wallet top-up", "+₹5,000"], ["11:30", "TXN-503", "Pharmacy order", "−₹8,200"], ["12:48", "TXN-504", "Lab collection", "−₹2,300"], ["14:20", "TXN-505", "Request payment", "+₹12,500"], ["15:02", "TXN-506", "Refund", "−₹15,000"]] }] },
  { chip: "How is finance this month?", keys: /financ|revenue|expense|profit|month/i, title: "Finance · December 2026", sub: "Month to date",
    stats: [["Revenue", "₹25,75,000"], ["Expense", "₹18,15,000"], ["Net", "₹7,60,000", "ok"], ["Net margin", "29.5%"]],
    blocks: [{ h: "Revenue by stream", bars: [["Subscriptions", 1840, 2575, "₹18,40,000"], ["Service requests", 425, 2575, "₹4,25,000"], ["Corporate", 310, 2575, "₹3,10,000"]] }, { h: "Expense by head", bars: [["Staff", 1120, 1815, "₹11,20,000"], ["Vendors", 480, 1815, "₹4,80,000"], ["Operations", 215, 1815, "₹2,15,000"]] }] },
  { chip: "What needs audit attention?", keys: /audit|exception|compliance|unpaid/i, title: "Audit exceptions", sub: "Open items as of 23 Dec 2026",
    stats: [["Open exceptions", "11", "warn"], ["Unpaid invoices", "₹18,400", "bad"], ["Missing receipts", "2", "bad"], ["Overlap renewals", "3", "warn"]],
    blocks: [{ h: "Items to clear", table: [["Item", "Count", "Owner"], ["Unpaid invoices", "5", "Finance"], ["Renewal overlaps", "3", "Finance"], ["Wallet entries without receipt", "2", "Accounts"], ["Emergency without closure note", "1", "Operations"]] }] },
  { chip: "Tell me about our ambulance partner", keys: /partner|vendor|ambulance|doctor|contract|rate ?card/i, title: "Ambulance partner", sub: "Registered 12 Mar 2024 · Contract valid till 11 Mar 2027",
    stats: [["Pending payment", "₹21,500", "warn"], ["Total paid", "₹3,86,000"], ["Revenue from partnership", "₹62,400", "ok"], ["Contract days left", "78", "warn"]],
    blocks: [{ h: "Rate card", rows: [["Basic life support", "₹3,500"], ["Advanced life support", "₹6,000"]] }, { h: "Service this month", rows: [["Jobs", "6"], ["On time", "83%", "warn"], ["Payment status", "Invoice received", "warn"]] }] },
];

function BlockCard({ b }: { b: Block }) {
  return (
    <div className="card p-4 min-w-0">
      <h3 className="text-sm mb-3">{b.h}</h3>
      {b.rows && <Rows rows={b.rows} />}
      {b.bars?.map(([l, v, max, text]) => (
        <div key={l} className="mb-3 text-sm"><div className="flex justify-between gap-2"><span>{l}</span><strong>{text}</strong></div>
          <div className="h-2 mt-1 rounded-full bg-slate-100" aria-hidden="true"><div className="row h-2 rounded-full plum" style={{ width: `${(v / max) * 100}%` }} /></div></div>))}
      {b.table && <div className="overflow-x-auto"><table className="w-full text-sm text-left">
        <thead><tr>{b.table[0].map((c) => <th key={c} className="py-2 pr-3">{c}</th>)}</tr></thead>
        <tbody>{b.table.slice(1).map((r, i) => <tr key={i} className="border-t border-slate-200">{r.map((c, j) => <td key={j} className="py-2 pr-3">{c}</td>)}</tr>)}</tbody></table></div>}
    </div>
  );
}

function HeroSection() {
  const [active, setActive] = useState<number | null>(0);
  const [q, setQ] = useState(ANSWERS[0].chip);
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState("");
  const answer = (text: string) => {
    setQ(text); setNote("");
    const exact = ANSWERS.findIndex((a) => a.chip === text);
    // Order matters: specific topics are checked before the broad customer match.
    const found = exact >= 0 ? exact : [1, 4, 2, 5, 3, 0].find((i) => ANSWERS[i].keys.test(text));
    setActive(found ?? null);
  };
  const listen = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return setNote("Voice input is not available in this browser. Please type your question.");
    const r = new SR();
    r.lang = "en-IN";
    r.onresult = (e: any) => answer(e.results[0][0].transcript);
    r.onerror = () => setNote("I couldn't hear that. Check microphone permission or type instead.");
    r.onend = () => setListening(false);
    setListening(true); r.start();
  };
  const a = active === null ? null : ANSWERS[active];
  return (
    <section id="top" className={`${wrap} py-14`}>
      <div className="text-center max-w-3xl mx-auto">
        <button onClick={listen} disabled={listening} aria-label="Ask by voice" className={`plum glow rounded-full mx-auto mb-5 flex items-center justify-center text-white w-24 h-24 ${listening ? "animate-pulse" : "float"}`}><Mic size={34} /></button>
        <h1 className="text-4xl md:text-5xl leading-tight mb-3">Ask anything about Anvayaa. See the whole answer.</h1>
        <p className="text-lg mb-6">Customers, requests, finance, wallets and audit in one place for management.</p>
        <form onSubmit={(e) => { e.preventDefault(); answer(q); }} className="card flex gap-2 p-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Your question" className="flex-1 min-w-0 px-3 py-3" />
          <button className="btn rounded-xl px-6 font-bold">Ask</button>
        </form>
        <div className="flex flex-wrap justify-center gap-2 mt-3">{ANSWERS.map((x, i) => <button key={x.chip} onClick={() => answer(x.chip)} aria-pressed={i === active} className={`rounded-full px-4 py-2 text-xs font-bold ${i === active ? "btn" : "gold"}`}>{x.chip}</button>)}</div>
        <p role="status" className="text-sm mt-2">{listening ? "Listening…" : note}</p>
      </div>
      <div aria-live="polite" className="mt-6">
        {!a ? <p className="card p-6 text-center">This preview can't answer that yet. Try one of the example questions.</p> : (
          <div key={active} className="row">
            <h2 className="text-2xl">{a.title}</h2><p className="text-sm mb-4">{a.sub} · Sample data</p>
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">{a.stats.map(([k, v, t = "plain"]) => <div key={k} className="card p-4"><dt className="text-xs">{k}</dt><dd className="text-2xl font-extrabold" style={{ color: TONE[t] }}>{v}</dd></div>)}</dl>
            <div className={`grid grid-cols-1 gap-4 ${a.blocks.length > 1 ? "md:grid-cols-2" : ""}`}>{a.blocks.map((b) => <BlockCard key={b.h} b={b} />)}</div>
          </div>)}
      </div>
    </section>
  );
}

const FLOW: [string, string][] = [["Sponsor & family", "Onboarding and dependents"], ["Subscription", "Plan, benefits and renewals"], ["Care delivery", "Care Managers, appointments, requests"], ["Partners", "Doctors, ambulance, labs, pharmacy"], ["Money", "Billing, wallet and finance"], ["Audit", "Exceptions and follow-ups"]];
const Ecosystem = () => (
  <section id="ecosystem" className="plum text-white"><div className={`${wrap} py-20`}>
    <h2 className="text-3xl md:text-4xl mb-3">One connected care ecosystem</h2>
    <p className="mb-8 max-w-2xl">Follow a family from onboarding to audit, including every partner who served them.</p>
    <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{FLOW.map(([t, d], i) => (
      <li key={t}><Reveal delay={i * 90}><div className="card p-5 h-full" style={{ color: "#334155" }}><h3 className="ink mb-1">{i + 1}. {t}</h3><p className="text-sm">{d}</p></div></Reveal></li>))}</ol>
  </div></section>
);

const SOS = [["SOS or device alert", "The alert opens a case."], ["Verification call", "The care team confirms what happened."], ["Real or false", "The case is classified with a reason."], ["Ambulance", "An ambulance partner is dispatched and tracked."], ["Hospital", "Acceptance, or the drop-off point, is recorded."], ["Closure", "Family is updated and notes are filed."]];
const CLASSES: [string, string, string][] = [["Real", "Medical or safety help is needed.", "#CF1322"], ["False", "Accidental press, device fault or test, confirmed on call.", "#15803D"], ["Unverified", "Nobody reachable, so it is treated as real.", "#9A5304"]];

const Emergencies = () => (
  <section id="emergencies" className={`${wrap} py-20`}><H2>How we handle emergencies</H2>
    <ol className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">{SOS.map(([t, d], i) => (
      <li key={t}><Reveal delay={(i % 3) * 120}><div className="bar h-1 rounded mb-3" style={{ background: "#CF1322" }} /><h3 className="mb-1">{i + 1}. {t}</h3><p className="text-sm">{d}</p></Reveal></li>))}</ol>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{CLASSES.map(([t, d, c]) => <article key={t} className="card p-5" style={{ borderTop: `4px solid ${c}` }}><h3 style={{ color: c }}>{t}</h3><p className="text-sm">{d}</p></article>)}</div>
  </section>
);

const EcosystemBento = () => (
  <section id="modules" className={`${wrap} py-20`}><H2>What you can ask</H2>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">{BENTO.map(({ icon: Icon, title, text, rows, wide }, i) => (
      <Reveal key={title} delay={(i % 3) * 100} className={wide ? "md:col-span-2" : ""}><article className="card p-6 h-full">
        <Icon color="#7D2954" /><h3 className="text-lg mt-3 mb-2">{title}</h3><p className="mb-4 leading-relaxed">{text}</p><Rows rows={rows} />
      </article></Reveal>))}</div>
  </section>
);

type Scene = [string, Row[]];
const FILMS: { key: string; title: string; scenes: Scene[] }[] = [
  { key: "customer", title: "Customer 360°", scenes: [["Ask for a customer", [["Question", "Everything about CUS-0001"]]], ["Profile and subscription appear", [["Customer since", "2022"], ["Renewals", "4"], ["Dependents", "2"]]], ["Money in and out", [["Revenue", "₹2,32,500"], ["Expense", "₹1,20,000"], ["Margin", "48%", "ok"]]]] },
  { key: "emergency", title: "Emergency response", scenes: [["An SOS opens a case", [["Case", "EMG-0072", "bad"], ["Trigger", "SOS button"]]], ["Onboarding details are at hand", [["Blood group", "B+"], ["Preferred hospital", "On file", "ok"], ["First contact", "Son"]]], ["Ambulance is tracked to hand-over", [["Partner", "Ambulance partner"], ["Hand-over", "Drop-off point"], ["Closure note", "Pending", "warn"]]]] },
  { key: "partner", title: "Partner payments", scenes: [["Jobs are logged", [["Doctor consults", "42"]]], ["Invoice is matched to jobs", [["Invoiced", "₹21,000"], ["Matched", "42 of 42", "ok"]]], ["Finance approves payment", [["Status", "Approved", "ok"], ["Due", "7 Jan 2027"]]]] },
  { key: "finance", title: "Finance and wallet", scenes: [["Today’s wallet", [["Incoming", "₹65,500", "ok"], ["Outgoing", "₹25,500", "bad"]]], ["Month to date", [["Revenue", "₹25,75,000"], ["Expense", "₹18,15,000"]]], ["Exceptions to clear", [["Open items", "11", "warn"]]]] },
];
const SCENE_MS = 4000;

function VideoDemos() {
  const [film, setFilm] = useState(0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(() => !reduced());
  const f = FILMS[film], total = f.scenes.length * SCENE_MS, scene = Math.floor(time / SCENE_MS), src = MEDIA[f.key];
  useEffect(() => {
    if (!playing || src) return;
    const id = setInterval(() => setTime((t) => (t + 100) % total), 100);
    return () => clearInterval(id);
  }, [playing, total, src]);
  return (
    <section id="demos" style={{ background: "#2a0b1b" }}><div className={`${wrap} py-20`}>
      <h2 className="text-3xl md:text-4xl mb-8" style={{ color: "#F6E2B3" }}>Watch it work</h2>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-3 min-w-0 card glow overflow-hidden">
          {src ? <video key={src} src={src} controls muted loop playsInline autoPlay={!reduced()} aria-label={f.title} className="w-full" /> : (
            <div className={playing ? "" : "paused"}>
              <div className="plum text-white p-6 flex flex-col justify-center" style={{ minHeight: 340 }}>
                <div key={`${film}-${scene}`} className="row">
                  <p className="text-2xl font-extrabold mb-4">{f.scenes[scene][0]}</p>
                  <div className="card p-4 max-w-md" style={{ color: "#334155" }}><Rows rows={f.scenes[scene][1]} /></div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3">
                <button onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause" : "Play"} className="btn rounded-full p-3">{playing ? <Pause size={18} /> : <Play size={18} />}</button>
                <div className="flex-1 flex gap-1">{f.scenes.map(([c], i) => (
                  <button key={c} onClick={() => setTime(i * SCENE_MS)} aria-label={`Scene ${i + 1}: ${c}`} className="flex-1 py-3"><span className="block h-1 rounded bg-slate-200 overflow-hidden"><span className="block h-1 plum" style={{ width: `${i < scene ? 100 : i > scene ? 0 : ((time % SCENE_MS) / SCENE_MS) * 100}%` }} /></span></button>))}</div>
                <span className="text-xs">0:{String(Math.floor(time / 1000)).padStart(2, "0")} / 0:{total / 1000}</span>
              </div>
            </div>)}
        </div>
        <div className="space-y-3">{FILMS.map((x, i) => <button key={x.key} onClick={() => { setFilm(i); setTime(0); }} aria-pressed={i === film} className={`w-full text-left rounded-2xl p-4 font-bold ${i === film ? "gold" : "text-white"}`} style={{ border: "1px solid #E2B986" }}>{x.title}<span className="block text-xs font-normal">{x.scenes.length} scenes · {x.scenes.length * SCENE_MS / 1000} sec</span></button>)}</div>
      </div>
    </div></section>
  );
}

const PROFILE: { h: string; d: string; rows: Row[] }[] = [
  { h: "Basic details", d: "Who we care for.", rows: [["Name", "Beneficiary A"], ["Age and gender", "74, F"], ["City and address", "Bengaluru"], ["Language", "Kannada"], ["Sponsor", "Customer A"]] },
  { h: "Emergency details", d: "What responders need first.", rows: [["Blood group", "B+", "bad"], ["Conditions", "Diabetes, BP"], ["Allergies", "Penicillin", "bad"], ["Preferred hospital", "On file"], ["Contacts in order", "Son, neighbour"]] },
  { h: "Additional details", d: "What makes a visit go smoothly.", rows: [["Current medicines", "On file"], ["Mobility", "Walks with support"], ["Insurance", "Policy on file"], ["Home access", "Key with neighbour"], ["Last reviewed", "4 Nov 2026", "warn"]] },
];

const Onboarding = () => (
  <section id="onboarding" className={`${wrap} py-20`}><H2>Onboarding details that matter in an emergency</H2>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">{PROFILE.map((p, i) => <Reveal key={p.h} delay={i * 150}><article className="card p-6 h-full"><h3 className="text-lg">{p.h}</h3><p className="text-sm mb-3">{p.d}</p><Rows rows={p.rows} /></article></Reveal>)}</div>
  </section>
);

type Partner = { type: string; service: string; since: string; valid: string; pending: string; paid: string; revenue: string; status: string; jobs: number; onTime: number; rates: Row[] };
const PARTNER_LIST: Partner[] = [
  { type: "Doctor consult partner", service: "Appointments, summaries and prescriptions.", since: "5 Jun 2024", valid: "4 Jun 2027", pending: "₹21,000", paid: "₹4,12,000", revenue: "₹74,200", status: "Approved", jobs: 42, onTime: 95, rates: [["General consult", "₹500"], ["Specialist consult", "₹900"]] },
  { type: "Ambulance partner", service: "Dispatch, tracking and hospital hand-over.", since: "12 Mar 2024", valid: "11 Mar 2027", pending: "₹21,500", paid: "₹3,86,000", revenue: "₹62,400", status: "Invoice received", jobs: 6, onTime: 83, rates: [["Basic life support", "₹3,500"], ["Advanced life support", "₹6,000"]] },
  { type: "Lab partner", service: "Home sample collection and reports.", since: "20 Jan 2025", valid: "19 Jan 2027", pending: "₹16,200", paid: "₹2,08,000", revenue: "₹41,500", status: "Matching", jobs: 18, onTime: 89, rates: [["Home collection", "₹150"], ["Basic health panel", "₹900"]] },
  { type: "Pharmacy partner", service: "Medicine orders and doorstep delivery.", since: "8 Aug 2025", valid: "7 Aug 2027", pending: "₹38,400", paid: "₹5,64,000", revenue: "₹58,900", status: "Approved", jobs: 31, onTime: 94, rates: [["Delivery", "₹60"], ["Medicines", "At listed price"]] },
];
const CYCLE = ["Job logged", "Invoice received", "Matching", "Approved", "Paid"];

function Partners() {
  const [n, setN] = useState(1);
  const p = PARTNER_LIST[n];
  return (
    <section id="partners" style={{ background: "#F5EFF3" }}><div className={`${wrap} py-20`}><H2>Everything about a partner</H2>
      <div className="flex flex-wrap gap-2 mb-5">{PARTNER_LIST.map((x, i) => <button key={x.type} onClick={() => setN(i)} aria-pressed={i === n} className={`rounded-full px-4 py-3 text-sm font-bold ${i === n ? "btn" : "card"}`}>{x.type}</button>)}</div>
      <div key={n} className="row">
        <p className="mb-4">{p.service}</p>
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">{([["Registered", p.since], ["Pending payment", p.pending, "#9A5304"], ["Total paid", p.paid], ["Revenue from partnership", p.revenue, "#15803D"]] as string[][]).map(([k, v, c]) => <div key={k} className="card p-4"><dt className="text-xs">{k}</dt><dd className="text-xl font-extrabold" style={{ color: c || "#0F172A" }}>{v}</dd></div>)}</dl>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="card p-5"><h3 className="mb-2">Contract</h3><Rows rows={[["Status", "Valid", "ok"], ["Valid till", p.valid], ["Jobs in December", String(p.jobs)], ["On time", `${p.onTime}%`, p.onTime < 90 ? "warn" : "ok"]]} /></article>
          <article className="card p-5"><h3 className="mb-2">Rate card</h3><Rows rows={p.rates} /></article>
          <article className="card p-5"><h3 className="mb-2">This month’s payment</h3><p className="text-xs mb-2">Due 7 Jan 2027</p>
            <ol className="space-y-1">{CYCLE.map((c, i) => { const done = i <= CYCLE.indexOf(p.status); return <li key={c} className={`row rounded-lg px-3 py-1 text-sm font-bold ${done ? "btn" : "bg-slate-100"}`} style={{ animationDelay: `${i * 0.12}s` }}>{done ? "✓ " : ""}{c}</li>; })}</ol></article>
        </div>
      </div>
      <p className="text-xs mt-3">Sample figures for illustration.</p>
    </div></section>
  );
}

const HowItWorks = () => (
  <section id="how-it-works" className={`${wrap} py-20`}><H2>How it works</H2>
    <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">{STEPS.map(([t, d], i) => (
      <li key={t}><Reveal delay={i * 200}><div className="bar h-1 rounded mb-4" style={{ background: "#C98E58" }} /><h3 className="text-lg mb-2">{i + 1}. {t}</h3><p>{d}</p></Reveal></li>))}</ol>
  </section>
);

const RoleCards = () => (
  <section id="roles" className={`${wrap} pb-20`}><H2>Built for every team</H2>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">{ROLES.map(([t, d], i) => <Reveal key={t} delay={i * 80}><article className="card p-5 h-full"><h3 className="mb-2">{t}</h3><p className="text-sm leading-relaxed">{d}</p></article></Reveal>)}</div>
  </section>
);

const SecurityBand = () => (
  <section id="security" style={{ background: "#F5EFF3" }}><div className={`${wrap} py-20`}><H2>Governance, trust and security</H2>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">{TRUST.map(({ icon: Icon, t, d }) => <article key={t} className="card p-6"><Icon color="#7D2954" /><h3 className="mt-3 mb-2">{t}</h3><p>{d}</p></article>)}</div>
  </div></section>
);

const Footer = () => (
  <footer>
    <div className="plum text-center px-5 py-16"><Reveal><h2 className="text-3xl mb-6">Ready to see the full picture in seconds?</h2>
      <div className="flex flex-wrap justify-center gap-3"><a href={LAUNCH_URL} className="gold rounded-xl px-6 py-3 font-bold">Launch Anvayaa One</a><a href={GUIDE_URL} className="rounded-xl px-6 py-3 font-bold text-white border border-white">View Quick Guide</a></div></Reveal></div>
    <div className="text-white" style={{ background: "#2a0b1b", borderTop: "3px solid #E2B986" }}>
      <div className={`${wrap} py-12 grid grid-cols-2 md:grid-cols-3 gap-8 text-sm`}>
        <div className="col-span-2 md:col-span-1"><div className="flex items-center gap-3 mb-3"><Mark size={48} /><strong className="text-lg">Anvayaa One</strong></div><p>360° Care, Billing &amp; Operations Intelligence.</p></div>
        {[["Explore", NAV.slice(0, 5)], ["Learn", NAV.slice(5)]].map(([h, list]) => <nav key={h as string} aria-label={h as string}><p className="font-bold mb-3" style={{ color: "#F6E2B3" }}>{h as string}</p>{(list as string[][]).map(([l, a]) => <a key={a} href={`#${a}`} className="block py-1">{l}</a>)}</nav>)}
      </div>
      <div className={`${wrap} py-5 flex flex-wrap justify-between gap-3 text-xs`} style={{ borderTop: "1px solid #5a2a43" }}><span>© 2026 Anvayaa Elder Care Pvt. Ltd. · Internal Operations Platform</span><span>Internal use only. Handle health and financial data with care.</span><a href="#top">Back to top</a></div>
    </div>
  </footer>
);

export default function AnvayaaOne() {
  useEffect(() => {
    const icon = document.createElement("link"); icon.rel = "icon"; icon.href = LOGO;
    const font = document.createElement("link"); font.rel = "stylesheet"; font.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap";
    document.head.append(icon, font);
    return () => { icon.remove(); font.remove(); };
  }, []);
  return (
    <div className="ao min-h-screen">
      <style>{CSS}</style>
      <header className="sticky top-0 z-20 border-b border-slate-200" style={{ background: "rgba(255,255,255,.86)", backdropFilter: "blur(14px)" }}>
        <div className={`${wrap} py-3 flex flex-wrap items-center justify-between gap-3`}>
          <a href="#top" className="flex items-center gap-2 font-extrabold text-slate-900"><Mark />Anvayaa One</a>
          <nav aria-label="Main" className="nav order-3 w-full flex gap-5 text-sm font-semibold">{NAV.map(([l, h]) => <a key={h} href={`#${h}`}>{l}</a>)}</nav>
          <span className="progress" aria-hidden="true" />
          <div className="flex items-center gap-3"><span className="hidden sm:inline text-xs font-bold" style={{ color: TONE.ok }}>● Internal · Live</span><a href={LAUNCH_URL} className="btn rounded-xl px-4 py-3 text-sm font-bold">Launch Anvayaa One</a></div>
        </div>
      </header>
      <main><HeroSection /><Ecosystem /><Onboarding /><EcosystemBento /><Emergencies /><Partners /><VideoDemos /><HowItWorks /><RoleCards /><SecurityBand /></main>
      <Footer />
    </div>
  );
}
