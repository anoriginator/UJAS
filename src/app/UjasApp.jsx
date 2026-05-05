import { useState, useEffect, useMemo, useCallback, useRef } from "react";

// ═══════════════════════════════════════════════════════════════
// DATA
// ═══════════════════════════════════════════════════════════════
const EMOJI_PICKS = ["💧","🚶","🧘","📖","📵","✍️","🤸","🥗","😴","🙏","👟","😊","💊","🍎","🏋️","🎯","🎵","🧹","🌿","☀️","🧊","🫁","💤","📝","🏃","🚴","🧠","❤️","🔥","⭐"];

const FREQ_OPTS = [
  { id: "daily", lb: "Every day" },
  { id: "weekdays", lb: "Weekdays" },
  { id: "3pw", lb: "3×/week" },
  { id: "5pw", lb: "5×/week" }
];

const DEFAULT_HABS = [
  { id: "water", nm: "Drink 8 glasses", ic: "💧", cat: "Body", u: "glasses", tgt: 8, freq: "daily", custom: false },
  { id: "walk", nm: "Morning walk", ic: "🚶", cat: "Move", u: "min", tgt: 30, freq: "daily", custom: false },
  { id: "meditate", nm: "Meditate", ic: "🧘", cat: "Mind", u: "min", tgt: 10, freq: "daily", custom: false },
  { id: "read", nm: "Read 20 min", ic: "📖", cat: "Mind", u: "min", tgt: 20, freq: "daily", custom: false },
  { id: "nophone", nm: "No phone after 10pm", ic: "📵", cat: "Digital", u: null, tgt: 1, freq: "daily", custom: false },
  { id: "journal", nm: "Journal", ic: "✍️", cat: "Mind", u: null, tgt: 1, freq: "daily", custom: false },
  { id: "stretch", nm: "Stretch", ic: "🤸", cat: "Body", u: "min", tgt: 15, freq: "daily", custom: false },
  { id: "meals", nm: "3 balanced meals", ic: "🥗", cat: "Body", u: "meals", tgt: 3, freq: "daily", custom: false },
  { id: "sleep11", nm: "Sleep by 11pm", ic: "😴", cat: "Recovery", u: null, tgt: 1, freq: "daily", custom: false },
  { id: "gratitude", nm: "Gratitude × 3", ic: "🙏", cat: "Mind", u: "items", tgt: 3, freq: "daily", custom: false },
  { id: "steps10k", nm: "10,000 steps", ic: "👟", cat: "Move", u: "steps", tgt: 10000, freq: "daily", custom: false },
  { id: "vitamins", nm: "Take vitamins", ic: "💊", cat: "Body", u: null, tgt: 1, freq: "daily", custom: false },
  { id: "fruits", nm: "5 fruit & veg", ic: "🍎", cat: "Body", u: "servings", tgt: 5, freq: "daily", custom: false },
  { id: "workout", nm: "Workout", ic: "🏋️", cat: "Move", u: "min", tgt: 30, freq: "3pw", custom: false },
  { id: "screenbrk", nm: "Screen break hourly", ic: "👁️", cat: "Digital", u: "breaks", tgt: 8, freq: "weekdays", custom: false }
];

const MOODS = [
  { id: "great", em: "😄", lb: "Great" },
  { id: "good", em: "🙂", lb: "Good" },
  { id: "okay", em: "😐", lb: "Okay" },
  { id: "low", em: "😔", lb: "Low" },
  { id: "rough", em: "😣", lb: "Rough" }
];

const FRIENDS = [
  { id: "f1", nm: "Priya S.", av: "🧑‍💻", str: 14, dn: 4, tot: 5, xp: 2340, lv: 12, msg: "On fire this week!", best: 21 },
  { id: "f2", nm: "Marcus W.", av: "🏋️", str: 7, dn: 3, tot: 5, xp: 1890, lv: 10, msg: "Morning run done", best: 14 },
  { id: "f3", nm: "Amira K.", av: "🎨", str: 21, dn: 5, tot: 5, xp: 3120, lv: 15, msg: "21-day streak!", best: 30 }
];

// 16 BADGES — 4 categories
const BADGES = [
  // Streak
  { id: "spark", cat: "Streak", ic: "✨", nm: "Spark", desc: "7-day streak", crit: s => s.streak >= 7 },
  { id: "flame", cat: "Streak", ic: "🔥", nm: "Flame", desc: "14-day streak", crit: s => s.streak >= 14 },
  { id: "blaze", cat: "Streak", ic: "🔥", nm: "Blaze", desc: "30-day streak", crit: s => s.streak >= 30 },
  { id: "inferno", cat: "Streak", ic: "🌋", nm: "Inferno", desc: "100-day streak", crit: s => s.streak >= 100 },
  // Habit volume
  { id: "first", cat: "Habits", ic: "🌱", nm: "First step", desc: "1 habit completed", crit: s => s.totalHabits >= 1 },
  { id: "century", cat: "Habits", ic: "💯", nm: "Century", desc: "100 habits completed", crit: s => s.totalHabits >= 100 },
  { id: "marathon", cat: "Habits", ic: "🏃", nm: "Marathon", desc: "500 habits completed", crit: s => s.totalHabits >= 500 },
  { id: "legend", cat: "Habits", ic: "👑", nm: "Legend", desc: "1000 habits completed", crit: s => s.totalHabits >= 1000 },
  // Health
  { id: "rested", cat: "Health", ic: "😴", nm: "Well-rested", desc: "5 days of 80+ sleep score", crit: s => s.goodSleepDays >= 5 },
  { id: "mover", cat: "Health", ic: "👟", nm: "Mover", desc: "5 days of 10k+ steps", crit: s => s.bigStepDays >= 5 },
  { id: "mindful", cat: "Health", ic: "🧘", nm: "Mindful", desc: "Meditate 7 days", crit: s => s.meditateDays >= 7 },
  { id: "balanced", cat: "Health", ic: "⚖️", nm: "Balanced", desc: "First perfect day", crit: s => s.perfectDays >= 1 },
  // Special
  { id: "checkin", cat: "Special", ic: "🎯", nm: "First check-in", desc: "Complete onboarding", crit: s => s.onboarded },
  { id: "customizer", cat: "Special", ic: "✏️", nm: "Customizer", desc: "Create a custom habit", crit: s => s.createdCustom },
  { id: "social", cat: "Special", ic: "👥", nm: "Social butterfly", desc: "View 3 friends", crit: s => s.friendsViewed >= 3 },
  { id: "comeback", cat: "Special", ic: "💪", nm: "Comeback", desc: "Resume after a rest day", crit: s => s.usedFreeze }
];

// Avatar colors
const AV_COLORS = ["#5EC6A4", "#E88B6A", "#7B8FBD", "#E0A458", "#D4736A", "#2A8F9E"];

// ═══════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════

