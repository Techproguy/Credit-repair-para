import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Home, Map, ShieldCheck, TrendingUp, ArrowUpRight, ArrowRight, Check,
  AlertTriangle, Lock, ChevronRight, ChevronLeft, ChevronDown, FileText,
  CreditCard, Sparkles, CircleDot, Clock, Flag, Plus, X, Upload, Building2,
  Info, Mail, Phone, Database,
} from "lucide-react";

/* ───────────────────────── Brand placeholders ─────────────────────
   De-identified showcase. [PRODUCT] is a neutral placeholder — change
   this one line to rebrand the whole app. BUILDER credits Technoestro
   Solutions as the shop that built the demo.                          */
const PRODUCT = "Ascend"; // [PRODUCT] — one-line swap to rebrand everywhere
const BUILDER = "Technoestro Solutions";

/* ───────────────────────── Design tokens ─────────────────────────
   A generic fintech-grade identity, not a borrowed one.
   Cool clinical light canvas + deep ink navy + a single jade accent
   that means one thing only: upward movement. Data is set in mono to
   read like an instrument, the wordmark + hero figures in a high-
   contrast serif to carry private-bank gravitas.                     */
const T = {
  canvas: "#EFF2F5",
  surface: "#FFFFFF",
  surfaceAlt: "#F6F8FA",
  ink: "#0E1A2B",
  inkSoft: "#5A6678",
  inkFaint: "#8B97A6",
  line: "#E1E7ED",
  jade: "#137A57",
  jadeBright: "#1CA577",
  jadeWash: "#E7F4EE",
  amber: "#B27A23",
  amberWash: "#FBF1DE",
  brick: "#A23B2C",
  brickWash: "#F7E8E4",
  navy: "#0E1A2B",
  // Premium elevation — soft, two-stage shadows tuned to the ink hue.
  shadow: "0 1px 2px rgba(14,26,43,.04), 0 10px 28px -16px rgba(14,26,43,.16)",
  shadowLg: "0 2px 6px rgba(14,26,43,.06), 0 28px 60px -28px rgba(14,26,43,.30)",
};
const serif = "'Fraunces', Georgia, serif";
const sans = "'Inter', system-ui, sans-serif";
const mono = "'IBM Plex Mono', monospace";

const DISCLAIMER =
  "Point values illustrate how the rules engine prioritizes actions — they are not a forecast or guarantee.";

/* ───────────────────────── Mock Credit Profile ─────────────────────
   One coherent persona so the demo tells a story end to end.          */
const PROFILE = {
  name: "Jordan Avery",
  goal: "Mortgage readiness",
  target: 680,
  baseScore: 612,
  planCeiling: 690,
  band: "Fair",
  utilization: 68,
  avgAge: "6.2 yrs",
  oldest: "13 yrs",
  inquiries: 3,
  mix: "Revolving + Installment",
  tier: "Core",
};

const FACTORS = [
  { label: "Revolving utilization", value: "68%", weight: "High impact", tone: "brick", note: "Balances above 30% are penalized sharply." },
  { label: "Active collection", value: "1 account", weight: "Medium impact", tone: "amber", note: "Medical, $487, reported 2023." },
  { label: "Recent inquiries", value: "3 / 12mo", weight: "Low impact", tone: "amber", note: "New credit applications signal risk." },
  { label: "Credit age", value: "6.2 yrs", weight: "Protective", tone: "jade", note: "Oldest line is 13 yrs — keep it open." },
];

const TRADELINES = [
  { name: "Visa Signature", bal: 4820, limit: 6000, util: 80, status: "Current", opened: "2019" },
  { name: "Apex Store Card", bal: 1150, limit: 1500, util: 77, status: "Current", opened: "2021" },
  { name: "Heritage Mastercard", bal: 210, limit: 5000, util: 4, status: "Current", opened: "2011", aged: true },
  { name: "Summit Auto Loan", bal: 14200, limit: null, util: null, status: "Current", opened: "2022", installment: true },
];

/* Tasks carry estimated point impact. Completing them climbs the
   realized score toward the plan ceiling (612 → 690). Each task also
   carries `why`: the deterministic rules-engine rationale in plain
   terms — the engine decides, the narration only explains it.         */
const INIT_TASKS = [
  {
    id: "t1", priority: 1, title: "Pay Visa Signature down to $1,800",
    detail: "Brings this line from 80% to 30% utilization.", impact: "High", points: 30, done: false,
    why: "This line reports 80% utilization. The rules engine ranks single-line utilization above 30% as the highest-impact lever it found in your profile, so it sits at priority 1.",
  },
  {
    id: "t2", priority: 1, title: "Pay Apex Store Card down to $450",
    detail: "Drops the card under 30% and lifts aggregate utilization.", impact: "High", points: 14, done: false,
    why: "Apex reports 77% utilization. Bringing any line under 30% fixes the line and lowers your aggregate utilization, so the engine pairs it with the Visa paydown in the same step.",
  },
  {
    id: "t3", priority: 2, title: "Request validation on Meridian collection",
    detail: "Verify the $487 medical collection before anything else.", impact: "Medium", points: 18, done: false,
    why: "An active collection is on file. The engine sequences validation before any payment so you never pay down a balance that may not survive verification.",
  },
  {
    id: "t4", priority: 3, title: "Let new balances report, then hold",
    detail: "Allow one reporting cycle with no new applications.", impact: "Medium", points: 10, done: false,
    why: "After the paydowns, no high-utilization lines remain. The engine inserts a reporting hold so the bureaus can re-read your lower balances before anything new is added.",
  },
  {
    id: "t5", priority: 3, title: "Confirm autopay on every revolving line",
    detail: "Protects the payment-history factor going forward.", impact: "Low", points: 6, done: false,
    why: "Payment history is your most heavily weighted factor. Once utilization is handled, the engine adds an autopay check to protect that factor from a single missed date.",
  },
];

const WARNINGS = [
  { title: "Keep the Heritage Mastercard open", body: "It's your oldest line at 13 years. Closing it would shorten your credit age and cost you points." },
  { title: "No new accounts before your mortgage", body: "Each application adds an inquiry and lowers average age — both work against approval right now." },
];

const ROADMAP = [
  { window: "Week 1–2", items: ["Pay Visa Signature to ~$1,800", "Pay Apex Store Card to ~$450"], tone: "jade" },
  { window: "Week 3", items: ["Gather records for the Meridian collection", "File debt-validation request"], tone: "jade" },
  { window: "Week 4–6", items: ["Hold — let balances report", "No new credit applications"], tone: "amber" },
  { window: "Week 8–12", items: ["Re-pull profile and reassess", "Maintain utilization under 10%"], tone: "ink" },
];

const MILESTONES = [
  { id: "m1", label: "Utilization under 50%", at: 30 },
  { id: "m2", label: "First dispute filed", at: 48 },
  { id: "m3", label: "Utilization under 30%", at: 44 },
  { id: "m4", label: "Reached mortgage-ready band", at: 78 },
];

/* ───────────────────────── Small hooks/utils ──────────────────────── */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);
  return reduced;
}