// Correlated mock data — sleep affects steps, screen time affects sleep
const genData = (days = 90) => {
  const out = [];
  const now = new Date();
  let prevSleep = 75; // moving target
  let prevScreen = 160;

  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - i);
    const ds = dt.toISOString().split("T")[0];
    const wk = dt.getDay() === 0 || dt.getDay() === 6;

    // Screen time drifts — high yesterday => higher today (60% correlation)
    const screenBase = wk ? 200 : 150;
    const screenDrift = (prevScreen - screenBase) * 0.4;
    const screenTotal = Math.max(60, Math.min(380, Math.floor(screenBase + screenDrift + (Math.random() * 80 - 40))));
    prevScreen = screenTotal;

    // Sleep — high screen time at night reduces sleep score
    const sleepBase = wk ? 80 : 70;
    const screenPenalty = Math.max(0, (screenTotal - 180) * 0.08);
    const sleepScore = Math.min(100, Math.max(30, Math.floor(sleepBase - screenPenalty + (Math.random() * 16 - 8))));
    const sleepDur = Math.floor(sleepScore * 5.2 + Math.random() * 30); // sleep score correlates with duration
    prevSleep = sleepScore;

    // Steps — low sleep yesterday means lower steps today
    const stepBase = wk ? 5500 : 7500;
    const sleepBoost = (sleepScore - 65) * 50;
    const steps = Math.max(2000, Math.floor(stepBase + sleepBoost + Math.random() * 3000));

    // Active minutes correlate with steps
    const active = Math.floor(steps / 250 + Math.random() * 10);

    // Habits — better on good sleep days
    const habitChance = sleepScore >= 70 ? 0.75 : 0.5;
    const habs = {};
    DEFAULT_HABS.forEach(h => {
      if (h.u) habs[h.id] = Math.random() > (1 - habitChance) ? h.tgt : Math.floor(Math.random() * h.tgt);
      else habs[h.id] = Math.random() > (1 - habitChance) ? 1 : 0;
    });

    // Mood correlates with sleep + habits
    const moodIdx = sleepScore >= 75 ? Math.floor(Math.random() * 2)
                  : sleepScore >= 60 ? 1 + Math.floor(Math.random() * 2)
                  : 2 + Math.floor(Math.random() * 3);

    out.push({
      date: ds,
      sleep: {
        dur: sleepDur,
        score: sleepScore,
        bed: `${wk ? 23 : 22}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
        wake: `${6 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`
      },
      move: { steps, active },
      screen: { total: screenTotal },
      mood: MOODS[moodIdx].id,
      habs,
      sched: [
        { s: "06:30", e: "07:00", t: "Morning routine", tp: "personal" },
        { s: "07:00", e: "07:30", t: "Walk / Exercise", tp: "workout" },
        { s: "08:00", e: "12:00", t: wk ? "Personal" : "Work", tp: wk ? "personal" : "focus" },
        { s: "12:00", e: "13:00", t: "Lunch", tp: "rest" },
        { s: "14:00", e: "17:00", t: wk ? "Creative" : "Deep work", tp: "focus" },
        { s: "17:30", e: "18:00", t: "Wind down", tp: "rest" }
      ]
    });
  }
  return out;
};

const lvl = xp => Math.floor(xp / 200) + 1;
const xpPct = xp => (xp % 200) / 200;
const xpLeft = xp => 200 - (xp % 200);
const maxFreezes = lv => lv >= 10 ? 3 : lv >= 5 ? 2 : 1;
const timeGreet = () => {
  const h = new Date().getHours();
  return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
};

// Stable challenge generation
const genChallenges = (data, selHabs, habLib) => {
  const last14 = data.slice(-14);
  const ch = [];
  const avgSteps = Math.round(last14.reduce((s, d) => s + d.move.steps, 0) / 14);
  const stepTgt = Math.round((avgSteps * 1.15) / 500) * 500;
  ch.push({
    id: "ch_steps", ic: "👟",
    title: `Hit ${(stepTgt / 1000).toFixed(1)}k steps`,
    desc: `${(stepTgt / 1000).toFixed(1)}k steps on 5 of 7 days`,
    target: 5, unit: "days", xp: 75, type: "steps", threshold: stepTgt
  });
  ch.push({
    id: "ch_sleep", ic: "🌙",
    title: "Sleep score 70+",
    desc: "Hit a sleep score of 70 or higher on 4 days",
    target: 4, unit: "days", xp: 60, type: "sleep", threshold: 70
  });
  const avgScr = Math.round(last14.reduce((s, d) => s + d.screen.total, 0) / 14);
  const scrCap = Math.round(avgScr * 0.85 / 10) * 10;
  ch.push({
    id: "ch_screen", ic: "📱",
    title: `Screen under ${scrCap}m`,
    desc: `Keep screen time under ${scrCap} min on 4 days`,
    target: 4, unit: "days", xp: 65, type: "screen", threshold: scrCap
  });
  if (selHabs.length > 0) {
    const doy = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const idx = doy % selHabs.length;
    const rh = habLib.find(h => h.id === selHabs[idx]);
    if (rh) {
      ch.push({
        id: "ch_hab_" + rh.id, ic: rh.ic,
        title: `${rh.nm} streak`,
        desc: `Complete ${rh.nm} 6 of 7 days`,
        target: 6, unit: "days", xp: 80, type: "habit", habitId: rh.id
      });
    }
  }
  return ch;
};

// ═══════════════════════════════════════════════════════════════
// SUB COMPONENTS
// ═══════════════════════════════════════════════════════════════
let sparkCounter = 0;

const Ring = ({ pct, size = 64, sw = 5, color, children }) => {
  const r = (size - sw) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }} role="img" aria-label={`Progress: ${Math.round(pct * 100)}%`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--b3)" strokeWidth={sw} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={sw} strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(pct, 1))} strokeLinecap="round" style={{ transition: "stroke-dashoffset .9s cubic-bezier(.34,1.56,.64,1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
};

const Spark = ({ data, color, h = 34, w = 110 }) => {
  const uidRef = useRef(null);
  if (uidRef.current === null) uidRef.current = `sp${++sparkCounter}`;
  const uid = uidRef.current;
  if (!data || data.length === 0) return null;
  const mx = Math.max(...data);
  const mn = Math.min(...data);
  const rg = mx - mn || 1;
  const pts = data.map((v, i) => `${2 + (i / (data.length - 1)) * (w - 4)},${h - 2 - ((v - mn) / rg) * (h - 4)}`).join(" ");
  const lp = pts.split(" ").pop().split(",");
  return (
    <svg width={w} height={h} style={{ display: "block" }} role="img" aria-label="Sparkline trend">
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".25" />
          <stop offset="100%" stopColor={color} stopOpacity=".02" />
        </linearGradient>
      </defs>
      <polygon points={`2,${h-2} ${pts} ${w-2},${h-2}`} fill={`url(#${uid})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lp[0]} cy={lp[1]} r="3" fill={color} />
    </svg>
  );
};

const Bar = ({ pct, color, h = 6 }) => (
  <div style={{ height: h, borderRadius: h/2, background: "var(--b3)", overflow: "hidden", width: "100%" }}>
    <div style={{ height: "100%", width: `${Math.min(pct, 1) * 100}%`, background: color, borderRadius: h/2, transition: "width .7s cubic-bezier(.34,1.56,.64,1)" }} />
  </div>
);

const XPPop = ({ amt, show }) => (
  <div role="status" aria-live="polite" style={{ position: "fixed", top: 70, left: "50%", transform: `translateX(-50%) translateY(${show ? 0 : -24}px)`, opacity: show ? 1 : 0, transition: "all .4s cubic-bezier(.34,1.56,.64,1)", background: "linear-gradient(135deg,#F7C97E,#E88B6A)", color: "#5A2E1A", padding: "7px 18px", borderRadius: 20, fontSize: 14, fontWeight: 800, boxShadow: "0 4px 16px #E88B6A44", zIndex: 999, pointerEvents: "none" }}>
    ⚡ +{amt} XP
  </div>
);

const Confetti = ({ on }) => {
  const [pieces, setPieces] = useState([]);
  useEffect(() => {
    if (on) {
      setPieces(Array.from({ length: 25 }, (_, i) => ({
        k: Date.now() + i,
        l: Math.random() * 100 + "%",
        bg: ["#5EC6A4","#F7C97E","#E88B6A","#2A8F9E","#7ED8BA","#E0A458"][i % 6],
        dl: Math.random() * 1 + "s",
        dr: 1.4 + Math.random() * 1.2 + "s",
        sz: 5 + Math.random() * 5
      })));
    } else {
      setPieces([]);
    }
  }, [on]);
  const remove = k => setPieces(p => p.filter(x => x.k !== k));
  return (
    <>
      {pieces.map(c => (
        <div key={c.k} onAnimationEnd={() => remove(c.k)} style={{ position: "fixed", left: c.l, top: -8, width: c.sz, height: c.sz, borderRadius: Math.random() > 0.5 ? 2 : c.sz/2, background: c.bg, animation: `cfall ${c.dr} ease-in ${c.dl} forwards`, zIndex: 9999, pointerEvents: "none" }} />
      ))}
    </>
  );
};

const UndoToast = ({ msg, onUndo, show }) => (
  <div role="alert" style={{ position: "fixed", bottom: 110, left: "50%", transform: `translateX(-50%) translateY(${show ? 0 : 20}px)`, opacity: show ? 1 : 0, transition: "all .3s ease", background: "var(--s1)", border: "1px solid var(--b2)", borderRadius: 14, padding: "10px 16px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 4px 20px #0003", zIndex: 300, pointerEvents: show ? "auto" : "none" }}>
    <span style={{ fontSize: 13, color: "var(--t1)" }}>{msg}</span>
    <button onClick={onUndo} style={{ background: "var(--acc)", color: "#fff", border: "none", borderRadius: 8, padding: "5px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Undo</button>
  </div>
);

const BadgeUnlockToast = ({ badge, show, onClose }) => (
  <div role="alert" style={{ position: "fixed", top: 100, left: "50%", transform: `translateX(-50%) translateY(${show ? 0 : -30}px) scale(${show ? 1 : 0.8})`, opacity: show ? 1 : 0, transition: "all .5s cubic-bezier(.34,1.56,.64,1)", background: "linear-gradient(135deg,#5EC6A4,#7ED8BA)", color: "#0E2419", padding: "14px 22px", borderRadius: 18, display: "flex", alignItems: "center", gap: 14, boxShadow: "0 8px 30px rgba(94,198,164,.4)", zIndex: 9998, pointerEvents: show ? "auto" : "none", maxWidth: 360 }}>
    <span style={{ fontSize: 32 }}>{badge?.ic || "🏆"}</span>
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.7, letterSpacing: ".05em" }}>BADGE UNLOCKED</div>
      <div style={{ fontSize: 15, fontWeight: 800 }}>{badge?.nm}</div>
      <div style={{ fontSize: 11, opacity: 0.8 }}>{badge?.desc}</div>
    </div>
    <button onClick={onClose} aria-label="Close badge notification" style={{ background: "rgba(0,0,0,0.15)", border: "none", borderRadius: 8, padding: "4px 8px", fontSize: 11, fontWeight: 700, cursor: "pointer", color: "inherit", fontFamily: "inherit" }}>OK</button>
  </div>
);

const Back = ({ onClick, label }) => (
  <button onClick={onClick} aria-label={`Go back to ${label}`} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "var(--t2)", fontSize: 13, fontWeight: 600, padding: "4px 0", marginBottom: 10, fontFamily: "inherit" }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M15 18l-6-6 6-6"/></svg>
    {label || "Back"}
  </button>
);

const HabitCard = ({ h, prog, isDone, isAnim, isBool, freqLabel, onDo, onUndo, onMoveUp, onMoveDown, isFirst, isLast }) => {
  const p = prog;
  const d = isDone;
  const an = isAnim;
  return (
    <div className={`C ${d ? "on" : ""}`} style={{ marginBottom: 8, transform: an ? "scale(1.015)" : "scale(1)", transition: "all .25s cubic-bezier(.34,1.56,.64,1)", boxShadow: an ? "0 0 0 2px var(--acc)" : "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <button className="B" onClick={onMoveUp} disabled={isFirst} aria-label={`Move ${h.nm} up`} style={{ width: 24, height: 20, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: isFirst ? "var(--b3)" : "var(--t3)", border: "1px solid var(--b3)" }}>▲</button>
          <button className="B" onClick={onMoveDown} disabled={isLast} aria-label={`Move ${h.nm} down`} style={{ width: 24, height: 20, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: isLast ? "var(--b3)" : "var(--t3)", border: "1px solid var(--b3)" }}>▼</button>
        </div>
        <Ring pct={p / h.tgt} size={40} sw={3} color={d ? "var(--acc)" : "#5EC6A4"}>
          <span style={{ fontSize: d ? 13 : 15 }}>{d ? "✓" : h.ic}</span>
        </Ring>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: d ? "var(--acc)" : "var(--t1)", textDecoration: d ? "line-through" : "none" }}>{h.nm}</div>
          {!isBool && <div style={{ fontSize: 10, color: "var(--t3)" }}>{p}/{h.tgt} {h.u}</div>}
          {freqLabel && <div style={{ fontSize: 9, color: "var(--info)", marginTop: 1 }}>{freqLabel}</div>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          {!isBool && p > 0 && (
            <button className="B hb" onClick={onUndo} aria-label={`Decrease ${h.nm}`} style={{ width: 36, height: 36, borderRadius: 10, border: "1px solid var(--b2)", background: "var(--s2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "var(--t3)" }}>−</button>
          )}
          <button className="B hb" onClick={onDo} aria-label={d ? `${h.nm} completed` : `Complete ${h.nm}`} style={{ width: 44, height: 44, borderRadius: 12, border: d ? "none" : "2px solid var(--b2)", background: d ? "var(--acc)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: d ? 18 : isBool ? 20 : 15, color: d ? "#fff" : "var(--acc)", fontWeight: 800, animation: d && an ? "pop .35s ease" : "none", boxShadow: d ? "0 3px 12px rgba(94,198,164,.25)" : "none" }}>
            {d ? "✓" : isBool ? h.ic : "＋"}
          </button>
        </div>
      </div>
      {d && <div style={{ fontSize: 10, color: "var(--acc)", marginTop: 4, fontWeight: 800 }}>+15 XP ✨</div>}
    </div>
  );
};

const ChallengeCard = ({ ch, prog, isClaimed, onClaim }) => {
  const [claiming, setClaiming] = useState(false);
  const done = prog >= ch.target;
  const handleClaim = () => {
    if (claiming || isClaimed || !done) return;
    setClaiming(true);
    setTimeout(() => { onClaim(); setClaiming(false); }, 600);
  };
  return (
    <div style={{ borderLeft: `3px solid ${isClaimed ? "var(--acc)" : done ? "var(--gold)" : "var(--coral)"}`, background: "var(--s1)", borderRadius: "0 16px 16px 0", padding: "14px 16px", marginBottom: 10, borderRight: "1px solid var(--b2)", borderTop: "1px solid var(--b2)", borderBottom: "1px solid var(--b2)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Ring pct={prog / ch.target} size={48} sw={4} color={done ? "var(--acc)" : "var(--coral)"}>
          <span style={{ fontSize: 18 }}>{ch.ic}</span>
        </Ring>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: isClaimed ? "var(--acc)" : "var(--t1)" }}>{ch.title}</div>
          <div style={{ fontSize: 12, color: "var(--t2)", marginTop: 2 }}>{ch.desc}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
            <Bar pct={prog / ch.target} color={done ? "var(--acc)" : "var(--coral)"} h={5} />
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--t2)", whiteSpace: "nowrap" }}>{prog}/{ch.target} {done ? "✓" : ""}</span>
          </div>
        </div>
        <div style={{ textAlign: "right", minWidth: 70 }}>
          {!done && <div style={{ fontSize: 11, color: "var(--coral)", fontWeight: 700 }}>{ch.xp} XP</div>}
          {done && !isClaimed && !claiming && (
            <button className="B hb" onClick={handleClaim} aria-label={`Claim ${ch.xp} XP for ${ch.title}`} style={{ padding: "8px 14px", borderRadius: 10, background: "linear-gradient(135deg,var(--gold),var(--coral))", color: "#fff", fontSize: 12, fontWeight: 800 }}>
              Claim +{ch.xp}
            </button>
          )}
          {claiming && <div style={{ fontSize: 12, color: "var(--gold)", fontWeight: 700, animation: "pulse 0.5s ease" }}>Claiming...</div>}
          {isClaimed && <div style={{ fontSize: 12, color: "var(--acc)", fontWeight: 800 }}>✓ Claimed</div>}
        </div>
      </div>
    </div>
  );
};

// Profile avatar
const Avatar = ({ name, color, size = 56, fontSize = 22 }) => {
  const initials = (name || "F").split(" ").map(s => s[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div style={{ width: size, height: size, borderRadius: size/2, background: color, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize, fontWeight: 800, fontFamily: "'Bricolage Grotesque', sans-serif" }}>
      {initials}
    </div>
  );
};

const BadgeTile = ({ badge, earned, onClick }) => (
  <button onClick={onClick} aria-label={`${badge.nm} badge — ${earned ? "earned" : "locked"} — ${badge.desc}`} style={{ background: earned ? "var(--acd)" : "var(--s2)", border: `1.5px solid ${earned ? "var(--acc)" : "var(--b2)"}`, borderRadius: 14, padding: "12px 8px", textAlign: "center", cursor: "pointer", fontFamily: "inherit", color: "inherit", transition: "all .2s", opacity: earned ? 1 : 0.5, position: "relative" }}>
    <div style={{ fontSize: 32, marginBottom: 4, filter: earned ? "none" : "grayscale(0.8)" }}>{badge.ic}</div>
    <div style={{ fontSize: 10, fontWeight: 700, color: earned ? "var(--acc)" : "var(--t2)" }}>{badge.nm}</div>
    {!earned && <div style={{ position: "absolute", top: 4, right: 6, fontSize: 11, color: "var(--t3)" }}>🔒</div>}
  </button>
);

// ═══════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════
export default function Ujas() {
  const [phase, setPhase] = useState("onboard");
  const [obStep, setObStep] = useState(0);
  const [dark, setDark] = useState(true);
  const [tab, setTab] = useState("today");
  const [habSub, setHabSub] = useState("today");
  const [friendSub, setFriendSub] = useState("list");
  const [friendId, setFriendId] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const [uName, setUName] = useState("");
  const [avColor, setAvColor] = useState(AV_COLORS[0]);
  const [connSrc, setConnSrc] = useState(null);
  const [habitLibrary, setHabitLibrary] = useState([...DEFAULT_HABS]);
  const [activeHabIds, setActiveHabIds] = useState([]);
  const [archivedHabIds, setArchivedHabIds] = useState([]);
  const [habProg, setHabProg] = useState({});
  const [buildMode, setBuildMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [newHab, setNewHab] = useState({ nm: "", ic: "💧", cat: "Custom", u: "", tgt: 1, freq: "daily", isCounter: false });
  const [mood, setMood] = useState(null);
  const [xp, setXP] = useState(0);
  const [streak, setStreak] = useState(1);
  const [longestStreak, setLongestStreak] = useState(1);
  const [restDay, setRestDay] = useState(false);
  const [freezesUsed, setFreezesUsed] = useState(0);
  const [usedFreezeEver, setUsedFreezeEver] = useState(false);
  const [challengeProg, setChallengeProg] = useState({});
  const [completedChallenges, setCompletedChallenges] = useState([]);
  const [totalHabitsCompleted, setTotalHabitsCompleted] = useState(0);
  const [perfectDays, setPerfectDays] = useState(0);
  const [createdCustom, setCreatedCustom] = useState(false);
  const [friendsViewed, setFriendsViewed] = useState(0);
  const [earnedBadges, setEarnedBadges] = useState([]);
  const [joinDate, setJoinDate] = useState(null);
  const [timeline, setTimeline] = useState([]);

  const [xpPop, setXPPop] = useState({ show: false, amt: 0 });
  const [confetti, setConfetti] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showAddBlock, setShowAddBlock] = useState(false);
  const [newBlk, setNewBlk] = useState({ t: "", s: "09:00", e: "10:00", tp: "focus" });
  const [checkAnim, setCheckAnim] = useState(null);
  const [statRange, setStatRange] = useState("30d");
  const [undoToast, setUndoToast] = useState({ show: false, msg: "", action: null });
  const [badgeToast, setBadgeToast] = useState({ show: false, badge: null });
  const [showBadgeDetail, setShowBadgeDetail] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const undoTimer = useRef(null);
  const badgeQueue = useRef([]);

  const showUndo = (msg, action) => {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    setUndoToast({ show: true, msg, action });
    undoTimer.current = setTimeout(() => setUndoToast({ show: false, msg: "", action: null }), 5000);
  };

  const doUndo = () => {
    if (undoToast.action) undoToast.action();
    setUndoToast({ show: false, msg: "", action: null });
    if (undoTimer.current) clearTimeout(undoTimer.current);
  };

  // Persistent storage — save state
  useEffect(() => {
    if (phase !== "app") return;
    const save = async () => {
      try {
        await window.storage?.set("ujas_state", JSON.stringify({
          uName, avColor, connSrc, habitLibrary, activeHabIds, archivedHabIds, habProg,
          mood, xp, streak, longestStreak, restDay, freezesUsed, usedFreezeEver,
          completedChallenges, totalHabitsCompleted, perfectDays, createdCustom,
          friendsViewed, earnedBadges, joinDate, timeline, dark
        }));
      } catch (e) { /* silent */ }
    };
    save();
  }, [phase, uName, avColor, connSrc, habitLibrary, activeHabIds, archivedHabIds, habProg, mood, xp, streak, longestStreak, restDay, freezesUsed, usedFreezeEver, completedChallenges, totalHabitsCompleted, perfectDays, createdCustom, friendsViewed, earnedBadges, joinDate, timeline, dark]);

  // Persistent storage — load on mount
  useEffect(() => {
    const load = async () => {
      try {
        const result = await window.storage?.get("ujas_state");
        if (result?.value) {
          const s = JSON.parse(result.value);
          if (s.uName) {
            setUName(s.uName); setAvColor(s.avColor || AV_COLORS[0]); setConnSrc(s.connSrc);
            setHabitLibrary(s.habitLibrary || [...DEFAULT_HABS]);
            setActiveHabIds(s.activeHabIds || []); setArchivedHabIds(s.archivedHabIds || []);
            setHabProg(s.habProg || {}); setMood(s.mood); setXP(s.xp || 0);
            setStreak(s.streak || 1); setLongestStreak(s.longestStreak || 1);
            setRestDay(s.restDay || false); setFreezesUsed(s.freezesUsed || 0);
            setUsedFreezeEver(s.usedFreezeEver || false);
            setCompletedChallenges(s.completedChallenges || []);
            setTotalHabitsCompleted(s.totalHabitsCompleted || 0);
            setPerfectDays(s.perfectDays || 0); setCreatedCustom(s.createdCustom || false);
            setFriendsViewed(s.friendsViewed || 0); setEarnedBadges(s.earnedBadges || []);
            setJoinDate(s.joinDate); setTimeline(s.timeline || []);
            if (typeof s.dark === "boolean") setDark(s.dark);
            setPhase("app");
          }
        }
      } catch (e) { /* silent */ }
    };
    load();
  }, []);

  useEffect(() => {
    document.body.style.overflow = (showPrivacy || showAddBlock || showDeleteConfirm) ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [showPrivacy, showAddBlock, showDeleteConfirm]);

  const allData = useMemo(() => genData(90), []);
  const today = allData[allData.length - 1];
  const last7 = allData.slice(-7);
  const [sched, setSched] = useState(null);

  useEffect(() => {
    if (!sched) setSched([...today.sched]);
  }, [today, sched]);

  const myHabs = activeHabIds.map(id => habitLibrary.find(h => h.id === id)).filter(Boolean);
  const gp = id => habProg[id] || 0;
  const isDoneH = h => gp(h.id) >= h.tgt;
  const doneN = myHabs.filter(isDoneH).length;
  const level = lvl(xp);
  const totalFreezes = maxFreezes(level);
  const freezesLeft = totalFreezes - freezesUsed;

  // Compute health stats from data for badge criteria
  const healthStats = useMemo(() => {
    const goodSleepDays = allData.filter(d => d.sleep.score >= 80).length;
    const bigStepDays = allData.filter(d => d.move.steps >= 10000).length;
    const meditateDays = allData.filter(d => (d.habs?.meditate || 0) >= 10).length;
    return { goodSleepDays, bigStepDays, meditateDays };
  }, [allData]);

  // Check badge unlocks
  const checkBadges = useCallback(() => {
    const stats = {
      streak, longestStreak,
      totalHabits: totalHabitsCompleted,
      perfectDays,
      goodSleepDays: healthStats.goodSleepDays,
      bigStepDays: healthStats.bigStepDays,
      meditateDays: healthStats.meditateDays,
      onboarded: phase === "app",
      createdCustom,
      friendsViewed,
      usedFreeze: usedFreezeEver
    };
    const newlyEarned = [];
    BADGES.forEach(b => {
      if (!earnedBadges.includes(b.id) && b.crit(stats)) {
        newlyEarned.push(b);
      }
    });
    if (newlyEarned.length > 0) {
      setEarnedBadges(p => [...p, ...newlyEarned.map(b => b.id)]);
      setTimeline(t => [...t, ...newlyEarned.map(b => ({ date: new Date().toISOString(), type: "badge", text: `Earned ${b.nm} badge`, ic: b.ic }))]);
      badgeQueue.current.push(...newlyEarned);
      if (!badgeToast.show) {
        const next = badgeQueue.current.shift();
        if (next) setBadgeToast({ show: true, badge: next });
      }
    }
  }, [streak, longestStreak, totalHabitsCompleted, perfectDays, healthStats, phase, createdCustom, friendsViewed, usedFreezeEver, earnedBadges, badgeToast.show]);

  useEffect(() => { checkBadges(); }, [streak, totalHabitsCompleted, perfectDays, createdCustom, friendsViewed, usedFreezeEver, phase]);

  const closeBadgeToast = () => {
    setBadgeToast({ show: false, badge: null });
    setTimeout(() => {
      const next = badgeQueue.current.shift();
      if (next) setBadgeToast({ show: true, badge: next });
    }, 400);
  };

  const weeklyChallenges = useMemo(
    () => genChallenges(allData, activeHabIds, habitLibrary),
    [allData, activeHabIds, habitLibrary]
  );

  useEffect(() => {
    const prog = {};
    weeklyChallenges.forEach(ch => {
      const l7 = allData.slice(-7);
      let c = 0;
      l7.forEach(d => {
        if (ch.type === "steps" && d.move.steps >= ch.threshold) c++;
        if (ch.type === "sleep" && d.sleep.score >= ch.threshold) c++;
        if (ch.type === "screen" && d.screen.total <= ch.threshold) c++;
        if (ch.type === "habit" && ch.habitId && (d.habs[ch.habitId] || 0) >= (habitLibrary.find(h => h.id === ch.habitId)?.tgt || 1)) c++;
      });
      prog[ch.id] = c;
    });
    setChallengeProg(prog);
  }, [weeklyChallenges, allData, habitLibrary]);

  const popXP = useCallback(a => {
    setXPPop({ show: true, amt: a });
    setTimeout(() => setXPPop({ show: false, amt: 0 }), 1300);
  }, []);

  const earnXP = useCallback(a => {
    setXP(x => x + a);
    popXP(a);
  }, [popXP]);

  const doHab = h => {
    const c = gp(h.id);
    if (c >= h.tgt) return;
    const n = h.u ? Math.min(c + 1, h.tgt) : h.tgt;
    setHabProg(p => ({ ...p, [h.id]: n }));
    setCheckAnim(h.id);
    setTimeout(() => setCheckAnim(null), 500);
    if (n >= h.tgt) {
      earnXP(15);
      setTotalHabitsCompleted(t => t + 1);
      if (doneN + 1 === myHabs.length) {
        setTimeout(() => { setConfetti(true); earnXP(50); setPerfectDays(p => p + 1); }, 250);
        setTimeout(() => setConfetti(false), 3200);
      }
    }
  };

  const undoHab = h => {
    const c = gp(h.id);
    if (c > 0) {
      const wasComplete = c >= h.tgt;
      setHabProg(p => ({ ...p, [h.id]: h.u ? c - 1 : 0 }));
      if (wasComplete) setTotalHabitsCompleted(t => Math.max(0, t - 1));
    }
  };

  const addCustomHabit = () => {
    if (!newHab.nm.trim()) return;
    const id = "c_" + Date.now();
    const hab = {
      id,
      nm: newHab.nm.trim(),
      ic: newHab.ic,
      cat: newHab.cat,
      u: newHab.isCounter ? newHab.u || "times" : null,
      tgt: newHab.isCounter ? Math.max(1, parseInt(newHab.tgt) || 1) : 1,
      freq: newHab.freq,
      custom: true
    };
    setHabitLibrary(p => [...p, hab]);
    if (activeHabIds.length < 10) setActiveHabIds(p => [...p, id]);
    setCreatedCustom(true);
    setTimeline(t => [...t, { date: new Date().toISOString(), type: "milestone", text: `Created "${hab.nm}"`, ic: hab.ic }]);
    setNewHab({ nm: "", ic: "💧", cat: "Custom", u: "", tgt: 1, freq: "daily", isCounter: false });
    setBuildMode(false);
  };

  const saveEditHabit = () => {
    if (!newHab.nm.trim() || !editId) return;
    setHabitLibrary(p => p.map(h => h.id === editId ? {
      ...h,
      nm: newHab.nm.trim(),
      ic: newHab.ic,
      cat: newHab.cat,
      u: newHab.isCounter ? newHab.u || "times" : null,
      tgt: newHab.isCounter ? Math.max(1, parseInt(newHab.tgt) || 1) : 1,
      freq: newHab.freq
    } : h));
    setEditId(null);
    setNewHab({ nm: "", ic: "💧", cat: "Custom", u: "", tgt: 1, freq: "daily", isCounter: false });
    setBuildMode(false);
  };

  const archiveHabit = id => {
    const h = habitLibrary.find(x => x.id === id);
    setActiveHabIds(p => p.filter(x => x !== id));
    setArchivedHabIds(p => [...p, id]);
    showUndo(`${h?.nm || "Habit"} archived`, () => {
      setArchivedHabIds(p => p.filter(x => x !== id));
      setActiveHabIds(p => [...p, id]);
    });
  };

  const deleteHabit = id => {
    const h = habitLibrary.find(x => x.id === id);
    const wasActive = activeHabIds.includes(id);
    setActiveHabIds(p => p.filter(x => x !== id));
    setHabitLibrary(p => p.filter(x => x.id !== id));
    showUndo(`${h?.nm || "Habit"} deleted`, () => {
      if (h) setHabitLibrary(p => [...p, h]);
      if (wasActive) setActiveHabIds(p => [...p, id]);
    });
    setBuildMode(false);
    setEditId(null);
  };

  const restoreHabit = id => {
    if (activeHabIds.length >= 10) return;
    setArchivedHabIds(p => p.filter(x => x !== id));
    setActiveHabIds(p => [...p, id]);
  };

  const toggleHabActive = id => {
    if (activeHabIds.includes(id)) setActiveHabIds(p => p.filter(x => x !== id));
    else if (activeHabIds.length < 10) setActiveHabIds(p => [...p, id]);
  };

  const moveHab = (idx, dir) => {
    const to = idx + dir;
    if (to < 0 || to >= activeHabIds.length) return;
    setActiveHabIds(p => {
      const a = [...p];
      [a[idx], a[to]] = [a[to], a[idx]];
      return a;
    });
  };

  const useFreeze = () => {
    if (freezesLeft <= 0) return;
    setFreezesUsed(f => f + 1);
    setRestDay(true);
    setUsedFreezeEver(true);
  };

  const cancelRest = () => {
    setRestDay(false);
    setFreezesUsed(f => Math.max(0, f - 1));
  };

  const claimChallenge = chId => {
    const ch = weeklyChallenges.find(c => c.id === chId);
    if (!ch || (challengeProg[chId] || 0) < ch.target || completedChallenges.includes(chId)) return;
    setCompletedChallenges(p => [...p, chId]);
    earnXP(ch.xp);
    setTimeline(t => [...t, { date: new Date().toISOString(), type: "challenge", text: `Won "${ch.title}"`, ic: ch.ic }]);
  };

  const viewFriend = id => {
    setFriendId(id);
    setFriendSub("profile");
    setFriendsViewed(v => v + 1);
  };

  const deleteAllData = async () => {
    try { await window.storage?.delete("ujas_state"); } catch (e) {}
    window.location.reload();
  };

  const rangeData = useMemo(() => {
    const n = { "7d": 7, "30d": 30, "90d": 90, "all": 90 }[statRange] || 30;
    return allData.slice(-n);
  }, [allData, statRange]);

  const habStats = useCallback((hid, data) => {
    const h = habitLibrary.find(x => x.id === hid);
    if (!h) return { rate: 0, completed: 0, total: 0, streak: 0, best: 0 };
    let comp = 0, cur = 0, best = 0;
    data.forEach(d => {
      const v = d.habs[hid] || 0;
      if (v >= h.tgt) { comp++; cur++; if (cur > best) best = cur; }
      else cur = 0;
    });
    return {
      rate: data.length ? Math.round(comp / data.length * 100) : 0,
      completed: comp,
      total: data.length,
      streak: cur,
      best
    };
  }, [habitLibrary]);

  const weekAvg = useMemo(() => ({
    sleep: Math.round(last7.reduce((s, d) => s + d.sleep.dur, 0) / 7),
    steps: Math.round(last7.reduce((s, d) => s + d.move.steps, 0) / 7),
    screen: Math.round(last7.reduce((s, d) => s + d.screen.total, 0) / 7)
  }), [last7]);

  const readout = useMemo(() => {
    const hrs = (today.sleep.dur / 60).toFixed(1);
    if (today.sleep.score < 55) return `You slept ${hrs}h — below average. A lighter schedule would help today.`;
    if (today.screen.total > weekAvg.screen + 30) return `Screen time is ${Math.round(today.screen.total - weekAvg.screen)} min above usual. A device-free hour could help.`;
    if (doneN >= myHabs.length - 1 && myHabs.length > 0) return `Almost all habits done, ${hrs}h of sleep backing you up. Real momentum.`;
    return `${hrs}h of sleep, ${today.move.steps.toLocaleString()} steps. You're right where you need to be.`;
  }, [today, weekAvg, doneN, myHabs.length]);

  const switchTab = t => {
    if (t === tab) return;
    setTab(t);
    setExpanded(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const tpC = {
    focus: { bg: "var(--focus-bg)", bd: "var(--focus-bd)" },
    meeting: { bg: "var(--meet-bg)", bd: "var(--meet-bd)" },
    rest: { bg: "var(--rest-bg)", bd: "var(--rest-bd)" },
    workout: { bg: "var(--work-bg)", bd: "var(--work-bd)" },
    personal: { bg: "var(--pers-bg)", bd: "var(--pers-bd)" }
  };

  const th = dark ? {
    "--bg": "#0E1210", "--s1": "#151C18", "--s2": "#1C2420", "--s3": "#242D28",
    "--t1": "#E8EDE9", "--t2": "#8FA396", "--t3": "#5A6E62",
    "--b1": "#2E3B34", "--b2": "#253029", "--b3": "#1A231E",
    "--acc": "#5EC6A4", "--acd": "#5EC6A418", "--acl": "#7ED8BA",
    "--warn": "#E0A458", "--err": "#D4736A", "--info": "#2A8F9E",
    "--rdout": "#132119", "--shield-bg": "#152A1F", "--shield-bd": "#1E3D2D", "--shield-tx": "#5EC6A4",
    "--focus-bg": "#5EC6A410", "--focus-bd": "#5EC6A4",
    "--meet-bg": "#E0A45810", "--meet-bd": "#E0A458",
    "--rest-bg": "#2A8F9E10", "--rest-bd": "#2A8F9E",
    "--work-bg": "#7B8FBD10", "--work-bd": "#7B8FBD",
    "--pers-bg": "#D4736A10", "--pers-bd": "#D4736A",
    "--coral": "#E88B6A", "--gold": "#F7C97E"
  } : {
    "--bg": "#F4F5F0", "--s1": "#FAFBF7", "--s2": "#EEF0EA", "--s3": "#E3E6DE",
    "--t1": "#1A2420", "--t2": "#506258", "--t3": "#8A9B92",
    "--b1": "#D4DCD6", "--b2": "#DEE4DC", "--b3": "#E8ECE6",
    "--acc": "#3AAA82", "--acd": "#3AAA8214", "--acl": "#2C8A68",
    "--warn": "#C4873A", "--err": "#B85A4F", "--info": "#1E7A88",
    "--rdout": "#E6F2EC", "--shield-bg": "#E2F1E8", "--shield-bd": "#BDE0CC", "--shield-tx": "#2B7A5A",
    "--focus-bg": "#3AAA820E", "--focus-bd": "#3AAA82",
    "--meet-bg": "#C4873A0E", "--meet-bd": "#C4873A",
    "--rest-bg": "#1E7A880E", "--rest-bd": "#1E7A88",
    "--work-bg": "#7B8FBD0E", "--work-bd": "#7B8FBD",
    "--pers-bg": "#B85A4F0E", "--pers-bd": "#B85A4F",
    "--coral": "#C4663A", "--gold": "#D4963A"
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,700;12..96,800&family=Instrument+Serif:ital@0;1&display=swap');
    *{margin:0;padding:0;box-sizing:border-box}
    @keyframes fu{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    @keyframes pop{0%{transform:scale(1)}40%{transform:scale(1.2)}100%{transform:scale(1)}}
    @keyframes popIn{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.05)}100%{transform:scale(1);opacity:1}}
    @keyframes sr{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
    @keyframes cfall{0%{transform:translateY(-10px) rotate(0);opacity:1}100%{transform:translateY(100vh) rotate(720deg);opacity:0}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
    @keyframes glow{0%,100%{box-shadow:0 0 6px var(--acc)}50%{box-shadow:0 0 24px var(--acc)}}
    @keyframes bigPulse{0%,100%{transform:scale(1);box-shadow:0 4px 16px rgba(94,198,164,.3)}50%{transform:scale(1.02);box-shadow:0 6px 24px rgba(94,198,164,.5)}}
    .R{font-family:'Bricolage Grotesque',sans-serif;min-height:100vh;transition:background .3s,color .25s}
    .R h1,.R h2,.R h3{font-family:'Instrument Serif',Georgia,serif;font-weight:400}
    .B{background:none;border:none;cursor:pointer;color:inherit;font:inherit}
    .C{background:var(--s1);border:1px solid var(--b2);border-radius:16px;padding:16px;transition:all .2s;position:relative;overflow:hidden}
    .C:hover{transform:translateY(-1px)}
    .C.on{border-color:var(--acc);background:var(--acd)}
    .bg{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:16px;font-size:11px;font-weight:700}
    .xb{height:5px;border-radius:3px;background:var(--b3);overflow:hidden}
    .xf{height:100%;border-radius:3px;background:var(--acc);transition:width .8s cubic-bezier(.34,1.56,.64,1)}
    .mg{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    @media(max-width:460px){.mg{grid-template-columns:1fr}}
    .mo{position:fixed;inset:0;background:#000a;z-index:200;display:flex;align-items:flex-end;justify-content:center;animation:fu .2s ease}
    .ms{background:var(--s1);border-radius:22px 22px 0 0;padding:22px 18px 36px;max-width:480px;width:100%;max-height:85vh;overflow-y:auto}
    .hb{transition:all .15s ease}
    .hb:active{transform:scale(.93)}
    .ob{background:var(--s1);border:1px solid var(--b2);border-radius:22px;padding:28px 22px;text-align:center;animation:popIn .45s cubic-bezier(.34,1.56,.64,1)}
    input,select{font-family:inherit;font-size:14px;padding:10px 14px;border-radius:12px;border:1px solid var(--b2);background:var(--s2);color:var(--t1);outline:none;width:100%}
    input:focus,select:focus{border-color:var(--acc);outline:2px solid var(--acc);outline-offset:1px}
    select{appearance:none}
    .seg{display:flex;background:var(--s2);border-radius:12px;padding:3px;gap:2px}
    .seg button{flex:1;padding:8px 0;border-radius:10px;font-size:11px;font-weight:600;transition:all .2s;min-height:44px}
    .seg button.on{background:var(--acc);color:#fff}
    .seg button:not(.on){background:transparent;color:var(--t2)}
    .sub{animation:fu .25s ease}
    .freeze-orb{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;transition:all .3s}
    .freeze-orb.avail{background:var(--info);color:#fff;box-shadow:0 0 8px var(--info)}
    .freeze-orb.used{background:var(--b3);color:var(--t3);opacity:.4}
    .stat-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
    @media(max-width:380px){.stat-grid{grid-template-columns:1fr 1fr}}
    .badge-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
    @media(max-width:380px){.badge-grid{grid-template-columns:repeat(3,1fr)}}
  `;

  // ═══════════════════════════════════════════════════════════════
  // ONBOARDING
  // ═══════════════════════════════════════════════════════════════
  if (phase === "onboard") {
    return (
      <div className="R" style={{ ...th, background: "var(--bg)", color: "var(--t1)", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: 16 }}>
        <style>{css}</style>
        <XPPop amt={xpPop.amt} show={xpPop.show} />
        <div style={{ maxWidth: 400, width: "100%" }}>
          {obStep === 0 && (
            <div className="ob">
              <img src="/icons/logo-full.png" alt="Ujas logo" style={{ width: 160, height: "auto", marginBottom: 12, borderRadius: 20 }} />
              <h1 style={{ fontSize: 30, fontStyle: "italic", marginBottom: 2 }}>Ujas</h1>
              <p style={{ fontSize: 12, color: "var(--acc)", fontWeight: 700, letterSpacing: ".06em", marginBottom: 16 }}>DEVELOP YOUR INNER DAWN</p>
              <p style={{ fontSize: 14, color: "var(--t2)", lineHeight: 1.6, marginBottom: 22 }}>Your health signals, habits, and daily plan — one calm place.<br />Takes 2 minutes. Changes everything.</p>
              <input value={uName} onChange={e => setUName(e.target.value)} placeholder="Your name (optional)" aria-label="Your name" style={{ textAlign: "center", marginBottom: 8, fontSize: 15 }} autoFocus />
              <button className="B" onClick={() => { if (!uName.trim()) setUName("Friend"); setObStep(1); }} aria-label="Continue to next step" style={{ width: "100%", padding: "14px", borderRadius: 14, background: "var(--acc)", color: "#fff", fontSize: 15, fontWeight: 800, animation: "glow 2s ease-in-out infinite", minHeight: 48 }}>
                {uName.trim() ? `Let's go, ${uName.trim()}` : "Let's begin"}
              </button>
              <div style={{ marginTop: 16, fontSize: 11, color: "var(--t3)" }}>No account needed. Data stays on your device.</div>
            </div>
          )}
          {obStep === 1 && (
            <div className="ob">
              <div style={{ fontSize: 11, color: "var(--t3)", marginBottom: 6, fontWeight: 700, letterSpacing: ".08em" }}>STEP 1 OF 4</div>
              <h2 style={{ fontSize: 20, fontStyle: "italic", marginBottom: 6 }}>Connect health data</h2>
              <p style={{ fontSize: 12, color: "var(--t2)", marginBottom: 16, lineHeight: 1.5 }}>Native app reads from your device. <strong>Web demo uses sample data</strong> — full sync ships with the mobile app.</p>
              {[{ id: "samsung", nm: "Samsung Health", ic: "💚" }, { id: "apple", nm: "Apple Health", ic: "❤️" }, { id: "google", nm: "Google Health Connect", ic: "💙" }].map(s => (
                <button key={s.id} className="B" onClick={() => setConnSrc(s.id)} aria-label={`Connect ${s.nm}`} aria-pressed={connSrc === s.id} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "12px 14px", borderRadius: 14, border: `1.5px solid ${connSrc === s.id ? "var(--acc)" : "var(--b2)"}`, background: connSrc === s.id ? "var(--acd)" : "var(--s2)", marginBottom: 8, textAlign: "left", minHeight: 48 }}>
                  <span style={{ fontSize: 24 }}>{s.ic}</span>
                  <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{s.nm}</span>
                  {connSrc === s.id && <span style={{ color: "var(--acc)", fontWeight: 800 }}>✓</span>}
                </button>
              ))}
              <button className="B" onClick={() => setObStep(2)} style={{ width: "100%", padding: "14px", borderRadius: 14, background: connSrc ? "var(--acc)" : "var(--s2)", color: connSrc ? "#fff" : "var(--t3)", fontSize: 15, fontWeight: 800, marginTop: 8, minHeight: 48 }}>
                {connSrc ? "Continue" : "Skip"}
              </button>
            </div>
          )}
          {obStep === 2 && (
            <div className="ob" style={{ textAlign: "left" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "var(--t3)", marginBottom: 6, fontWeight: 700, letterSpacing: ".08em" }}>STEP 2 OF 4</div>
                <h2 style={{ fontSize: 20, fontStyle: "italic", marginBottom: 4 }}>Pick 3–10 habits</h2>
                <p style={{ fontSize: 13, color: "var(--t2)", marginBottom: 14 }}>You can create custom ones later.</p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {DEFAULT_HABS.map(h => {
                  const sel = activeHabIds.includes(h.id);
                  return (
                    <button key={h.id} className="B hb" onClick={() => toggleHabActive(h.id)} aria-pressed={sel} aria-label={`${sel ? "Remove" : "Add"} ${h.nm}`} style={{ padding: "8px 14px", borderRadius: 10, fontSize: 12, fontWeight: sel ? 700 : 500, background: sel ? "var(--acd)" : "var(--s2)", border: `1.5px solid ${sel ? "var(--acc)" : "transparent"}`, color: sel ? "var(--acc)" : "var(--t1)", minHeight: 40 }}>
                      {h.ic} {h.nm}
                    </button>
                  );
                })}
              </div>
              <div style={{ textAlign: "center", marginTop: 12, fontSize: 12, color: activeHabIds.length >= 3 ? "var(--acc)" : "var(--t3)", fontWeight: 700 }}>
                {activeHabIds.length}/10 selected {activeHabIds.length < 3 ? "(need 3+)" : "✓"}
              </div>
              <button className="B" onClick={() => setObStep(3)} disabled={activeHabIds.length < 3} style={{ width: "100%", padding: "14px", borderRadius: 14, background: activeHabIds.length >= 3 ? "var(--acc)" : "var(--s2)", color: activeHabIds.length >= 3 ? "#fff" : "var(--t3)", fontSize: 15, fontWeight: 800, marginTop: 10, opacity: activeHabIds.length >= 3 ? 1 : 0.5, minHeight: 48 }}>
                Continue
              </button>
            </div>
          )}
          {obStep === 3 && (
            <div className="ob">
              <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--shield-bg)", border: "2px solid var(--shield-bd)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--shield-tx)" strokeWidth="2.5" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              </div>
              <div style={{ fontSize: 11, color: "var(--t3)", marginBottom: 6, fontWeight: 700, letterSpacing: ".08em" }}>STEP 3 OF 4</div>
              <h2 style={{ fontSize: 20, fontStyle: "italic", marginBottom: 14 }}>Your privacy promise</h2>
              <div style={{ textAlign: "left" }}>
                {[["🔒", "Data stays on your device"], ["👁️", "Friends see streaks, never health data"], ["🚫", "No ads, no tracking"], ["🗑️", "Delete everything anytime"]].map(([ic, t], i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: i < 3 ? "1px solid var(--b3)" : "none", fontSize: 13 }}>
                    <span style={{ fontSize: 18 }}>{ic}</span>{t}
                  </div>
                ))}
              </div>
              <button className="B" onClick={() => setObStep(4)} style={{ width: "100%", padding: "14px", borderRadius: 14, background: "var(--acc)", color: "#fff", fontSize: 15, fontWeight: 800, marginTop: 16, minHeight: 48 }}>
                I agree — next step
              </button>
            </div>
          )}
          {obStep === 4 && (
            <div className="ob">
              <div style={{ fontSize: 48, marginBottom: 10 }}>🎯</div>
              <h2 style={{ fontSize: 22, fontStyle: "italic", marginBottom: 8 }}>Your first check-in</h2>
              <div style={{ background: "var(--rdout)", border: "1px solid var(--b2)", borderRadius: 14, padding: "12px 16px", marginBottom: 18, fontSize: 14, lineHeight: 1.6, textAlign: "left" }}>
                {connSrc ? `Welcome ${uName}! Sample shows: ${(today.sleep.dur / 60).toFixed(1)}h of sleep, score ${today.sleep.score}/100. ${today.sleep.score >= 70 ? "Solid foundation." : "A lighter schedule might help."}` : `Welcome ${uName}! Connect a health source for personalized insights. For now, let's build habits.`}
              </div>
              <p style={{ fontSize: 13, color: "var(--t2)", marginBottom: 14 }}>Tap to complete your first habit:</p>
              <button className="B hb" onClick={() => {
                const f = activeHabIds[0];
                const h = habitLibrary.find(x => x.id === f);
                if (h) {
                  setHabProg(p => ({ ...p, [f]: h.tgt }));
                  setXP(15);
                  popXP(15);
                  setTotalHabitsCompleted(1);
                  setJoinDate(new Date().toISOString());
                  setTimeline([{ date: new Date().toISOString(), type: "milestone", text: "Joined Ujas", ic: "✨" }]);
                  setTimeout(() => setPhase("app"), 900);
                }
              }} aria-label={`Complete ${habitLibrary.find(x => x.id === activeHabIds[0])?.nm} and enter the app`} style={{ width: "100%", padding: "18px", borderRadius: 16, background: "linear-gradient(135deg,var(--acc),var(--acl))", color: "#fff", fontSize: 16, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, minHeight: 60, animation: "bigPulse 2s ease-in-out infinite", border: "none" }}>
                <span style={{ fontSize: 24 }}>{habitLibrary.find(x => x.id === activeHabIds[0])?.ic}</span>
                <span>{habitLibrary.find(x => x.id === activeHabIds[0])?.nm}</span>
                <span style={{ fontSize: 12, fontWeight: 800, background: "rgba(255,255,255,0.25)", padding: "3px 10px", borderRadius: 10 }}>+15 XP</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // MAIN APP
  // ═══════════════════════════════════════════════════════════════
  return (
    <div className="R" style={{ ...th, background: "var(--bg)", color: "var(--t1)" }}>
      <style>{css}</style>
      <XPPop amt={xpPop.amt} show={xpPop.show} />
      <Confetti on={confetti} />
      <UndoToast msg={undoToast.msg} onUndo={doUndo} show={undoToast.show} />
      <BadgeUnlockToast badge={badgeToast.badge} show={badgeToast.show} onClose={closeBadgeToast} />

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "0 14px 105px" }}>
        {/* HEADER */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0 6px" }}>
          <div>
            <h1 style={{ fontSize: 24, fontStyle: "italic", display: "flex", alignItems: "center", gap: 8 }}>
              <img src="/icons/icon-192.png" alt="Ujas" style={{ width: 28, height: 28, borderRadius: 7 }} />
              Ujas
            </h1>
            <div style={{ fontSize: 10, color: "var(--t3)", fontFamily: "'Bricolage Grotesque'" }}>{new Date().toLocaleDateString("en-CA", { weekday: "long", month: "short", day: "numeric" })}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div className="bg" style={{ background: "linear-gradient(135deg,var(--gold),var(--coral))", color: "#fff", fontSize: 10 }} aria-label={`Level ${level}, ${xp} XP`}>⚡ Lv{level}</div>
            <div className="bg" style={{ background: "#E88B6A12", border: "1px solid #E88B6A20", color: "var(--coral)", fontSize: 10 }} aria-label={`${streak} day streak`}>🔥 {streak}</div>
            <button className="B" onClick={() => setDark(!dark)} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} style={{ width: 30, height: 30, borderRadius: 9, border: "1px solid var(--b2)", background: "var(--s1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>
              {dark ? "☀️" : "🌙"}
            </button>
          </div>
        </div>

        <div style={{ marginBottom: 10 }}>
          <div className="xb" role="progressbar" aria-valuenow={Math.round(xpPct(xp) * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className="xf" style={{ width: `${xpPct(xp) * 100}%` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "var(--t3)", marginTop: 2 }}>
            <span>Level {level}</span>
            <span>{xpLeft(xp)} XP to Lv{level + 1}</span>
          </div>
        </div>

        {/* ═══ TODAY ═══ */}
        {tab === "today" && (
          <div className="sub">
            <div style={{ background: "var(--rdout)", border: "1px solid var(--b2)", borderRadius: 16, padding: "14px 16px", marginBottom: 12, display: "flex", gap: 10, alignItems: "flex-start" }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--acc)", marginTop: 6, flexShrink: 0, animation: "pulse 2s infinite" }} />
              <div>
                <div style={{ fontSize: 12, color: "var(--t2)", marginBottom: 3 }}>Good {timeGreet()}, {uName}</div>
                <div style={{ fontSize: 13, lineHeight: 1.6 }}>{readout}</div>
              </div>
            </div>
            {!mood ? (
              <div className="C" style={{ marginBottom: 12, textAlign: "center" }}>
                <div style={{ fontSize: 12, color: "var(--t2)", marginBottom: 8 }}>How are you right now?</div>
                <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
                  {MOODS.map(m => (
                    <button key={m.id} className="B hb" onClick={() => { setMood(m.id); earnXP(5); }} aria-label={`Feeling ${m.lb}`} style={{ fontSize: 28, padding: 8, borderRadius: 12, border: "1px solid var(--b2)", background: "var(--s2)", minWidth: 44, minHeight: 44 }}>
                      {m.em}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 14px", background: "var(--s1)", border: "1px solid var(--b2)", borderRadius: 12, marginBottom: 12, fontSize: 12 }}>
                <span style={{ color: "var(--t2)" }}>{MOODS.find(m => m.id === mood)?.em} {MOODS.find(m => m.id === mood)?.lb}</span>
                <button className="B" onClick={() => setMood(null)} aria-label="Change mood" style={{ fontSize: 11, color: "var(--acc)", fontWeight: 700, minHeight: 44, display: "flex", alignItems: "center" }}>Change</button>
              </div>
            )}
            <div className="mg">
              {[
                { k: "sleep", ic: "🌙", lb: "Sleep", v: (today.sleep.dur / 60).toFixed(1), u: "hrs", c: "#2A8F9E", sp: d => d.sleep.score, dt: `Score ${today.sleep.score}` },
                { k: "steps", ic: "🏃", lb: "Steps", v: today.move.steps > 999 ? `${(today.move.steps / 1000).toFixed(1)}k` : today.move.steps, u: "steps", c: "#E88B6A", sp: d => d.move.steps, dt: `${today.move.active} active min` },
                { k: "habits", ic: "✅", lb: "Habits", v: `${doneN}/${myHabs.length}`, u: "done", c: "#5EC6A4", sp: d => { let c = 0; activeHabIds.forEach(hid => { const hab = habitLibrary.find(x => x.id === hid); if (hab && (d.habs[hid] || 0) >= hab.tgt) c++; }); return c; }, dt: doneN === myHabs.length && myHabs.length > 0 ? "All done!" : "In progress" },
                { k: "screen", ic: "📱", lb: "Screen", v: today.screen.total, u: "min", c: "#E0A458", sp: d => d.screen.total, dt: today.screen.total <= 180 ? "Under 3h" : "Over 3h" }
              ].map(m => (
                <button key={m.k} className={`B C ${expanded === m.k ? "on" : ""}`} onClick={() => setExpanded(expanded === m.k ? null : m.k)} aria-label={`${m.lb}: ${m.v} ${m.u}. ${m.dt}`} aria-expanded={expanded === m.k} style={{ textAlign: "left" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 5 }}>
                    <span style={{ fontSize: 11, color: "var(--t2)", fontWeight: 600 }}>{m.ic} {m.lb}</span>
                    <Spark data={last7.map(m.sp)} color={m.c} w={60} h={22} />
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                    <span style={{ fontSize: 28, fontWeight: 800, fontFeatureSettings: "'tnum' 1", lineHeight: 1 }}>{m.v}</span>
                    <span style={{ fontSize: 11, color: "var(--t2)" }}>{m.u}</span>
                  </div>
                  <div style={{ fontSize: 10, color: "var(--t3)", marginTop: 3 }}>{m.dt}</div>
                </button>
              ))}
            </div>

            {connSrc && (
              <div style={{ marginTop: 10, padding: "8px 14px", background: "var(--s2)", borderRadius: 10, fontSize: 11, color: "var(--t3)", display: "flex", alignItems: "center", gap: 6 }}>
                <span>💚</span> {connSrc === "samsung" ? "Samsung Health" : connSrc === "apple" ? "Apple Health" : "Health Connect"} <span style={{ color: "var(--warn)" }}>· demo data</span>
              </div>
            )}

            {weeklyChallenges.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>Weekly challenges</span>
                  <button className="B" onClick={() => { switchTab("habits"); setHabSub("challenges"); }} style={{ fontSize: 11, color: "var(--acc)", fontWeight: 700, minHeight: 44, display: "flex", alignItems: "center" }}>See all →</button>
                </div>
                {weeklyChallenges.slice(0, 2).map(ch => (
                  <ChallengeCard key={ch.id} ch={ch} prog={challengeProg[ch.id] || 0} isClaimed={completedChallenges.includes(ch.id)} onClaim={() => claimChallenge(ch.id)} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══ HABITS ═══ */}
        {tab === "habits" && (
          <div className="sub">
            <div className="seg" style={{ marginBottom: 12 }} role="tablist">
              {[{ id: "today", lb: "Today" }, { id: "stats", lb: "Stats" }, { id: "challenges", lb: "Challenges" }, { id: "builder", lb: "Builder" }].map(s => (
                <button key={s.id} className={`B ${habSub === s.id ? "on" : ""}`} onClick={() => setHabSub(s.id)} role="tab" aria-selected={habSub === s.id}>{s.lb}</button>
              ))}
            </div>

            {habSub === "today" && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div>
                    <h2 style={{ fontSize: 20, fontStyle: "italic" }}>My habits</h2>
                    <div style={{ fontSize: 11, color: "var(--t2)" }}>{doneN}/{myHabs.length} done · +{doneN * 15} XP</div>
                  </div>
                  <button className="B" onClick={() => setHabSub("builder")} aria-label="Create new habit" style={{ padding: "8px 14px", borderRadius: 10, background: "var(--acc)", color: "#fff", fontSize: 12, fontWeight: 800, minHeight: 44 }}>+ New</button>
                </div>

                <div className="C" style={{ marginBottom: 12, padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>🧊 Streak freezes</div>
                      <div style={{ fontSize: 11, color: "var(--t2)" }}>{freezesLeft} of {totalFreezes} available {freezesLeft === 0 ? "(empty)" : ""}</div>
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      {Array.from({ length: totalFreezes }).map((_, i) => (
                        <div key={i} className={`freeze-orb ${i < freezesLeft ? "avail" : "used"}`} aria-label={i < freezesLeft ? "Freeze available" : "Freeze used"}>{i < freezesLeft ? "🧊" : "·"}</div>
                      ))}
                    </div>
                  </div>
                  {!restDay ? (
                    <button className="B" onClick={useFreeze} disabled={freezesLeft <= 0} aria-label="Use a streak freeze for a rest day" style={{ marginTop: 10, width: "100%", padding: "12px", borderRadius: 12, background: freezesLeft > 0 ? "var(--info)" : "var(--b3)", color: freezesLeft > 0 ? "#fff" : "var(--t3)", fontSize: 13, fontWeight: 700, opacity: freezesLeft > 0 ? 1 : 0.5, minHeight: 44 }}>
                      😌 Use a freeze — take a rest day
                    </button>
                  ) : (
                    <div style={{ marginTop: 10, padding: "12px 14px", borderRadius: 12, background: "var(--acd)", border: "1px solid var(--acc)", textAlign: "center" }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--acc)" }}>😌 Rest day active</div>
                      <div style={{ fontSize: 11, color: "var(--t2)", marginTop: 2 }}>Your 🔥 {streak}-day streak is safe. Recovery is growth.</div>
                      <button className="B" onClick={cancelRest} aria-label="Cancel rest day" style={{ marginTop: 6, fontSize: 11, color: "var(--acc)", fontWeight: 700, textDecoration: "underline", minHeight: 44 }}>Cancel rest day</button>
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
                  <Ring pct={myHabs.length ? doneN / myHabs.length : 0} size={100} sw={7} color="var(--acc)">
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 26, fontWeight: 900, lineHeight: 1 }}>{doneN}</div>
                      <div style={{ fontSize: 9, color: "var(--t3)" }}>of {myHabs.length}</div>
                    </div>
                  </Ring>
                </div>

                {myHabs.length === 0 && (
                  <div className="C" style={{ textAlign: "center", padding: 28 }}>
                    <div style={{ fontSize: 36, marginBottom: 10 }}>🌱</div>
                    <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>Your habit garden is empty</div>
                    <div style={{ fontSize: 12, color: "var(--t2)", lineHeight: 1.5, marginBottom: 14 }}>What's the first seed you want to plant? Browse the library or design your own.</div>
                    <button className="B" onClick={() => setHabSub("builder")} style={{ padding: "12px 20px", borderRadius: 12, background: "var(--acc)", color: "#fff", fontSize: 13, fontWeight: 700 }}>Plant a habit →</button>
                  </div>
                )}

                {myHabs.map((h, i) => (
                  <HabitCard key={h.id} h={h} prog={gp(h.id)} isDone={isDoneH(h)} isAnim={checkAnim === h.id} isBool={!h.u} freqLabel={h.freq !== "daily" ? FREQ_OPTS.find(f => f.id === h.freq)?.lb : null} onDo={() => doHab(h)} onUndo={() => undoHab(h)} onMoveUp={() => moveHab(i, -1)} onMoveDown={() => moveHab(i, 1)} isFirst={i === 0} isLast={i === myHabs.length - 1} />
                ))}
                {myHabs.length > 0 && <div style={{ textAlign: "center", fontSize: 11, color: "var(--t3)", marginTop: 6 }}>Use ▲▼ to reorder · {activeHabIds.length}/10 active</div>}
              </>
            )}

            {habSub === "stats" && (() => {
              const sorted = activeHabIds.map(hid => ({ hid, ...habStats(hid, rangeData) })).sort((a, b) => b.rate - a.rate);
              const best = sorted[0];
              const worst = sorted[sorted.length - 1];
              const totalC = sorted.reduce((s, h) => s + h.completed, 0);
              const totalP = sorted.reduce((s, h) => s + h.total, 0);
              const overall = totalP ? Math.round(totalC / totalP * 100) : 0;
              if (sorted.length === 0) return (
                <div className="sub" style={{ textAlign: "center", padding: 28 }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>📊</div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Stats appear once you track</div>
                  <div style={{ fontSize: 12, color: "var(--t2)" }}>Add some habits and check them off to see patterns.</div>
                </div>
              );
              return (
                <div className="sub">
                  <h2 style={{ fontSize: 20, fontStyle: "italic", marginBottom: 4 }}>Stats</h2>
                  <div className="seg" style={{ marginBottom: 12 }} role="tablist">
                    {[{ id: "7d", lb: "7d" }, { id: "30d", lb: "30d" }, { id: "90d", lb: "90d" }, { id: "all", lb: "All" }].map(r => (
                      <button key={r.id} className={`B ${statRange === r.id ? "on" : ""}`} onClick={() => setStatRange(r.id)} role="tab" aria-selected={statRange === r.id}>{r.lb}</button>
                    ))}
                  </div>
                  <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
                    <Ring pct={overall / 100} size={90} sw={7} color="var(--acc)">
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 24, fontWeight: 900 }}>{overall}%</div>
                        <div style={{ fontSize: 9, color: "var(--t3)" }}>overall</div>
                      </div>
                    </Ring>
                  </div>
                  {best && worst && activeHabIds.length > 1 && (
                    <div className="mg" style={{ marginBottom: 14 }}>
                      <div className="C">
                        <div style={{ fontSize: 10, color: "var(--t3)", fontWeight: 700, marginBottom: 6 }}>🏆 BEST</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                          <span style={{ fontSize: 18 }}>{habitLibrary.find(h => h.id === best.hid)?.ic}</span>
                          <span style={{ fontSize: 12, fontWeight: 700 }}>{habitLibrary.find(h => h.id === best.hid)?.nm}</span>
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 900, color: "var(--acc)" }}>{best.rate}%</div>
                        <Bar pct={best.rate / 100} color="var(--acc)" />
                      </div>
                      <div className="C">
                        <div style={{ fontSize: 10, color: "var(--t3)", fontWeight: 700, marginBottom: 6 }}>💪 NEEDS WORK</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                          <span style={{ fontSize: 18 }}>{habitLibrary.find(h => h.id === worst.hid)?.ic}</span>
                          <span style={{ fontSize: 12, fontWeight: 700 }}>{habitLibrary.find(h => h.id === worst.hid)?.nm}</span>
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 900, color: "var(--warn)" }}>{worst.rate}%</div>
                        <Bar pct={worst.rate / 100} color="var(--warn)" />
                      </div>
                    </div>
                  )}
                  <div className="C">
                    {sorted.map((s, i) => {
                      const h = habitLibrary.find(x => x.id === s.hid);
                      if (!h) return null;
                      return (
                        <div key={s.hid} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: i < sorted.length - 1 ? "1px solid var(--b3)" : "none" }}>
                          <span style={{ fontSize: 18 }}>{h.ic}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{h.nm}</div>
                            <Bar pct={s.rate / 100} color={s.rate >= 70 ? "var(--acc)" : s.rate >= 40 ? "var(--warn)" : "var(--err)"} h={4} />
                          </div>
                          {s.streak > 0 && <span className="bg" style={{ background: "#E88B6A12", color: "var(--coral)", fontSize: 9 }}>🔥{s.streak}</span>}
                          <span style={{ fontSize: 12, fontWeight: 800, color: s.rate >= 70 ? "var(--acc)" : s.rate >= 40 ? "var(--warn)" : "var(--err)", minWidth: 32, textAlign: "right" }}>{s.rate}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {habSub === "challenges" && (
              <div className="sub">
                <h2 style={{ fontSize: 20, fontStyle: "italic", marginBottom: 4 }}>Weekly challenges</h2>
                <p style={{ fontSize: 11, color: "var(--t2)", marginBottom: 14 }}>Personalized to YOUR data · Resets every Monday</p>
                <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                  {[
                    { lb: "Active", n: weeklyChallenges.length - completedChallenges.length, c: "var(--coral)", ic: "⏳" },
                    { lb: "Completed", n: completedChallenges.length, c: "var(--acc)", ic: "✓" },
                    { lb: "XP earned", n: completedChallenges.reduce((s, id) => { const ch = weeklyChallenges.find(c => c.id === id); return s + (ch?.xp || 0); }, 0), c: "var(--gold)", ic: "⚡" }
                  ].map(s => (
                    <div key={s.lb} style={{ flex: 1, textAlign: "center", padding: "12px 8px", borderRadius: 12, background: "var(--s2)" }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: s.c }}>{s.ic} {s.n}</div>
                      <div style={{ fontSize: 10, color: "var(--t3)" }}>{s.lb}</div>
                    </div>
                  ))}
                </div>
                {weeklyChallenges.map(ch => (
                  <ChallengeCard key={ch.id} ch={ch} prog={challengeProg[ch.id] || 0} isClaimed={completedChallenges.includes(ch.id)} onClaim={() => claimChallenge(ch.id)} />
                ))}
                <div style={{ marginTop: 10, padding: "12px 16px", background: "var(--s2)", borderRadius: 14, fontSize: 12, color: "var(--t2)", lineHeight: 1.6 }}>
                  💡 Targets are set at ~70% achievable based on your last 14 days. New challenges every Monday.
                </div>
              </div>
            )}

            {habSub === "builder" && (
              <div className="sub">
                <h2 style={{ fontSize: 20, fontStyle: "italic", marginBottom: 4 }}>{buildMode ? (editId ? "Edit habit" : "Create a habit") : "Habit library"}</h2>
                <p style={{ fontSize: 11, color: "var(--t2)", marginBottom: 14 }}>{buildMode ? "Design your own habit" : `Browse, add, or create · ${activeHabIds.length}/10 active`}</p>
                {!buildMode ? (
                  <>
                    <button className="B" onClick={() => { setBuildMode(true); setEditId(null); setNewHab({ nm: "", ic: "💧", cat: "Custom", u: "", tgt: 1, freq: "daily", isCounter: false }); }} aria-label="Create a custom habit" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", padding: "14px", borderRadius: 14, border: "2px dashed var(--acc)", background: "var(--acd)", color: "var(--acc)", fontSize: 14, fontWeight: 700, marginBottom: 16, minHeight: 48 }}>
                      ＋ Create custom habit
                    </button>
                    {activeHabIds.length > 0 && (
                      <>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--t3)", marginBottom: 8 }}>ACTIVE ({activeHabIds.length}/10)</div>
                        {myHabs.map(h => (
                          <div key={h.id} className="C on" style={{ marginBottom: 6, padding: "12px 14px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <span style={{ fontSize: 20 }}>{h.ic}</span>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 13, fontWeight: 700 }}>{h.nm}</div>
                                <div style={{ fontSize: 10, color: "var(--t2)" }}>{h.u ? `${h.tgt} ${h.u}` : "Toggle"} · {FREQ_OPTS.find(f => f.id === h.freq)?.lb}</div>
                              </div>
                              <div style={{ display: "flex", gap: 6 }}>
                                {h.custom && (
                                  <button className="B" onClick={() => { setNewHab({ nm: h.nm, ic: h.ic, cat: h.cat, u: h.u || "", tgt: h.tgt, freq: h.freq, isCounter: !!h.u }); setEditId(h.id); setBuildMode(true); }} aria-label={`Edit ${h.nm}`} style={{ fontSize: 11, color: "var(--info)", fontWeight: 700, minHeight: 44, display: "flex", alignItems: "center" }}>Edit</button>
                                )}
                                <button className="B" onClick={() => archiveHabit(h.id)} aria-label={`Archive ${h.nm}`} style={{ fontSize: 11, color: "var(--warn)", fontWeight: 700, minHeight: 44, display: "flex", alignItems: "center" }}>Archive</button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                    {archivedHabIds.length > 0 && (
                      <>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--t3)", marginTop: 14, marginBottom: 8 }}>ARCHIVED</div>
                        {archivedHabIds.map(id => {
                          const h = habitLibrary.find(x => x.id === id);
                          if (!h) return null;
                          return (
                            <div key={id} className="C" style={{ marginBottom: 6, padding: "12px 14px", opacity: 0.6 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <span style={{ fontSize: 18 }}>{h.ic}</span>
                                <span style={{ flex: 1, fontSize: 13 }}>{h.nm}</span>
                                <button className="B" onClick={() => restoreHabit(id)} disabled={activeHabIds.length >= 10} aria-label={`Restore ${h.nm}`} style={{ fontSize: 11, color: "var(--acc)", fontWeight: 700, opacity: activeHabIds.length >= 10 ? 0.4 : 1, minHeight: 44, display: "flex", alignItems: "center" }}>Restore</button>
                              </div>
                            </div>
                          );
                        })}
                      </>
                    )}
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--t3)", marginTop: 14, marginBottom: 8 }}>LIBRARY</div>
                    {["Body", "Mind", "Move", "Digital", "Recovery"].map(cat => {
                      const inCat = DEFAULT_HABS.filter(h => h.cat === cat && !activeHabIds.includes(h.id) && !archivedHabIds.includes(h.id));
                      if (!inCat.length) return null;
                      return (
                        <div key={cat}>
                          <div style={{ fontSize: 10, fontWeight: 700, color: "var(--t3)", margin: "10px 0 6px", letterSpacing: ".05em" }}>{cat.toUpperCase()}</div>
                          {inCat.map(h => (
                            <button key={h.id} className="B" onClick={() => toggleHabActive(h.id)} disabled={activeHabIds.length >= 10} aria-label={`Add ${h.nm}`} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", marginBottom: 4, borderRadius: 10, background: "var(--s2)", border: "1px solid var(--b2)", textAlign: "left", opacity: activeHabIds.length >= 10 ? 0.5 : 1, minHeight: 44 }}>
                              <span style={{ fontSize: 18 }}>{h.ic}</span>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 13, fontWeight: 500 }}>{h.nm}</div>
                              </div>
                              <span style={{ fontSize: 11, color: "var(--acc)", fontWeight: 700 }}>+ Add</span>
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </>
                ) : (
                  <div className="sub">
                    <Back onClick={() => { setBuildMode(false); setEditId(null); }} label="Library" />
                    <div className="C" style={{ marginBottom: 14 }}>
                      <div style={{ fontSize: 12, color: "var(--t2)", marginBottom: 6, fontWeight: 600 }}>Icon</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
                        {EMOJI_PICKS.map(em => (
                          <button key={em} className="B" onClick={() => setNewHab(h => ({ ...h, ic: em }))} aria-label={`Select ${em} icon`} aria-pressed={newHab.ic === em} style={{ width: 38, height: 38, borderRadius: 10, fontSize: 20, border: `1.5px solid ${newHab.ic === em ? "var(--acc)" : "var(--b2)"}`, background: newHab.ic === em ? "var(--acd)" : "var(--s2)", display: "flex", alignItems: "center", justifyContent: "center" }}>{em}</button>
                        ))}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--t2)", marginBottom: 4, fontWeight: 600 }}>Habit name</div>
                      <input value={newHab.nm} onChange={e => setNewHab(h => ({ ...h, nm: e.target.value }))} placeholder="e.g. Call Mom, Practice guitar..." aria-label="Habit name" autoFocus style={{ marginBottom: 12 }} />
                      <div style={{ fontSize: 12, color: "var(--t2)", marginBottom: 6, fontWeight: 600 }}>Tracking type</div>
                      <div className="seg" style={{ marginBottom: 12 }}>
                        <button className={`B ${!newHab.isCounter ? "on" : ""}`} onClick={() => setNewHab(h => ({ ...h, isCounter: false }))}>Simple toggle</button>
                        <button className={`B ${newHab.isCounter ? "on" : ""}`} onClick={() => setNewHab(h => ({ ...h, isCounter: true }))}>Counter</button>
                      </div>
                      {newHab.isCounter && (
                        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 11, color: "var(--t3)", marginBottom: 3 }}>Target</div>
                            <input type="number" min="1" value={newHab.tgt} onChange={e => setNewHab(h => ({ ...h, tgt: parseInt(e.target.value) || 1 }))} aria-label="Target value" />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 11, color: "var(--t3)", marginBottom: 3 }}>Unit</div>
                            <input value={newHab.u} onChange={e => setNewHab(h => ({ ...h, u: e.target.value }))} placeholder="min, glasses..." aria-label="Unit of measurement" />
                          </div>
                        </div>
                      )}
                      <div style={{ fontSize: 12, color: "var(--t2)", marginBottom: 6, fontWeight: 600 }}>Frequency</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                        {FREQ_OPTS.map(f => (
                          <button key={f.id} className="B" onClick={() => setNewHab(h => ({ ...h, freq: f.id }))} aria-pressed={newHab.freq === f.id} style={{ padding: "8px 14px", borderRadius: 10, fontSize: 12, fontWeight: newHab.freq === f.id ? 700 : 500, background: newHab.freq === f.id ? "var(--acd)" : "var(--s2)", border: `1.5px solid ${newHab.freq === f.id ? "var(--acc)" : "transparent"}`, color: newHab.freq === f.id ? "var(--acc)" : "var(--t1)", minHeight: 40 }}>{f.lb}</button>
                        ))}
                      </div>
                      {newHab.nm.trim() && (
                        <div style={{ padding: "12px 14px", borderRadius: 12, background: "var(--s2)", marginBottom: 14 }}>
                          <div style={{ fontSize: 11, color: "var(--t3)", marginBottom: 6 }}>Preview</div>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ fontSize: 24 }}>{newHab.ic}</span>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 700 }}>{newHab.nm}</div>
                              <div style={{ fontSize: 11, color: "var(--t2)" }}>{newHab.isCounter ? `${newHab.tgt} ${newHab.u || "times"}` : "Toggle"} · {FREQ_OPTS.find(f => f.id === newHab.freq)?.lb}</div>
                            </div>
                          </div>
                        </div>
                      )}
                      <button className="B" onClick={editId ? saveEditHabit : addCustomHabit} disabled={!newHab.nm.trim()} style={{ width: "100%", padding: "14px", borderRadius: 14, background: newHab.nm.trim() ? "var(--acc)" : "var(--b3)", color: newHab.nm.trim() ? "#fff" : "var(--t3)", fontSize: 15, fontWeight: 800, minHeight: 48 }}>
                        {editId ? "Save changes" : "Create habit"}
                      </button>
                      {editId && (
                        <button className="B" onClick={() => deleteHabit(editId)} style={{ width: "100%", padding: "12px", borderRadius: 12, color: "var(--err)", fontSize: 13, fontWeight: 700, marginTop: 8, minHeight: 44 }}>Delete this habit</button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ═══ PLAN ═══ */}
        {tab === "plan" && (
          <div className="sub">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <h2 style={{ fontSize: 20, fontStyle: "italic" }}>Today's plan</h2>
                <div style={{ fontSize: 11, color: "var(--t2)" }}>{sched?.length || 0} blocks</div>
              </div>
              <button className="B" onClick={() => setShowAddBlock(true)} aria-label="Add a time block" style={{ padding: "8px 14px", borderRadius: 10, background: "var(--acc)", color: "#fff", fontSize: 12, fontWeight: 800, minHeight: 44 }}>+ Add</button>
            </div>
            {(sched || []).map((b, i) => {
              const st = tpC[b.tp] || tpC.personal;
              return (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 6 }}>
                  <div style={{ width: 44, fontSize: 10, color: "var(--t3)", paddingTop: 9, textAlign: "right", fontFeatureSettings: "'tnum' 1", flexShrink: 0 }}>{b.s}</div>
                  <div style={{ flex: 1, background: st.bg, borderLeft: `3px solid ${st.bd}`, borderRadius: "0 12px 12px 0", padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{b.t}</div>
                      <div style={{ fontSize: 10, color: "var(--t3)" }}>{b.s}–{b.e}</div>
                    </div>
                    <button className="B" onClick={() => setSched(s => s.filter((_, j) => j !== i))} aria-label={`Remove ${b.t}`} style={{ fontSize: 13, color: "var(--t3)", minWidth: 44, minHeight: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ═══ FRIENDS ═══ */}
        {tab === "friends" && (
          <div className="sub">
            {friendSub === "list" && (
              <>
                <h2 style={{ fontSize: 20, fontStyle: "italic", marginBottom: 4 }}>Friends</h2>
                <p style={{ fontSize: 11, color: "var(--t2)", marginBottom: 14 }}>Accountability, not competition</p>
                <div className="C on" style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Avatar name={uName} color={avColor} size={44} fontSize={16} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{uName}</div>
                      <div style={{ fontSize: 11, color: "var(--t2)" }}>Lv{level} · {doneN}/{myHabs.length} today · 🔥 {streak}d</div>
                    </div>
                    <div className="bg" style={{ background: "var(--acd)", color: "var(--acc)" }}>⚡{xp}</div>
                  </div>
                </div>
                <div className="C">
                  {FRIENDS.map((f, i) => (
                    <button key={f.id} className="B" onClick={() => viewFriend(f.id)} aria-label={`View ${f.nm}'s profile`} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "12px 0", borderBottom: i < FRIENDS.length - 1 ? "1px solid var(--b3)" : "none", textAlign: "left", minHeight: 52 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 11, background: "var(--s2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{f.av}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{f.nm}</div>
                        <div style={{ fontSize: 11, color: "var(--t2)" }}>{f.msg}</div>
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "var(--acc)" }}>⚡{f.xp}</div>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
                    </button>
                  ))}
                </div>
                <div style={{ marginTop: 12, padding: "12px 14px", background: "var(--shield-bg)", border: "1px solid var(--shield-bd)", borderRadius: 12, fontSize: 11, color: "var(--shield-tx)", lineHeight: 1.5, display: "flex", gap: 8 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 1 }}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                  Friends see streaks and habit count. Never your health data.
                </div>
              </>
            )}
            {friendSub === "profile" && (() => {
              const f = FRIENDS.find(x => x.id === friendId);
              if (!f) return null;
              return (
                <div className="sub">
                  <Back onClick={() => setFriendSub("list")} label="Friends" />
                  <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                    <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--s2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>{f.av}</div>
                    <div>
                      <h2 style={{ fontSize: 20, fontStyle: "italic" }}>{f.nm}</h2>
                      <div style={{ fontSize: 12, color: "var(--t2)" }}>Level {f.lv} · ⚡ {f.xp} XP</div>
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
                    {[{ lb: "Streak", v: `${f.str}d`, c: "var(--coral)" }, { lb: "Today", v: `${f.dn}/${f.tot}`, c: "var(--acc)" }, { lb: "Best", v: `${f.best}d`, c: "var(--info)" }].map(s => (
                      <div key={s.lb} style={{ textAlign: "center", padding: "12px 6px", borderRadius: 12, background: "var(--s2)" }}>
                        <div style={{ fontSize: 9, color: "var(--t3)", fontWeight: 600 }}>{s.lb}</div>
                        <div style={{ fontSize: 20, fontWeight: 900, color: s.c }}>{s.v}</div>
                      </div>
                    ))}
                  </div>
                  <div className="C">
                    <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>{f.msg}</div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ═══ PROFILE — NEW ═══ */}
        {tab === "profile" && (
          <div className="sub">
            {/* Profile header */}
            <div className="C" style={{ marginBottom: 14, padding: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                <Avatar name={uName} color={avColor} size={64} fontSize={26} />
                <div style={{ flex: 1 }}>
                  {editingName ? (
                    <input value={uName} onChange={e => setUName(e.target.value)} onBlur={() => setEditingName(false)} onKeyDown={e => { if (e.key === "Enter") setEditingName(false); }} autoFocus style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }} aria-label="Edit name" />
                  ) : (
                    <button className="B" onClick={() => setEditingName(true)} style={{ fontSize: 18, fontWeight: 700, color: "var(--t1)", display: "flex", alignItems: "center", gap: 6, fontFamily: "'Instrument Serif', Georgia, serif", fontStyle: "italic" }}>{uName} <span style={{ fontSize: 11, color: "var(--t3)" }}>✎</span></button>
                  )}
                  <div style={{ fontSize: 12, color: "var(--t2)" }}>Level {level} · ⚡ {xp} XP</div>
                </div>
              </div>
              <div style={{ fontSize: 11, color: "var(--t3)", marginBottom: 6, fontWeight: 600 }}>AVATAR COLOR</div>
              <div style={{ display: "flex", gap: 8 }}>
                {AV_COLORS.map(c => (
                  <button key={c} className="B" onClick={() => setAvColor(c)} aria-label={`Avatar color ${c}`} aria-pressed={avColor === c} style={{ width: 32, height: 32, borderRadius: 16, background: c, border: avColor === c ? "3px solid var(--t1)" : "2px solid transparent", cursor: "pointer" }} />
                ))}
              </div>
            </div>

            {/* Lifetime stats */}
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--t3)", marginBottom: 8, letterSpacing: ".05em" }}>LIFETIME STATS</div>
            <div className="stat-grid" style={{ marginBottom: 14 }}>
              {[
                { lb: "Total XP", v: xp, c: "var(--gold)" },
                { lb: "Best streak", v: `${longestStreak}d`, c: "var(--coral)" },
                { lb: "Habits done", v: totalHabitsCompleted, c: "var(--acc)" },
                { lb: "Perfect days", v: perfectDays, c: "var(--info)" },
                { lb: "Challenges", v: completedChallenges.length, c: "#7B8FBD" },
                { lb: "Badges", v: `${earnedBadges.length}/${BADGES.length}`, c: "var(--warn)" }
              ].map(s => (
                <div key={s.lb} style={{ background: "var(--s2)", padding: "12px 8px", borderRadius: 12, textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: s.c, fontFeatureSettings: "'tnum' 1" }}>{s.v}</div>
                  <div style={{ fontSize: 9, color: "var(--t3)", marginTop: 2, fontWeight: 600 }}>{s.lb}</div>
                </div>
              ))}
            </div>

            {/* Badges */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--t3)", letterSpacing: ".05em" }}>BADGES · {earnedBadges.length} earned</div>
            </div>
            {["Streak", "Habits", "Health", "Special"].map(cat => (
              <div key={cat} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: "var(--t3)", marginBottom: 6 }}>{cat.toUpperCase()}</div>
                <div className="badge-grid">
                  {BADGES.filter(b => b.cat === cat).map(b => (
                    <BadgeTile key={b.id} badge={b} earned={earnedBadges.includes(b.id)} onClick={() => setShowBadgeDetail(b)} />
                  ))}
                </div>
              </div>
            ))}

            {/* Timeline */}
            {timeline.length > 0 && (
              <>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--t3)", marginTop: 14, marginBottom: 8, letterSpacing: ".05em" }}>YOUR JOURNEY</div>
                <div className="C">
                  {timeline.slice(-5).reverse().map((t, i, arr) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < arr.length - 1 ? "1px solid var(--b3)" : "none" }}>
                      <span style={{ fontSize: 20 }}>{t.ic}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{t.text}</div>
                        <div style={{ fontSize: 10, color: "var(--t3)" }}>{new Date(t.date).toLocaleDateString("en-CA", { month: "short", day: "numeric" })}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Settings */}
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--t3)", marginTop: 14, marginBottom: 8, letterSpacing: ".05em" }}>SETTINGS</div>
            <div className="C" style={{ padding: 0 }}>
              <button className="B" onClick={() => setShowPrivacy(true)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "14px 16px", borderBottom: "1px solid var(--b3)", textAlign: "left" }}>
                <span style={{ fontSize: 13 }}>🔒 Privacy details</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--t3)" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
              </button>
              <button className="B" onClick={() => setDark(!dark)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "14px 16px", borderBottom: "1px solid var(--b3)", textAlign: "left" }}>
                <span style={{ fontSize: 13 }}>{dark ? "🌙" : "☀️"} {dark ? "Dark" : "Light"} mode</span>
                <span style={{ fontSize: 11, color: "var(--t3)" }}>Tap to toggle</span>
              </button>
              <button className="B" onClick={() => setShowDeleteConfirm(true)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "14px 16px", textAlign: "left" }}>
                <span style={{ fontSize: 13, color: "var(--err)" }}>🗑️ Delete all data</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--err)" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
              </button>
            </div>

            <div style={{ textAlign: "center", marginTop: 16, fontSize: 10, color: "var(--t3)" }}>
              <img src="/icons/icon-192.png" alt="" style={{ width: 20, height: 20, borderRadius: 5, marginBottom: 4, opacity: 0.5 }} />
              <div style={{ fontSize: 10, color: "var(--acc)", fontWeight: 600, letterSpacing: ".05em", marginBottom: 2 }}>DEVELOP YOUR INNER DAWN</div>
              {joinDate ? `Member since ${new Date(joinDate).toLocaleDateString("en-CA", { month: "long", year: "numeric" })}` : "New member"}
            </div>
          </div>
        )}

        {/* TAB BAR */}
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: dark ? "#0E1210ee" : "#F4F5F0ee", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", borderTop: "1px solid var(--b2)", display: "flex", justifyContent: "center", padding: "5px 0 env(safe-area-inset-bottom, 8px)", zIndex: 100 }} role="tablist" aria-label="Main navigation">
          {[
            { id: "today", ic: "☀️", lb: "Today" },
            { id: "habits", ic: "✅", lb: "Habits" },
            { id: "plan", ic: "📅", lb: "Plan" },
            { id: "friends", ic: "👥", lb: "Friends" },
            { id: "profile", ic: "👤", lb: "Profile" }
          ].map(t => (
            <button key={t.id} className="B" onClick={() => switchTab(t.id)} role="tab" aria-selected={tab === t.id} aria-label={t.lb} style={{ flex: 1, maxWidth: 72, display: "flex", flexDirection: "column", alignItems: "center", gap: 1, padding: "6px 0", color: tab === t.id ? "var(--acc)" : "var(--t3)", fontSize: 9, fontWeight: tab === t.id ? 700 : 400, minHeight: 48 }}>
              <span style={{ fontSize: 18, transform: tab === t.id ? "scale(1.12)" : "scale(1)", transition: "transform .2s" }}>{t.ic}</span>
              <span>{t.lb}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* MODALS */}
      {showPrivacy && (
        <div className="mo" onClick={() => setShowPrivacy(false)} role="dialog" aria-modal="true" aria-label="Privacy information">
          <div className="ms" onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <h3 style={{ fontSize: 17, fontStyle: "italic" }}>Your privacy</h3>
              <button className="B" onClick={() => setShowPrivacy(false)} aria-label="Close privacy dialog" style={{ fontSize: 18, color: "var(--t3)", minWidth: 44, minHeight: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
            </div>
            {[["🔒", "Data stays on device", "Nothing leaves your phone."], ["👁️", "Friends see streaks only", "Never sleep, steps, or mood."], ["🚫", "No ads or tracking", "Funded by subscriptions."], ["🗑️", "Delete everything anytime", "One tap. Gone."]].map(([ic, t, d], i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "11px 0", borderBottom: i < 3 ? "1px solid var(--b3)" : "none" }}>
                <span style={{ fontSize: 18 }}>{ic}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{t}</div>
                  <div style={{ fontSize: 12, color: "var(--t2)", lineHeight: 1.5 }}>{d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showAddBlock && (
        <div className="mo" onClick={() => setShowAddBlock(false)} role="dialog" aria-modal="true" aria-label="Add time block">
          <div className="ms" onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <h3 style={{ fontSize: 17, fontStyle: "italic" }}>Add block</h3>
              <button className="B" onClick={() => setShowAddBlock(false)} aria-label="Close dialog" style={{ fontSize: 18, color: "var(--t3)", minWidth: 44, minHeight: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <input value={newBlk.t} onChange={e => setNewBlk(b => ({ ...b, t: e.target.value }))} placeholder="Deep work, Gym..." aria-label="Block title" autoFocus />
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, color: "var(--t2)" }}>Start</label>
                  <input type="time" value={newBlk.s} onChange={e => setNewBlk(b => ({ ...b, s: e.target.value }))} aria-label="Start time" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, color: "var(--t2)" }}>End</label>
                  <input type="time" value={newBlk.e} onChange={e => setNewBlk(b => ({ ...b, e: e.target.value }))} aria-label="End time" />
                </div>
              </div>
              <button className="B" onClick={() => {
                if (!newBlk.t.trim()) return;
                setSched(s => [...s, { s: newBlk.s, e: newBlk.e, t: newBlk.t, tp: newBlk.tp }].sort((a, b) => a.s.localeCompare(b.s)));
                setNewBlk({ t: "", s: "09:00", e: "10:00", tp: "focus" });
                setShowAddBlock(false);
              }} style={{ padding: "14px", borderRadius: 12, background: "var(--acc)", color: "#fff", fontSize: 14, fontWeight: 800, minHeight: 48 }}>Add</button>
            </div>
          </div>
        </div>
      )}

      {/* Badge detail */}
      {showBadgeDetail && (
        <div className="mo" onClick={() => setShowBadgeDetail(null)} role="dialog" aria-modal="true">
          <div className="ms" onClick={e => e.stopPropagation()} style={{ textAlign: "center", paddingBottom: 30 }}>
            <button className="B" onClick={() => setShowBadgeDetail(null)} aria-label="Close" style={{ position: "absolute", top: 14, right: 14, fontSize: 18, color: "var(--t3)", minWidth: 44, minHeight: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
            <div style={{ fontSize: 72, marginBottom: 12, marginTop: 16, filter: earnedBadges.includes(showBadgeDetail.id) ? "none" : "grayscale(0.8)" }}>{showBadgeDetail.ic}</div>
            <h3 style={{ fontSize: 22, fontStyle: "italic", marginBottom: 6 }}>{showBadgeDetail.nm}</h3>
            <div style={{ fontSize: 13, color: "var(--t2)", marginBottom: 16 }}>{showBadgeDetail.desc}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: earnedBadges.includes(showBadgeDetail.id) ? "var(--acc)" : "var(--t3)" }}>
              {earnedBadges.includes(showBadgeDetail.id) ? "✓ EARNED" : "🔒 LOCKED"}
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {showDeleteConfirm && (
        <div className="mo" onClick={() => setShowDeleteConfirm(false)} role="dialog" aria-modal="true">
          <div className="ms" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>⚠️</div>
              <h3 style={{ fontSize: 18, fontStyle: "italic", marginBottom: 8 }}>Delete everything?</h3>
              <p style={{ fontSize: 13, color: "var(--t2)", lineHeight: 1.6, marginBottom: 18 }}>This removes all your habits, XP, badges, and history. This cannot be undone.</p>
              <button className="B" onClick={deleteAllData} style={{ width: "100%", padding: "14px", borderRadius: 12, background: "var(--err)", color: "#fff", fontSize: 14, fontWeight: 800, marginBottom: 8, minHeight: 48 }}>Yes, delete everything</button>
              <button className="B" onClick={() => setShowDeleteConfirm(false)} style={{ width: "100%", padding: "12px", borderRadius: 12, background: "var(--s2)", color: "var(--t1)", fontSize: 13, fontWeight: 600, minHeight: 44 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