function useAnimatedNumber(target, ms = 700) {
  const reduced = usePrefersReducedMotion();
  const [val, setVal] = useState(target);
  const ref = useRef(target);
  useEffect(() => {
    if (reduced) {
      setVal(target);
      ref.current = target;
      return;
    }
    const start = ref.current;
    const t0 = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.round(start + (target - start) * eased);
      setVal(next);
      if (p < 1) raf = requestAnimationFrame(tick);
      else ref.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, reduced]);
  return val;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const formatDemoDate = (d) => `${MONTHS[d.getMonth()]} ${d.getDate()} ${d.getFullYear()}`;

const toneColor = (tone) =>
  ({ jade: T.jade, amber: T.amber, brick: T.brick, ink: T.ink }[tone] || T.ink);
const toneWash = (tone) =>
  ({ jade: T.jadeWash, amber: T.amberWash, brick: T.brickWash, ink: T.surfaceAlt }[tone] || T.surfaceAlt);

/* ───────────────────────── Score ring ─────────────────────────────── */
function ScoreRing({ score, ceiling }) {
  const r = 92, C = 2 * Math.PI * r;
  const frac = (n) => Math.max(0, Math.min(1, (n - 300) / 550));
  const animScore = useAnimatedNumber(score);
  const cur = frac(score), ghost = frac(ceiling);
  return (
    <div className="relative" style={{ width: 220, height: 220 }}>
      <svg width="220" height="220" style={{ transform: "rotate(-90deg)" }} aria-hidden="true">
        <defs>
          <linearGradient id="pcpRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={T.jade} />
            <stop offset="100%" stopColor={T.jadeBright} />
          </linearGradient>
        </defs>
        <circle cx="110" cy="110" r={r} fill="none" stroke={T.line} strokeWidth="14" />
        <circle cx="110" cy="110" r={r} fill="none" stroke={T.jadeWash} strokeWidth="14"
          strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - ghost)} />
        <circle cx="110" cy="110" r={r} fill="none" stroke="url(#pcpRing)" strokeWidth="14"
          strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - cur)}
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(.22,1,.36,1)" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span style={{ fontFamily: mono, color: T.inkFaint, fontSize: 11, letterSpacing: 1 }}>SCORE</span>
        <span style={{ fontFamily: serif, color: T.ink, fontSize: 56, lineHeight: 1, fontWeight: 600 }}>{animScore}</span>
        <span style={{ fontFamily: sans, color: T.inkSoft, fontSize: 13, marginTop: 2 }}>{PROFILE.band} · 300–850</span>
        {ceiling > score && (
          <span className="flex items-center gap-1 mt-2 px-2 py-1 rounded-full"
            style={{ background: T.jadeWash, color: T.jade, fontFamily: mono, fontSize: 11 }}>
            <ArrowUpRight size={12} /> +{ceiling - score} projected
          </span>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── Reusable bits ──────────────────────────── */
const Eyebrow = ({ children }) => (
  <div style={{ fontFamily: mono, fontSize: 11, letterSpacing: 1.5, color: T.inkFaint, textTransform: "uppercase" }}>
    {children}
  </div>
);
const Card = ({ children, style, className = "", elevated = true }) => (
  <div className={`pcp-card ${className}`}
    style={{ background: T.surface, border: `1px solid ${T.line}`, borderRadius: 18, boxShadow: elevated ? T.shadow : "none", ...style }}>
    {children}
  </div>
);
const Pill = ({ tone, children }) => (
  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full"
    style={{ background: toneWash(tone), color: toneColor(tone), fontFamily: mono, fontSize: 11, fontWeight: 500 }}>
    {children}
  </span>
);

/* Persistent point-values disclaimer — fixed, never scrolls away. */
const DisclaimerBar = () => (
  <div className="pcp-disclaimer" role="note">
    <div className="flex items-center justify-center gap-2 px-4"
      style={{ maxWidth: 1180, margin: "0 auto", minHeight: 36 }}>
      <Info size={12} color={T.inkFaint} style={{ flexShrink: 0 }} aria-hidden="true" />
      <span style={{ fontFamily: mono, fontSize: 11, color: T.inkSoft, lineHeight: 1.4, textAlign: "center" }}>
        {DISCLAIMER}
      </span>
    </div>
  </div>
);

/* Persistent "this is not a live account" badge. */
const DemoBadge = ({ date }) => (
  <div className="pcp-badge" aria-label={`Demo data, illustrative only, ${date}`}>
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full"
      style={{ background: "rgba(255,255,255,.86)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", border: `1px solid ${T.line}`, boxShadow: T.shadow }}>
      <span style={{ width: 7, height: 7, borderRadius: 99, background: T.amber, flexShrink: 0 }} />
      <span style={{ fontFamily: mono, fontSize: 10.5, color: T.inkSoft, letterSpacing: 0.2, whiteSpace: "nowrap" }}>
        Demo data · illustrative only · {date}
      </span>
    </span>
  </div>
);

/* Data-source-agnostic signal — provider is a swappable input. */
const ProviderSignal = ({ style }) => (
  <div className="flex items-start gap-1.5" style={style}>
    <Database size={12} color={T.inkFaint} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
    <span style={{ fontFamily: mono, fontSize: 10.5, color: T.inkFaint, letterSpacing: 0.2, lineHeight: 1.45, maxWidth: 184 }}>
      Connected via Array · provider swappable
    </span>
  </div>
);

/* Discreet builder-ownership credit — this is a Technoestro showcase. */
const BuilderCredit = ({ style }) => (
  <span style={{ fontFamily: mono, fontSize: 10, color: T.inkFaint, letterSpacing: 0.2, ...style }}>
    Built by {BUILDER}
  </span>
);

/* ───────────────────────── Onboarding / import ─────────────────────── */
function Connect({ onDone }) {
  const [state, setState] = useState("idle"); // idle | loading
  const providers = ["Array", "MeasureOne", "CRS Credit", "Plaid"];
  useEffect(() => {
    if (state === "loading") {
      const id = setTimeout(onDone, 1900);
      return () => clearTimeout(id);
    }
  }, [state, onDone]);
  return (
    <div className="min-h-screen flex items-center justify-center px-5" style={{ background: T.navy }}>
      <div className="w-full" style={{ maxWidth: 440 }}>
        <div className="flex items-center gap-2 mb-10 justify-center">
          <div className="flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: 8, background: T.jade }}>
            <TrendingUp size={17} color="#fff" />
          </div>
          <span style={{ fontFamily: serif, fontSize: 21, color: "#fff", fontWeight: 600 }}>{PRODUCT}</span>
        </div>
        <Card style={{ padding: 28, background: T.surface, boxShadow: T.shadowLg }}>
          <Eyebrow>Step 1 of 1 · Mortgage readiness</Eyebrow>
          <h1 style={{ fontFamily: serif, fontSize: 26, color: T.ink, marginTop: 10, lineHeight: 1.2, fontWeight: 600 }}>
            Connect your credit data
          </h1>
          <p style={{ fontFamily: sans, fontSize: 14, color: T.inkSoft, marginTop: 8, lineHeight: 1.6 }}>
            We read structured data through a secure provider. We never log into your accounts or pull reports on your behalf.
          </p>

          {state === "idle" ? (
            <>
              <div className="grid grid-cols-2 gap-2 mt-5">
                {providers.map((p) => (
                  <div key={p} className="flex items-center gap-2 px-3 py-3 rounded-xl"
                    style={{ border: `1px solid ${T.line}`, background: T.surfaceAlt }}>
                    <div style={{ width: 22, height: 22, borderRadius: 6, background: T.navy }} className="flex items-center justify-center">
                      <Building2 size={12} color="#fff" />
                    </div>
                    <span style={{ fontFamily: sans, fontSize: 13, color: T.ink }}>{p}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => setState("loading")}
                className="pcp-btn w-full mt-5 flex items-center justify-center gap-2 py-3 rounded-xl"
                style={{ background: T.jade, color: "#fff", fontFamily: sans, fontSize: 15, fontWeight: 600, cursor: "pointer", border: "none" }}>
                <Lock size={15} /> Connect securely
              </button>
              <p style={{ fontFamily: sans, fontSize: 12, color: T.inkFaint, marginTop: 12, lineHeight: 1.5 }}>
                Provider is a swappable input — {PRODUCT} isn't locked to any single vendor.
              </p>
            </>
          ) : (
            <div className="mt-7">
              {["Establishing secure connection", "Importing tradelines & inquiries", "Normalizing your Credit Profile", `Running the ${PRODUCT} rules engine`].map((s, i) => (
                <div key={s} className="flex items-center gap-3 py-2 pcp-fade" style={{ ["--d"]: `${i * 0.4}s` }}>
                  <div className="flex items-center justify-center" style={{ width: 20, height: 20, borderRadius: 99, background: T.jadeWash }}>
                    <Check size={12} color={T.jade} />
                  </div>
                  <span style={{ fontFamily: sans, fontSize: 13.5, color: T.inkSoft }}>{s}</span>
                </div>
              ))}
              <div className="mt-4 h-1 rounded-full overflow-hidden" style={{ background: T.line }}>
                <div className="pcp-grow" style={{ height: "100%", background: T.jade }} />
              </div>
            </div>
          )}
        </Card>
        <p style={{ fontFamily: sans, fontSize: 11.5, color: "#7C8AA0", textAlign: "center", marginTop: 16, lineHeight: 1.6 }}>
          Educational platform. No outcomes are guaranteed and results vary.
        </p>
        <p style={{ fontFamily: mono, fontSize: 10.5, color: "#6B7A90", textAlign: "center", marginTop: 8, letterSpacing: 0.3 }}>
          Demo · illustrative data · built by {BUILDER}
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── Dashboard ──────────────────────────────── */
function Dashboard({ realized, ceiling, tasks, toggle, go }) {
  const next = tasks.find((t) => !t.done);
  const doneCount = tasks.filter((t) => t.done).length;
  return (
    <div className="space-y-5">
      <div>
        <Eyebrow>Good morning, Jordan</Eyebrow>
        <h1 style={{ fontFamily: serif, fontSize: 28, color: T.ink, marginTop: 4, fontWeight: 600 }}>
          You're on a clear path to {PROFILE.target}.
        </h1>
      </div>

      {/* Hero: score + next action */}
      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,1fr)" }}>
        <div className="pcp-hero grid gap-4">
          <Card style={{ padding: 22, background: `radial-gradient(120% 120% at 50% 0%, ${T.surface} 60%, ${T.jadeWash} 220%)` }}
            className="flex flex-col items-center justify-center">
            <ScoreRing score={realized} ceiling={ceiling} />
            <p style={{ fontFamily: mono, fontSize: 10, color: T.inkFaint, marginTop: 10, textAlign: "center", lineHeight: 1.5, maxWidth: 200 }}>
              Projected ceiling reflects rules-engine priorities — not a forecast or guarantee.
            </p>
          </Card>
          <Card style={{ padding: 22, background: T.navy, border: "none", boxShadow: T.shadowLg }} className="flex flex-col justify-between">
            <div>
              <Eyebrow><span style={{ color: "#86E3BF" }}>Your next best action</span></Eyebrow>
              {next ? (
                <h2 style={{ fontFamily: serif, fontSize: 22, color: "#fff", marginTop: 10, lineHeight: 1.25, fontWeight: 600 }}>
                  {next.title}
                </h2>
              ) : (
                <h2 style={{ fontFamily: serif, fontSize: 22, color: "#fff", marginTop: 10, fontWeight: 600 }}>
                  Plan complete — you've reached mortgage-ready.
                </h2>
              )}
              {next && (
                <p style={{ fontFamily: sans, fontSize: 13.5, color: "#A9B6C6", marginTop: 8, lineHeight: 1.6 }}>
                  {next.detail}
                </p>
              )}
            </div>
            {next ? (
              <div className="flex items-center gap-3 mt-5 flex-wrap">
                <button onClick={() => toggle(next.id)}
                  className="pcp-btn flex items-center gap-2 px-4 py-2.5 rounded-xl"
                  style={{ background: T.jade, color: "#fff", fontFamily: sans, fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer" }}>
                  <Check size={15} /> Mark done
                </button>
                <span style={{ fontFamily: mono, fontSize: 12, color: "#86E3BF" }}>
                  ~+{next.points} pts · {next.impact}
                </span>
              </div>
            ) : (
              <button onClick={() => go("progress")}
                className="pcp-btn flex items-center gap-2 px-4 py-2.5 rounded-xl mt-5 self-start"
                style={{ background: T.jade, color: "#fff", fontFamily: sans, fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer" }}>
                View your progress <ArrowRight size={15} />
              </button>
            )}
          </Card>
        </div>
      </div>

      {/* Factors hurting score */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <Eyebrow>What's holding your score back</Eyebrow>
          <button onClick={() => go("plan")} className="pcp-link flex items-center gap-1"
            style={{ fontFamily: sans, fontSize: 13, color: T.jade, fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>
            See full plan <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
          {FACTORS.map((f) => (
            <Card key={f.label} style={{ padding: 16 }}>
              <div className="flex items-start justify-between">
                <span style={{ fontFamily: sans, fontSize: 13.5, color: T.inkSoft }}>{f.label}</span>
                <Pill tone={f.tone}>{f.weight}</Pill>
              </div>
              <div style={{ fontFamily: serif, fontSize: 26, color: T.ink, marginTop: 6, fontWeight: 600 }}>{f.value}</div>
              <p style={{ fontFamily: sans, fontSize: 12, color: T.inkFaint, marginTop: 4, lineHeight: 1.5 }}>{f.note}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Snapshot row */}
      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px,1fr))" }}>
        {[
          { k: "Actions completed", v: `${doneCount} / ${tasks.length}` },
          { k: "Open disputes", v: "1 ready" },
          { k: "Credit age", v: PROFILE.avgAge },
          { k: "Account mix", v: "Healthy" },
        ].map((s) => (
          <Card key={s.k} style={{ padding: 14 }}>
            <div style={{ fontFamily: mono, fontSize: 11, color: T.inkFaint, letterSpacing: 0.5 }}>{s.k.toUpperCase()}</div>
            <div style={{ fontFamily: serif, fontSize: 20, color: T.ink, marginTop: 4, fontWeight: 600 }}>{s.v}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Plan (roadmap + ascent) ─────────────────── */
function Plan({ tasks, toggle }) {
  const [openWhy, setOpenWhy] = useState({});
  const byPriority = [1, 2, 3].map((p) => ({ p, items: tasks.filter((t) => t.priority === p) }));
  const labels = { 1: "Reduce revolving utilization", 2: "Resolve the active collection", 3: "Protect & maintain" };
  return (
    <div className="space-y-6">
      <div>
        <Eyebrow>Your improvement plan</Eyebrow>
        <h1 style={{ fontFamily: serif, fontSize: 28, color: T.ink, marginTop: 4, fontWeight: 600 }}>
          Three priorities, in order.
        </h1>
        <p style={{ fontFamily: sans, fontSize: 14, color: T.inkSoft, marginTop: 6, maxWidth: 560, lineHeight: 1.6 }}>
          The rules engine ranks these by impact on your goal. Work top to bottom — each step is sized to move the needle.
        </p>
      </div>

      {/* Contextual education */}
      <Card style={{ padding: 18, background: T.jadeWash, border: `1px solid ${T.jade}22` }} elevated={false}>
        <div className="flex gap-3">
          <Sparkles size={18} color={T.jade} style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ fontFamily: sans, fontSize: 14, color: "#0C5A40", lineHeight: 1.6 }}>
            Your revolving utilization is <b>68%</b>. Scoring models penalize balances above 30% sharply — the largest gains usually come from dropping under 10%. That's why it sits at the top of your plan.
          </p>
        </div>
      </Card>

      {/* Priorities + tasks */}
      <div className="space-y-4">
        {byPriority.map(({ p, items }) => (
          <Card key={p} style={{ padding: 20 }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: 9, background: T.navy, fontFamily: serif, color: "#fff", fontSize: 15, fontWeight: 600 }}>
                {p}
              </div>
              <div>
                <div style={{ fontFamily: sans, fontSize: 15, color: T.ink, fontWeight: 600 }}>{labels[p]}</div>
                <div style={{ fontFamily: mono, fontSize: 11, color: T.inkFaint }}>PRIORITY {p}</div>
              </div>
            </div>
            <div className="space-y-2">
              {items.map((t) => {
                const isOpen = !!openWhy[t.id];
                return (
                  <div key={t.id} className="rounded-xl overflow-hidden"
                    style={{ background: t.done ? T.jadeWash : T.surfaceAlt, border: `1px solid ${t.done ? T.jade + "33" : T.line}` }}>
                    <button onClick={() => toggle(t.id)}
                      className="pcp-row w-full flex items-center gap-3 px-3 py-3 text-left"
                      style={{ background: "transparent", border: "none", cursor: "pointer" }}>
                      <div className="flex items-center justify-center flex-shrink-0" style={{ width: 22, height: 22, borderRadius: 99, background: t.done ? T.jade : "#fff", border: `1.5px solid ${t.done ? T.jade : T.inkFaint}` }}>
                        {t.done && <Check size={13} color="#fff" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div style={{ fontFamily: sans, fontSize: 14, color: T.ink, fontWeight: 500, textDecoration: t.done ? "line-through" : "none", opacity: t.done ? 0.6 : 1 }}>{t.title}</div>
                        <div style={{ fontFamily: sans, fontSize: 12.5, color: T.inkFaint, marginTop: 1 }}>{t.detail}</div>
                      </div>
                      <Pill tone={t.impact === "High" ? "jade" : t.impact === "Medium" ? "amber" : "ink"}>+{t.points} pts</Pill>
                    </button>
                    <div className="px-3 pb-3">
                      <button onClick={() => setOpenWhy((w) => ({ ...w, [t.id]: !w[t.id] }))}
                        aria-expanded={isOpen}
                        className="pcp-link inline-flex items-center gap-1.5"
                        style={{ fontFamily: mono, fontSize: 11, color: T.inkSoft, background: "none", border: "none", cursor: "pointer", letterSpacing: 0.2, padding: "2px 0" }}>
                        <Info size={12} /> Why this?
                        <ChevronDown size={12} style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
                      </button>
                      {isOpen && (
                        <div className="pcp-fade mt-2 flex gap-2 px-3 py-2.5 rounded-lg"
                          style={{ background: T.surface, border: `1px solid ${T.line}` }}>
                          <Sparkles size={13} color={T.jade} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                          <div>
                            <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: T.inkFaint, textTransform: "uppercase" }}>Rules engine</div>
                            <p style={{ fontFamily: sans, fontSize: 12.5, color: T.inkSoft, marginTop: 2, lineHeight: 1.55 }}>{t.why}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>

      {/* Timeline */}
      <div>
        <Eyebrow>Sequenced over time</Eyebrow>
        <div className="mt-3 space-y-3">
          {ROADMAP.map((r, i) => (
            <div key={r.window} className="flex gap-4">
              <div className="flex flex-col items-center" style={{ width: 14 }}>
                <div style={{ width: 12, height: 12, borderRadius: 99, background: toneColor(r.tone), marginTop: 4 }} />
                {i < ROADMAP.length - 1 && <div style={{ width: 2, flex: 1, background: T.line, marginTop: 4 }} />}
              </div>
              <Card style={{ padding: 14, flex: 1, marginBottom: 4 }}>
                <div style={{ fontFamily: mono, fontSize: 11, color: toneColor(r.tone), letterSpacing: 1 }}>{r.window.toUpperCase()}</div>
                <ul className="mt-1.5 space-y-1">
                  {r.items.map((it) => (
                    <li key={it} style={{ fontFamily: sans, fontSize: 13.5, color: T.inkSoft, lineHeight: 1.5 }}>· {it}</li>
                  ))}
                </ul>
              </Card>
            </div>
          ))}
        </div>
      </div>

      {/* Behavioral warnings */}
      <div>
        <Eyebrow>Protect what's working</Eyebrow>
        <div className="grid gap-3 mt-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))" }}>
          {WARNINGS.map((w) => (
            <Card key={w.title} style={{ padding: 16, background: T.amberWash, border: `1px solid ${T.amber}22` }} elevated={false}>
              <div className="flex gap-2.5">
                <AlertTriangle size={17} color={T.amber} style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <div style={{ fontFamily: sans, fontSize: 14, color: "#7A5410", fontWeight: 600 }}>{w.title}</div>
                  <p style={{ fontFamily: sans, fontSize: 13, color: "#8A6520", marginTop: 3, lineHeight: 1.5 }}>{w.body}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Tradelines */}
      <div>
        <Eyebrow>Your accounts</Eyebrow>
        <Card style={{ padding: 6, marginTop: 12 }}>
          {TRADELINES.map((tl, i) => (
            <div key={tl.name} className="flex items-center gap-4 px-4 py-3"
              style={{ borderBottom: i < TRADELINES.length - 1 ? `1px solid ${T.line}` : "none" }}>
              <CreditCard size={18} color={T.inkFaint} />
              <div className="flex-1 min-w-0">
                <div style={{ fontFamily: sans, fontSize: 14, color: T.ink, fontWeight: 500 }}>
                  {tl.name} {tl.aged && <span style={{ fontFamily: mono, fontSize: 10, color: T.jade }}>· KEEP OPEN</span>}
                </div>
                <div style={{ fontFamily: mono, fontSize: 11.5, color: T.inkFaint }}>
                  ${tl.bal.toLocaleString()}{tl.limit ? ` / $${tl.limit.toLocaleString()}` : " · installment"} · opened {tl.opened}
                </div>
              </div>
              {tl.util != null && (
                <div className="text-right" style={{ width: 64 }}>
                  <div style={{ fontFamily: mono, fontSize: 13, color: tl.util > 30 ? T.brick : T.jade }}>{tl.util}%</div>
                  <div className="h-1 rounded-full mt-1 overflow-hidden" style={{ background: T.line }}>
                    <div style={{ width: `${tl.util}%`, height: "100%", background: tl.util > 30 ? T.brick : T.jade }} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

/* ───────────────────────── Advisor (tier-gated) ────────────────────── */
function AdvisorLock() {
  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <div className="flex items-start gap-4 p-5" style={{ position: "relative" }}>
        <div className="flex items-center justify-center flex-shrink-0" style={{ width: 42, height: 42, borderRadius: 12, background: T.surfaceAlt, border: `1px solid ${T.line}` }}>
          <Phone size={19} color={T.inkFaint} />
        </div>
        <div className="flex-1 min-w-0" style={{ opacity: 0.72 }}>
          <div className="flex items-center gap-2 flex-wrap">
            <span style={{ fontFamily: sans, fontSize: 15, color: T.ink, fontWeight: 600 }}>Talk to your advisor</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
              style={{ background: T.surfaceAlt, border: `1px solid ${T.line}`, fontFamily: mono, fontSize: 10, color: T.inkSoft, letterSpacing: 0.5 }}>
              <Lock size={10} /> PRO
            </span>
          </div>
          <p style={{ fontFamily: sans, fontSize: 13, color: T.inkSoft, marginTop: 4, lineHeight: 1.55 }}>
            One-to-one strategy and dispute escalation with a dedicated {PRODUCT} advisor unlock on Pro.
          </p>
        </div>
        <button disabled aria-disabled="true"
          className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl flex-shrink-0"
          style={{ background: T.surfaceAlt, color: T.inkFaint, fontFamily: sans, fontSize: 13, fontWeight: 600, border: `1px solid ${T.line}`, cursor: "not-allowed" }}>
          <Lock size={13} /> Locked
        </button>
      </div>
      <div className="flex items-center gap-2 px-5 py-2.5" style={{ background: T.surfaceAlt, borderTop: `1px solid ${T.line}` }}>
        <span style={{ fontFamily: mono, fontSize: 10.5, color: T.inkFaint, letterSpacing: 0.3 }}>
          YOUR PLAN · {PROFILE.tier.toUpperCase()}
        </span>
        <ChevronRight size={12} color={T.inkFaint} />
        <span style={{ fontFamily: mono, fontSize: 10.5, color: T.inkSoft, letterSpacing: 0.3 }}>
          ADVANTAGE
        </span>
        <ChevronRight size={12} color={T.inkFaint} />
        <span style={{ fontFamily: mono, fontSize: 10.5, color: T.jade, letterSpacing: 0.3 }}>
          PRO · ADVISOR
        </span>
      </div>
    </Card>
  );
}

/* ───────────────────────── Dispute Hub + Wizard ────────────────────── */
const DISPUTE = {
  creditor: "Meridian Recovery",
  amount: "$487",
  type: "Medical collection",
  reported: "Mar 2023",
  reasons: ["Request debt validation", "Account is not mine", "Balance is inaccurate", "Already paid in full"],
};

/* Auto-generated, compliant letter — the launch-safe path when a bureau
   integration isn't available. Rendered as a clearly-labeled preview.   */
function LetterPreview({ reason, bureaus }) {
  const sendList = Object.keys(bureaus).filter((b) => bureaus[b]);
  const firstBureau = sendList[0] || "the credit bureau";
  return (
    <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${T.line}` }}>
      <div className="flex items-center gap-2 px-4 py-2.5" style={{ background: T.surfaceAlt, borderBottom: `1px solid ${T.line}` }}>
        <Mail size={13} color={T.inkSoft} />
        <span style={{ fontFamily: mono, fontSize: 10.5, color: T.inkSoft, letterSpacing: 0.5 }}>LETTER PREVIEW</span>
        <span className="ml-auto" style={{ fontFamily: mono, fontSize: 10, color: T.inkFaint }}>USED IF NO BUREAU INTEGRATION</span>
      </div>
      <div className="px-4 py-4" style={{ background: T.surface, fontFamily: mono, fontSize: 11.5, color: T.inkSoft, lineHeight: 1.7 }}>
        <div style={{ color: T.inkFaint }}>{PROFILE.name}</div>
        <div style={{ color: T.inkFaint }}>[Your mailing address]</div>
        <div style={{ color: T.inkFaint, marginBottom: 10 }}>{firstBureau} — Consumer Dispute Department</div>
        <div style={{ color: T.ink }}>Re: Dispute of {DISPUTE.creditor} · {DISPUTE.amount} · {DISPUTE.type}</div>
        <p style={{ marginTop: 10, color: T.ink }}>
          To whom it may concern,
        </p>
        <p style={{ marginTop: 8 }}>
          I am writing to dispute the account referenced above. My reason for this
          dispute is: <span style={{ color: T.ink }}>{reason.toLowerCase()}</span>. Under the Fair Credit
          Reporting Act, I request that you verify this item and provide validation
          of the debt, including the amount and the original creditor.
        </p>
        <p style={{ marginTop: 8 }}>
          Please investigate this matter and update or remove the item if it cannot
          be verified. I have enclosed any supporting documents noted below.
        </p>
        <p style={{ marginTop: 10, color: T.ink }}>Sincerely,</p>
        <div style={{ color: T.ink }}>{PROFILE.name}</div>
      </div>
      <div className="flex items-start gap-2 px-4 py-3" style={{ background: T.surfaceAlt, borderTop: `1px solid ${T.line}` }}>
        <Info size={13} color={T.inkSoft} style={{ flexShrink: 0, marginTop: 1 }} />
        <p style={{ fontFamily: sans, fontSize: 11.5, color: T.inkSoft, lineHeight: 1.5 }}>
          Mailing instructions: print, sign, and send by certified mail with return
          receipt to the bureau address provided with your filing. Keep a copy for
          your records. This is a preview — wording finalizes at submission.
        </p>
      </div>
    </div>
  );
}

function Disputes() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [reason, setReason] = useState(DISPUTE.reasons[0]);
  const [bureaus, setBureaus] = useState({ Experian: true, Equifax: true, TransUnion: false });
  const [docs, setDocs] = useState([]);
  const steps = ["Select item", "Confirm reason", "Add documents", "Review", "Submit"];

  const reset = () => { setOpen(false); setStep(0); setDocs([]); };

  if (!open) {
    return (
      <div className="space-y-5">
        <div>
          <Eyebrow>Dispute hub</Eyebrow>
          <h1 style={{ fontFamily: serif, fontSize: 28, color: T.ink, marginTop: 4, fontWeight: 600 }}>One item worth disputing.</h1>
          <p style={{ fontFamily: sans, fontSize: 14, color: T.inkSoft, marginTop: 6, maxWidth: 540, lineHeight: 1.6 }}>
            We flag candidates and explain why. You stay in control of every submission — we never promise an item will be removed.
          </p>
        </div>
        <Card style={{ padding: 22 }}>
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex gap-3">
              <div className="flex items-center justify-center" style={{ width: 42, height: 42, borderRadius: 12, background: T.brickWash }}>
                <FileText size={20} color={T.brick} />
              </div>
              <div>
                <div style={{ fontFamily: sans, fontSize: 16, color: T.ink, fontWeight: 600 }}>{DISPUTE.creditor} · {DISPUTE.amount}</div>
                <div style={{ fontFamily: mono, fontSize: 12, color: T.inkFaint, marginTop: 2 }}>{DISPUTE.type.toUpperCase()} · REPORTED {DISPUTE.reported.toUpperCase()}</div>
              </div>
            </div>
            <Pill tone="amber">Dispute candidate</Pill>
          </div>
          <div className="grid gap-4 mt-5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))" }}>
            {[
              { h: "Why it may be disputable", b: "Medical collections under $500 are weighted lightly by newer models. Validation confirms the debt is accurate and owned." },
              { h: "What helps", b: "Any payment records or an insurance explanation of benefits strengthens your case." },
              { h: "Realistic timeline", b: "Bureaus generally respond within 30–45 days of a filed dispute." },
            ].map((x) => (
              <div key={x.h}>
                <div style={{ fontFamily: sans, fontSize: 13, color: T.ink, fontWeight: 600 }}>{x.h}</div>
                <p style={{ fontFamily: sans, fontSize: 12.5, color: T.inkSoft, marginTop: 3, lineHeight: 1.55 }}>{x.b}</p>
              </div>
            ))}
          </div>
          <button onClick={() => setOpen(true)}
            className="pcp-btn mt-6 flex items-center gap-2 px-5 py-3 rounded-xl"
            style={{ background: T.jade, color: "#fff", fontFamily: sans, fontSize: 15, fontWeight: 600, border: "none", cursor: "pointer" }}>
            Start guided dispute <ChevronRight size={16} />
          </button>
        </Card>
        <p style={{ fontFamily: sans, fontSize: 11.5, color: T.inkFaint, lineHeight: 1.6 }}>
          Submissions go through bureau integrations where available. Otherwise {PRODUCT} generates a compliant, ready-to-mail letter with instructions.
        </p>

        {/* Tier-gated advisory bridge */}
        <div className="pt-1">
          <Eyebrow>Need a second set of eyes?</Eyebrow>
          <div className="mt-3"><AdvisorLock /></div>
        </div>
      </div>
    );
  }

  // Wizard
  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <button onClick={reset} className="pcp-link flex items-center gap-1" style={{ fontFamily: sans, fontSize: 13, color: T.inkSoft, background: "none", border: "none", cursor: "pointer" }}>
          <X size={15} /> Cancel
        </button>
        <span style={{ fontFamily: mono, fontSize: 12, color: T.inkFaint }}>STEP {step + 1} / {steps.length}</span>
      </div>

      {/* progress */}
      <div className="flex gap-1.5 mb-7">
        {steps.map((s, i) => (
          <div key={s} className="flex-1 h-1 rounded-full" style={{ background: i <= step ? T.jade : T.line, transition: "background .3s" }} />
        ))}
      </div>

      <Card style={{ padding: 26, maxWidth: 560, margin: "0 auto" }}>
        <h2 style={{ fontFamily: serif, fontSize: 22, color: T.ink, fontWeight: 600 }}>{steps[step]}</h2>

        {step === 0 && (
          <div className="mt-5">
            <div className="flex items-center gap-3 px-4 py-4 rounded-xl" style={{ background: T.surfaceAlt, border: `1.5px solid ${T.jade}` }}>
              <CircleDot size={18} color={T.jade} />
              <div className="flex-1">
                <div style={{ fontFamily: sans, fontSize: 15, color: T.ink, fontWeight: 600 }}>{DISPUTE.creditor} · {DISPUTE.amount}</div>
                <div style={{ fontFamily: mono, fontSize: 11.5, color: T.inkFaint }}>{DISPUTE.type.toUpperCase()}</div>
              </div>
              <Check size={18} color={T.jade} />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="mt-5 space-y-2">
            {DISPUTE.reasons.map((r) => (
              <button key={r} onClick={() => setReason(r)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left"
                style={{ background: reason === r ? T.jadeWash : T.surfaceAlt, border: `1.5px solid ${reason === r ? T.jade : T.line}`, cursor: "pointer" }}>
                <div className="flex items-center justify-center" style={{ width: 18, height: 18, borderRadius: 99, border: `1.5px solid ${reason === r ? T.jade : T.inkFaint}`, background: reason === r ? T.jade : "transparent" }}>
                  {reason === r && <Check size={11} color="#fff" />}
                </div>
                <span style={{ fontFamily: sans, fontSize: 14, color: T.ink }}>{r}</span>
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="mt-5">
            <button onClick={() => setDocs((d) => [...d, `Document ${d.length + 1}.pdf`])}
              className="w-full flex flex-col items-center gap-2 py-8 rounded-xl"
              style={{ border: `1.5px dashed ${T.line}`, background: T.surfaceAlt, cursor: "pointer" }}>
              <Upload size={22} color={T.inkFaint} />
              <span style={{ fontFamily: sans, fontSize: 14, color: T.inkSoft }}>Upload supporting documents</span>
              <span style={{ fontFamily: sans, fontSize: 12, color: T.inkFaint }}>Optional · EOB, payment records, ID</span>
            </button>
            <div className="space-y-2 mt-3">
              {docs.map((d) => (
                <div key={d} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: T.jadeWash }}>
                  <FileText size={14} color={T.jade} />
                  <span style={{ fontFamily: sans, fontSize: 13, color: T.ink }}>{d}</span>
                </div>
              ))}
            </div>
            <div className="mt-5">
              <div style={{ fontFamily: mono, fontSize: 11, color: T.inkFaint, marginBottom: 8 }}>SEND TO</div>
              <div className="flex gap-2 flex-wrap">
                {Object.keys(bureaus).map((b) => (
                  <button key={b} onClick={() => setBureaus((x) => ({ ...x, [b]: !x[b] }))}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg"
                    style={{ background: bureaus[b] ? T.jadeWash : T.surfaceAlt, border: `1px solid ${bureaus[b] ? T.jade : T.line}`, cursor: "pointer" }}>
                    {bureaus[b] ? <Check size={13} color={T.jade} /> : <Plus size={13} color={T.inkFaint} />}
                    <span style={{ fontFamily: sans, fontSize: 13, color: T.ink }}>{b}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-5 space-y-3">
            {[
              ["Item", `${DISPUTE.creditor} · ${DISPUTE.amount}`],
              ["Reason", reason],
              ["Documents", docs.length ? `${docs.length} attached` : "None attached"],
              ["Bureaus", Object.keys(bureaus).filter((b) => bureaus[b]).join(", ") || "None selected"],
              ["Method", "Bureau integration · letter fallback ready"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2" style={{ borderBottom: `1px solid ${T.line}` }}>
                <span style={{ fontFamily: sans, fontSize: 13.5, color: T.inkSoft }}>{k}</span>
                <span style={{ fontFamily: sans, fontSize: 13.5, color: T.ink, fontWeight: 500, textAlign: "right", maxWidth: 280 }}>{v}</span>
              </div>
            ))}

            {/* Letter fallback preview — proves the launch-safe path */}
            <div className="pt-2">
              <LetterPreview reason={reason} bureaus={bureaus} />
            </div>

            <div className="flex gap-2 mt-3 px-3 py-3 rounded-xl" style={{ background: T.amberWash }}>
              <Info size={15} color={T.amber} style={{ flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontFamily: sans, fontSize: 12.5, color: "#7A5410", lineHeight: 1.5 }}>
                A dispute requests verification. It doesn't guarantee removal — the bureau decides based on what the furnisher confirms.
              </p>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="mt-6 flex flex-col items-center text-center py-4">
            <div className="pcp-pop flex items-center justify-center" style={{ width: 56, height: 56, borderRadius: 99, background: T.jadeWash }}>
              <Check size={28} color={T.jade} />
            </div>
            <h3 style={{ fontFamily: serif, fontSize: 22, color: T.ink, marginTop: 14, fontWeight: 600 }}>Dispute submitted</h3>
            <p style={{ fontFamily: sans, fontSize: 14, color: T.inkSoft, marginTop: 6, maxWidth: 360, lineHeight: 1.6 }}>
              We've filed your request with {Object.keys(bureaus).filter((b) => bureaus[b]).join(" & ") || "the selected bureaus"}. Expect a response in 30–45 days — we'll track it for you.
            </p>
          </div>
        )}

        {/* nav */}
        <div className="flex items-center justify-between mt-7">
          {step > 0 && step < 4 ? (
            <button onClick={() => setStep((s) => s - 1)} className="pcp-btn flex items-center gap-1 px-4 py-2.5 rounded-xl"
              style={{ background: T.surfaceAlt, color: T.ink, fontFamily: sans, fontSize: 14, fontWeight: 500, border: `1px solid ${T.line}`, cursor: "pointer" }}>
              <ChevronLeft size={15} /> Back
            </button>
          ) : <span />}
          {step < 4 ? (
            <button onClick={() => setStep((s) => s + 1)} className="pcp-btn flex items-center gap-2 px-5 py-2.5 rounded-xl ml-auto"
              style={{ background: T.jade, color: "#fff", fontFamily: sans, fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer" }}>
              {step === 3 ? "Submit dispute" : "Continue"} <ChevronRight size={15} />
            </button>
          ) : (
            <button onClick={reset} className="pcp-btn px-5 py-2.5 rounded-xl ml-auto"
              style={{ background: T.navy, color: "#fff", fontFamily: sans, fontSize: 14, fontWeight: 600, border: "none", cursor: "pointer" }}>
              Back to dispute hub
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}

/* ───────────────────────── Progress ───────────────────────────────── */
function Progress({ realized, tasks }) {
  const gained = realized - PROFILE.baseScore;
  const pct = Math.round((gained / (PROFILE.planCeiling - PROFILE.baseScore)) * 100);
  const done = tasks.filter((t) => t.done);
  const started = done.length > 0;
  return (
    <div className="space-y-5">
      <div>
        <Eyebrow>Your progress</Eyebrow>
        <h1 style={{ fontFamily: serif, fontSize: 28, color: T.ink, marginTop: 4, fontWeight: 600 }}>
          {gained > 0 ? `Up ${gained} points so far.` : "Ready when you are."}
        </h1>
        {!started && (
          <p style={{ fontFamily: sans, fontSize: 14, color: T.inkSoft, marginTop: 6, maxWidth: 520, lineHeight: 1.6 }}>
            You haven't completed an action yet. Open your plan and check off the first step — this screen fills in as you go.
          </p>
        )}
      </div>

      <Card style={{ padding: 22 }}>
        <div className="flex items-center justify-between mb-3">
          <span style={{ fontFamily: sans, fontSize: 14, color: T.inkSoft }}>Plan completion</span>
          <span style={{ fontFamily: mono, fontSize: 14, color: T.jade }}>{pct}%</span>
        </div>
        <div className="h-3 rounded-full overflow-hidden" style={{ background: T.line }}>
          <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${T.jade}, ${T.jadeBright})`, transition: "width .7s cubic-bezier(.22,1,.36,1)" }} />
        </div>
        <div className="flex justify-between mt-2">
          <span style={{ fontFamily: mono, fontSize: 12, color: T.inkFaint }}>{PROFILE.baseScore}</span>
          <span style={{ fontFamily: mono, fontSize: 12, color: T.inkFaint }}>{PROFILE.planCeiling} goal</span>
        </div>
        <p style={{ fontFamily: mono, fontSize: 10.5, color: T.inkFaint, marginTop: 10, lineHeight: 1.5 }}>
          Completion reflects actions checked off — not a predicted score.
        </p>
      </Card>

      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px,1fr))" }}>
        {[
          { k: "Completed", v: `${done.length} / ${tasks.length}`, ic: Check },
          { k: "Active disputes", v: started ? "1" : "0", ic: ShieldCheck },
          { k: "Next report", v: "9 days", ic: Clock },
          { k: "Points gained", v: `+${gained}`, ic: TrendingUp },
        ].map((s) => (
          <Card key={s.k} style={{ padding: 16 }}>
            <s.ic size={18} color={T.jade} />
            <div style={{ fontFamily: serif, fontSize: 22, color: T.ink, marginTop: 8, fontWeight: 600 }}>{s.v}</div>
            <div style={{ fontFamily: mono, fontSize: 11, color: T.inkFaint, letterSpacing: 0.5 }}>{s.k.toUpperCase()}</div>
          </Card>
        ))}
      </div>

      <div>
        <Eyebrow>Milestones</Eyebrow>
        <Card style={{ padding: 8, marginTop: 12 }}>
          {MILESTONES.map((m, i) => {
            const hit = realized - PROFILE.baseScore >= m.at;
            return (
              <div key={m.id} className="flex items-center gap-3 px-3 py-3"
                style={{ borderBottom: i < MILESTONES.length - 1 ? `1px solid ${T.line}` : "none" }}>
                <div className="flex items-center justify-center" style={{ width: 26, height: 26, borderRadius: 99, background: hit ? T.jade : T.surfaceAlt, border: `1px solid ${hit ? T.jade : T.line}` }}>
                  {hit ? <Check size={14} color="#fff" /> : <Flag size={12} color={T.inkFaint} />}
                </div>
                <span style={{ fontFamily: sans, fontSize: 14, color: hit ? T.ink : T.inkFaint, fontWeight: hit ? 600 : 400 }}>{m.label}</span>
                {hit && <span className="ml-auto"><Pill tone="jade">Achieved</Pill></span>}
              </div>
            );
          })}
        </Card>
      </div>

      <div>
        <Eyebrow>Completed actions</Eyebrow>
        {done.length === 0 ? (
          <Card style={{ padding: 20, marginTop: 12 }}>
            <p style={{ fontFamily: sans, fontSize: 14, color: T.inkFaint }}>
              Nothing completed yet. Head to your plan and check off your first action — this list and your milestones fill in as you go.
            </p>
          </Card>
        ) : (
          <Card style={{ padding: 8, marginTop: 12 }}>
            {done.map((t, i) => (
              <div key={t.id} className="flex items-center gap-3 px-3 py-3" style={{ borderBottom: i < done.length - 1 ? `1px solid ${T.line}` : "none" }}>
                <Check size={16} color={T.jade} />
                <span style={{ fontFamily: sans, fontSize: 14, color: T.ink }}>{t.title}</span>
                <span className="ml-auto" style={{ fontFamily: mono, fontSize: 12, color: T.jade }}>+{t.points}</span>
              </div>
            ))}
          </Card>
        )}
      </div>

      {/* Tier-gated advisory bridge */}
      <div>
        <Eyebrow>Human help, when you want it</Eyebrow>
        <div className="mt-3"><AdvisorLock /></div>
      </div>
    </div>
  );
}

/* ───────────────────────── Shell ──────────────────────────────────── */
const NAV = [
  { id: "home", label: "Home", icon: Home },
  { id: "plan", label: "Plan", icon: Map },
  { id: "disputes", label: "Disputes", icon: ShieldCheck },
  { id: "progress", label: "Progress", icon: TrendingUp },
];

export default function App() {
  const [connected, setConnected] = useState(false);
  const [screen, setScreen] = useState("home");
  const [tasks, setTasks] = useState(INIT_TASKS);

  const demoDate = useMemo(() => formatDemoDate(new Date()), []);

  const realized = useMemo(
    () => PROFILE.baseScore + tasks.filter((t) => t.done).reduce((s, t) => s + t.points, 0),
    [tasks]
  );
  const toggle = (id) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const styleTag = (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
      * { box-sizing: border-box; -webkit-font-smoothing: antialiased; }
      @keyframes fadeUp { from { opacity:0; transform: translateY(8px);} to {opacity:1; transform:none;} }
      @keyframes grow { from { width:0;} to { width:100%;} }
      @keyframes pop { 0%{transform:scale(.6);opacity:0;} 100%{transform:scale(1);opacity:1;} }
      .pcp-fade { animation: fadeUp .5s ease var(--d, 0s) both; }
      .pcp-grow { animation: grow 1.9s ease forwards; }
      .pcp-pop { animation: pop .4s ease; }
      .pcp-card { transition: box-shadow .25s ease, transform .25s ease; }
      .pcp-card:hover { box-shadow: ${T.shadowLg}; }
      .pcp-btn { transition: transform .15s ease, filter .2s ease, box-shadow .2s ease; }
      .pcp-btn:hover { filter: brightness(1.05); transform: translateY(-1px); }
      .pcp-btn:active { transform: translateY(0); }
      .pcp-link { transition: opacity .15s ease; }
      .pcp-link:hover { opacity: .72; }
      .pcp-row:hover { background: rgba(14,26,43,.018); }
      ::-webkit-scrollbar { width: 8px; height: 8px; }
      ::-webkit-scrollbar-thumb { background: #C9D2DB; border-radius: 99px; }
      button:focus-visible, a:focus-visible, [tabindex]:focus-visible {
        outline: 2px solid ${T.jade}; outline-offset: 2px; border-radius: 8px;
      }
      /* Persistent demo badge — top corner, above content. */
      .pcp-badge { position: fixed; top: 14px; right: 14px; z-index: 60; }
      /* Persistent disclaimer — fixed, sits above the mobile tab bar. */
      .pcp-disclaimer {
        position: fixed; left: 0; right: 0; bottom: 62px; z-index: 40;
        background: rgba(246,248,250,.92); backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px); border-top: 1px solid ${T.line};
        padding: 4px 0;
      }
      .pcp-main { padding: 18px 18px 156px; }
      .pcp-hero { grid-template-columns: minmax(0,1fr); }
      @media (min-width: 768px) {
        .pcp-disclaimer { bottom: 0; }
        .pcp-main { padding: 30px 28px 84px; }
        .pcp-hero { grid-template-columns: auto 1fr; }
      }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: .001ms !important; animation-iteration-count: 1 !important;
          transition-duration: .001ms !important; scroll-behavior: auto !important;
        }
        .pcp-btn:hover, .pcp-card:hover { transform: none; }
      }
    `}</style>
  );

  if (!connected) return (<>{styleTag}<DemoBadge date={demoDate} /><Connect onDone={() => setConnected(true)} /></>);

  return (
    <div style={{ background: T.canvas, minHeight: "100vh", fontFamily: sans }}>
      {styleTag}
      <DemoBadge date={demoDate} />
      <div className="flex" style={{ maxWidth: 1180, margin: "0 auto" }}>
        {/* Sidebar (desktop) */}
        <aside className="hidden md:flex flex-col" style={{ width: 224, padding: "26px 16px", position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
          <div className="flex items-center gap-2 px-2 mb-9">
            <div className="flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: 8, background: T.jade }}>
              <TrendingUp size={17} color="#fff" />
            </div>
            <span style={{ fontFamily: serif, fontSize: 20, color: T.ink, fontWeight: 600 }}>{PRODUCT}</span>
          </div>
          <nav className="space-y-1">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => setScreen(n.id)}
                aria-current={screen === n.id ? "page" : undefined}
                className="pcp-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl"
                style={{ background: screen === n.id ? T.surface : "transparent", border: `1px solid ${screen === n.id ? T.line : "transparent"}`, color: screen === n.id ? T.ink : T.inkSoft, fontFamily: sans, fontSize: 14.5, fontWeight: screen === n.id ? 600 : 500, cursor: "pointer", boxShadow: screen === n.id ? T.shadow : "none" }}>
                <n.icon size={18} color={screen === n.id ? T.jade : T.inkFaint} /> {n.label}
              </button>
            ))}
          </nav>
          <div className="mt-auto px-1 space-y-3">
            <div className="flex items-center gap-2.5 px-3 py-3 rounded-xl" style={{ background: T.surface, border: `1px solid ${T.line}` }}>
              <div className="flex items-center justify-center" style={{ width: 32, height: 32, borderRadius: 99, background: T.navy, color: "#fff", fontFamily: serif, fontSize: 14 }}>J</div>
              <div>
                <div style={{ fontFamily: sans, fontSize: 13, color: T.ink, fontWeight: 600 }}>Jordan Avery</div>
                <div style={{ fontFamily: mono, fontSize: 10.5, color: T.inkFaint }}>{PROFILE.tier.toUpperCase()} PLAN</div>
              </div>
            </div>
            <ProviderSignal style={{ paddingLeft: 4 }} />
            <BuilderCredit style={{ paddingLeft: 4, display: "block" }} />
          </div>
        </aside>

        {/* Main */}
        <main className="pcp-main flex-1 min-w-0">
          {/* Mobile header */}
          <div className="flex md:hidden items-center gap-2 mb-6" style={{ marginTop: 26 }}>
            <div className="flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 8, background: T.jade }}>
              <TrendingUp size={15} color="#fff" />
            </div>
            <span style={{ fontFamily: serif, fontSize: 19, color: T.ink, fontWeight: 600 }}>{PRODUCT}</span>
          </div>

          {screen === "home" && <Dashboard realized={realized} ceiling={PROFILE.planCeiling} tasks={tasks} toggle={toggle} go={setScreen} />}
          {screen === "plan" && <Plan tasks={tasks} toggle={toggle} />}
          {screen === "disputes" && <Disputes />}
          {screen === "progress" && <Progress realized={realized} tasks={tasks} />}

          {/* Provider signal + builder credit — visible on mobile too */}
          <div className="md:hidden mt-8 flex flex-col items-center gap-2">
            <ProviderSignal />
            <BuilderCredit />
          </div>
        </main>
      </div>

      {/* Persistent point-values disclaimer */}
      <DisclaimerBar />

      {/* Bottom tabs (mobile) */}
      <nav className="flex md:hidden" style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: T.surface, borderTop: `1px solid ${T.line}`, padding: "8px 6px 12px", zIndex: 50 }}>
        {NAV.map((n) => (
          <button key={n.id} onClick={() => setScreen(n.id)} className="flex-1 flex flex-col items-center gap-1 py-1"
            aria-current={screen === n.id ? "page" : undefined}
            style={{ background: "none", border: "none", cursor: "pointer" }}>
            <n.icon size={20} color={screen === n.id ? T.jade : T.inkFaint} />
            <span style={{ fontFamily: sans, fontSize: 10.5, color: screen === n.id ? T.jade : T.inkFaint, fontWeight: screen === n.id ? 600 : 500 }}>{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
