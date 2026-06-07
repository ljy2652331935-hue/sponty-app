/**
 * ShakeScreen — Main matching page
 * Design: Click the "Shake" title to trigger matching with an explosive
 * particle burst + shockwave ring effect. Connected to real backend.
 */

import { useState, useRef, useCallback, useEffect } from "react";
import { Mic, Calendar, Loader2, ChevronDown, Clock, Send, X, Sparkles } from "lucide-react";
import { trpc } from "@/lib/trpc";

const LUMI_AVATAR = "https://d2xsxph8kpxj0f.cloudfront.net/310519663738049557/mGMa6ET3n7Mss6WgM5gS4R/lumi-avatar-pink-R76fDx55DYPosYNk9JfiV4.webp";

const TIME_OPTIONS = ["Now", "Tonight", "Tomorrow", "This weekend", "Later", "Pick a time"];

// Generate time slots from 6:00 to 23:30 in 30-min increments
const TIME_SLOTS: string[] = [];
for (let h = 6; h <= 23; h++) {
  TIME_SLOTS.push(`${h.toString().padStart(2, "0")}:00`);
  if (h < 23) TIME_SLOTS.push(`${h.toString().padStart(2, "0")}:30`);
}
TIME_SLOTS.push("23:30");

const ACTIVITIES = [
  { emoji: "☕", label: "Coffee" },
  { emoji: "👟", label: "Walk" },
  { emoji: "🎬", label: "Movie" },
  { emoji: "🍔", label: "Food" },
  { emoji: "📖", label: "Study" },
  { emoji: "🏀", label: "Sports" },
  { emoji: "🗺️", label: "Explore" },
  { emoji: "☁️", label: "Chill" },
  { emoji: "···", label: "Other" },
];

// Particle type for the burst effect
interface Particle {
  id: number;
  x: number;
  y: number;
  angle: number;
  distance: number;
  size: number;
  color: string;
  delay: number;
}

const PARTICLE_COLORS = [
  "#6D4EDB", "#8B6CE8", "#C4B5FD", "#A78BFA",
  "#7C5FD8", "#DDD6FE", "#EDE9FE", "#9B7FE8",
];

interface LumiAnalysis {
  parsedTime?: string;
  parsedActivity?: string;
  parsedVibe?: string;
  lumiMessage?: string;
}

// Narrative loading steps
const NARRATIVE_STEPS = [
  { id: 0, text: "Reading your vibe…", icon: "💜" },
  { id: 1, text: "Finding your match…", icon: "✨" },
  { id: 2, text: "Lumi is thinking…", icon: "🧠" },
];

// Compatibility Ring SVG component
function CompatRing({ score, label, color, size = 56 }: { score: number; label: string; color: string; size?: number }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - score / 100);
  return (
    <div className="flex flex-col items-center gap-0.5">
      <svg width={size} height={size} style={{ overflow: "visible" }}>
        <circle cx={size / 2} cy={size / 2} r={r} className="compat-ring-track" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="compat-ring-progress compat-ring-enter"
          stroke={color}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transformOrigin: `${size / 2}px ${size / 2}px` }}
        />
        <text
          x={size / 2}
          y={size / 2 + 4}
          textAnchor="middle"
          style={{ fontSize: 13, fontWeight: 700, fill: color, fontFamily: "'DM Sans', sans-serif" }}
        >
          {score}
        </text>
      </svg>
      <span style={{ fontSize: 10, color: "#8B7AAD", fontWeight: 500 }}>{label}</span>
    </div>
  );
}

export default function ShakeScreen() {
  const [selectedTime, setSelectedTime] = useState("Now");
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timeFrom, setTimeFrom] = useState("18:00");
  const [timeTo, setTimeTo] = useState("20:00");
  const [selectedActivities, setSelectedActivities] = useState<string[]>(["Coffee"]);
  const [inputText, setInputText] = useState("");
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherText, setOtherText] = useState("");
  const [customActivity, setCustomActivity] = useState("");
  const otherInputRef = useRef<HTMLInputElement>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [shockwave, setShockwave] = useState(false);
  const [titleBounce, setTitleBounce] = useState(false);
  const [analysis, setAnalysis] = useState<LumiAnalysis | null>(null);
  const [intentId, setIntentId] = useState<number | null>(null);
  const [narrativeStep, setNarrativeStep] = useState<number>(-1); // -1 = idle, 0-2 = steps
  const [expandedActivity, setExpandedActivity] = useState<number | null>(null);
  const particleIdRef = useRef(0);

  // tRPC query for matching activities (only runs when intentId is set)
  const matchQuery = trpc.activity.match.useQuery(
    { intentId: intentId! },
    { enabled: !!intentId }
  );

  // tRPC mutation for analyzing intent
  const analyzeIntent = trpc.lumi.analyzeIntent.useMutation({
    onSuccess: (data) => {
      setNarrativeStep(3); // done
      setAnalysis({
        parsedTime: data.parsedTime ?? selectedTime,
        parsedActivity: data.parsedActivity ?? selectedActivities.join(", "),
        parsedVibe: data.parsedVibe ?? "Open to anything",
        lumiMessage: data.lumiMessage ?? "Got it — let me find something for you!",
      });
      // Trigger activity matching
      if (data.intentId) {
        setIntentId(data.intentId);
      }
    },
    onError: () => {
      setNarrativeStep(3); // done even on error
      // Fallback on error
      setAnalysis({
        parsedTime: selectedTime,
        parsedActivity: selectedActivities.join(", "),
        parsedVibe: "Open to anything",
        lumiMessage: "Got it! Let me find something for you~",
      });
    },
  });

  const toggleActivity = (label: string) => {
    if (label === "Other") {
      setShowOtherInput(true);
      setTimeout(() => otherInputRef.current?.focus(), 80);
      return;
    }
    setSelectedActivities((prev) =>
      prev.includes(label) ? prev.filter((a) => a !== label) : [...prev, label]
    );
  };

  const handleOtherConfirm = () => {
    if (!otherText.trim()) {
      setShowOtherInput(false);
      return;
    }
    const trimmed = otherText.trim();
    setCustomActivity(trimmed);
    setSelectedActivities((prev) => {
      const without = prev.filter((a) => !a.startsWith("Other:") && a !== "Other");
      return [...without, `Other: ${trimmed}`];
    });
    setShowOtherInput(false);
    setOtherText("");
  };

  const handleShakeClick = useCallback(() => {
    // Reset narrative
    setNarrativeStep(0);
    setExpandedActivity(null);

    // Trigger title bounce
    setTitleBounce(true);
    setTimeout(() => setTitleBounce(false), 600);

    // Trigger shockwave
    setShockwave(true);
    setTimeout(() => setShockwave(false), 700);

    // Advance narrative steps
    setTimeout(() => setNarrativeStep(1), 800);
    setTimeout(() => setNarrativeStep(2), 1600);

    // Generate particles
    const newParticles: Particle[] = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
      particleIdRef.current += 1;
      const angle = (360 / count) * i + (Math.random() * 20 - 10);
      newParticles.push({
        id: particleIdRef.current,
        x: 0,
        y: 0,
        angle,
        distance: 50 + Math.random() * 60,
        size: 3 + Math.random() * 5,
        color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
        delay: Math.random() * 80,
      });
    }
    setParticles(newParticles);

    // Clear particles after animation
    setTimeout(() => setParticles([]), 900);

    // Call the real backend to analyze intent
    const timeValue = selectedTime === "Pick a time" ? `${timeFrom} – ${timeTo}` : selectedTime;
    analyzeIntent.mutate({
      inputText: inputText || undefined,
      selectedTime: timeValue,
      selectedActivities: selectedActivities.length > 0 ? selectedActivities : undefined,
    });
  }, [inputText, selectedTime, selectedActivities, timeFrom, timeTo, analyzeIntent]);

  const isAnalyzing = analyzeIntent.isPending;

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#FBF8F5" }}>
      {/* ═══ HERO SECTION with Dynamic Rings ═══ */}
      <div className="relative flex flex-col items-center pt-6 pb-5 overflow-hidden">
        {/* Pulsing rings expanding outward from center */}
        <div className="absolute inset-0 flex items-center justify-center" style={{ top: -10 }}>
          <div className="shake-ring shake-ring-1" style={{ width: 120, height: 120 }} />
          <div className="shake-ring shake-ring-2" style={{ width: 120, height: 120 }} />
          <div className="shake-ring shake-ring-3" style={{ width: 120, height: 120 }} />
          <div className="shake-ring shake-ring-4" style={{ width: 120, height: 120 }} />
        </div>

        {/* Rotating orbit ring — outer */}
        <div className="absolute inset-0 flex items-center justify-center" style={{ top: -10 }}>
          <div className="shake-orbit" style={{ width: 200, height: 200 }}>
            <div className="orbit-dot" style={{ top: 0, left: "50%", transform: "translateX(-50%)" }} />
          </div>
        </div>

        {/* Rotating orbit ring — inner, reverse */}
        <div className="absolute inset-0 flex items-center justify-center" style={{ top: -10 }}>
          <div
            className="shake-orbit shake-orbit-reverse"
            style={{ width: 155, height: 155, borderWidth: 1, opacity: 0.6 }}
          >
            <div className="orbit-dot" style={{ bottom: 0, right: "15%", width: 4, height: 4, background: "rgba(196,181,253,0.7)" }} />
          </div>
        </div>

        {/* Static soft glow behind title */}
        <div
          className="absolute pointer-events-none"
          style={{
            width: 180,
            height: 180,
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -55%)",
            background: "radial-gradient(ellipse at center, rgba(196,181,253,0.18) 0%, rgba(200,180,255,0.06) 50%, transparent 75%)",
          }}
        />

        {/* Shockwave ring on click */}
        {shockwave && (
          <div
            className="absolute pointer-events-none"
            style={{
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              marginTop: 10,
            }}
          >
            <div className="shake-shockwave" />
          </div>
        )}

        {/* Particle burst on click */}
        {particles.length > 0 && (
          <div
            className="absolute pointer-events-none"
            style={{
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              marginTop: 10,
            }}
          >
            {particles.map((p) => (
              <div
                key={p.id}
                className="shake-particle"
                style={{
                  width: p.size,
                  height: p.size,
                  background: p.color,
                  borderRadius: "50%",
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  animationDelay: `${p.delay}ms`,
                  // @ts-expect-error CSS custom properties
                  "--particle-x": `${Math.cos((p.angle * Math.PI) / 180) * p.distance}px`,
                  "--particle-y": `${Math.sin((p.angle * Math.PI) / 180) * p.distance}px`,
                }}
              />
            ))}
          </div>
        )}

        {/* Clickable Title */}
        <button
          onClick={handleShakeClick}
          disabled={isAnalyzing}
          className={`relative z-10 shake-title-breathe select-none outline-none ${titleBounce ? "shake-title-burst" : ""}`}
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 56,
            fontWeight: 800,
            color: "#2D1B69",
            lineHeight: 1,
            letterSpacing: "-0.02em",
            marginTop: 30,
            background: "none",
            border: "none",
            cursor: isAnalyzing ? "wait" : "pointer",
            WebkitTapHighlightColor: "transparent",
            opacity: isAnalyzing ? 0.7 : 1,
          }}
        >
          Shake
        </button>

        <p className="text-sm mt-2 relative z-10" style={{ color: "#7C6BA0" }}>
          Tap to match · What do you feel like doing?
        </p>
      </div>

      {/* ═══ CONTENT ═══ */}
      <div className="flex flex-col gap-3.5 px-4 pb-6">
        {/* Time Chips */}
        <div
          className="rounded-2xl p-3.5"
          style={{ background: "rgba(255,255,255,0.75)", border: "1px solid rgba(200,180,255,0.12)" }}
        >
          <div className="flex flex-wrap gap-2">
            {TIME_OPTIONS.map((time) => {
              const isActive = selectedTime === time;
              return (
                <button
                  key={time}
                  onClick={() => {
                    if (time === "Pick a time") {
                      setShowTimePicker(!showTimePicker);
                      setSelectedTime(time);
                    } else {
                      setSelectedTime(time);
                      setShowTimePicker(false);
                    }
                  }}
                  className="flex items-center gap-1 px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-150 active:scale-95"
                  style={{
                    background: isActive ? "linear-gradient(135deg, #6D4EDB, #8B6CE8)" : "white",
                    color: isActive ? "white" : "#3D2B6B",
                    border: isActive ? "none" : "1.5px solid rgba(200,180,255,0.25)",
                    boxShadow: isActive ? "0 3px 12px rgba(109,78,219,0.3)" : "0 1px 3px rgba(0,0,0,0.04)",
                  }}
                >
                  {time === "Pick a time" && <Calendar size={13} />}
                  {time === "Pick a time" && selectedTime === "Pick a time" ? `${timeFrom} – ${timeTo}` : time}
                </button>
              );
            })}
          </div>

          {/* Time Range Picker */}
          {showTimePicker && (
            <div
              className="mt-3 rounded-xl p-3 transition-all duration-200"
              style={{
                background: "rgba(245,240,255,0.6)",
                border: "1px solid rgba(200,180,255,0.2)",
              }}
            >
              <div className="flex items-center gap-2 mb-2.5">
                <Clock size={14} style={{ color: "#6D4EDB" }} />
                <span className="text-xs font-semibold" style={{ color: "#4A2DB0" }}>Select time range</span>
              </div>
              <div className="flex items-center gap-2">
                {/* From time */}
                <div className="flex-1 relative">
                  <label className="text-[10px] font-medium mb-1 block" style={{ color: "#7C6BA0" }}>From</label>
                  <div className="relative">
                    <select
                      value={timeFrom}
                      onChange={(e) => {
                        setTimeFrom(e.target.value);
                        // Auto-adjust "to" if it's before "from"
                        if (e.target.value >= timeTo) {
                          const idx = TIME_SLOTS.indexOf(e.target.value);
                          if (idx < TIME_SLOTS.length - 1) setTimeTo(TIME_SLOTS[idx + 2] || TIME_SLOTS[idx + 1]);
                        }
                      }}
                      className="w-full appearance-none rounded-lg px-3 py-2 text-sm font-medium outline-none cursor-pointer"
                      style={{
                        background: "white",
                        color: "#2D1B69",
                        border: "1.5px solid rgba(200,180,255,0.3)",
                        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                      }}
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={`from-${t}`} value={t}>{t}</option>
                      ))}
                    </select>
                    <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "#7C6BA0" }} />
                  </div>
                </div>

                <span className="text-sm font-bold mt-4" style={{ color: "#6D4EDB" }}>→</span>

                {/* To time */}
                <div className="flex-1 relative">
                  <label className="text-[10px] font-medium mb-1 block" style={{ color: "#7C6BA0" }}>To</label>
                  <div className="relative">
                    <select
                      value={timeTo}
                      onChange={(e) => setTimeTo(e.target.value)}
                      className="w-full appearance-none rounded-lg px-3 py-2 text-sm font-medium outline-none cursor-pointer"
                      style={{
                        background: "white",
                        color: "#2D1B69",
                        border: "1.5px solid rgba(200,180,255,0.3)",
                        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                      }}
                    >
                      {TIME_SLOTS.filter((t) => t > timeFrom).map((t) => (
                        <option key={`to-${t}`} value={t}>{t}</option>
                      ))}
                    </select>
                    <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "#7C6BA0" }} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Activity Grid */}
        <div
          className="rounded-2xl p-3.5"
          style={{ background: "rgba(255,255,255,0.75)", border: "1px solid rgba(200,180,255,0.12)" }}
        >
          <div className="grid grid-cols-5 gap-2 mb-2">
            {ACTIVITIES.slice(0, 5).map((act) => {
              const isActive = selectedActivities.includes(act.label);
              return (
                <button
                  key={act.label}
                  onClick={() => toggleActivity(act.label)}
                  className="flex flex-col items-center gap-1 py-2.5 rounded-xl transition-all duration-150 active:scale-90"
                  style={{
                    background: isActive ? "rgba(109,78,219,0.08)" : "rgba(250,248,245,0.8)",
                    border: isActive ? "1.5px solid rgba(109,78,219,0.3)" : "1.5px solid rgba(200,180,255,0.1)",
                  }}
                >
                  <span className="text-xl">{act.emoji}</span>
                  <span className="text-xs font-medium" style={{ color: isActive ? "#4A2DB0" : "#5A4A7A" }}>{act.label}</span>
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {ACTIVITIES.slice(5, 8).map((act) => {
              const isActive = selectedActivities.includes(act.label);
              return (
                <button
                  key={act.label}
                  onClick={() => toggleActivity(act.label)}
                  className="flex flex-col items-center gap-1 py-2.5 rounded-xl transition-all duration-150 active:scale-90"
                  style={{
                    background: isActive ? "rgba(109,78,219,0.08)" : "rgba(250,248,245,0.8)",
                    border: isActive ? "1.5px solid rgba(109,78,219,0.3)" : "1.5px solid rgba(200,180,255,0.1)",
                  }}
                >
                  <span className="text-xl">{act.emoji}</span>
                  <span className="text-xs font-medium" style={{ color: isActive ? "#4A2DB0" : "#5A4A7A" }}>{act.label}</span>
                </button>
              );
            })}
            {/* Other — special button */}
            {(() => {
              const hasCustom = selectedActivities.some((a) => a.startsWith("Other:"));
              const customLabel = customActivity;
              return (
                <button
                  onClick={() => toggleActivity("Other")}
                  className="flex flex-col items-center gap-1 py-2.5 rounded-xl transition-all duration-150 active:scale-90"
                  style={{
                    background: hasCustom ? "rgba(109,78,219,0.08)" : "rgba(250,248,245,0.8)",
                    border: hasCustom ? "1.5px solid rgba(109,78,219,0.3)" : "1.5px solid rgba(200,180,255,0.1)",
                  }}
                >
                  <span className="text-xl">{hasCustom ? "✏️" : "···"}</span>
                  <span
                    className="text-xs font-medium text-center leading-tight px-0.5"
                    style={{
                      color: hasCustom ? "#4A2DB0" : "#5A4A7A",
                      maxWidth: 56,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      display: "block",
                    }}
                  >
                    {hasCustom ? customLabel : "Other"}
                  </span>
                </button>
              );
            })()}
          </div>

          {/* Other — inline input panel */}
          {showOtherInput && (
            <div
              className="mt-3 rounded-xl overflow-hidden"
              style={{
                background: "linear-gradient(135deg, rgba(240,232,255,0.9), rgba(248,244,255,0.8))",
                border: "1.5px solid rgba(109,78,219,0.2)",
                animation: "sheet-in 180ms cubic-bezier(0.23,1,0.32,1)",
              }}
            >
              <div
                className="flex items-center gap-2 px-3 py-2"
                style={{ borderBottom: "1px solid rgba(200,180,255,0.2)" }}
              >
                <Sparkles size={13} style={{ color: "#6D4EDB", flexShrink: 0 }} />
                <span className="text-xs font-semibold" style={{ color: "#4A2DB0" }}>What do you have in mind?</span>
                <button
                  onClick={() => setShowOtherInput(false)}
                  className="ml-auto"
                  style={{ color: "#9B7FE8" }}
                >
                  <X size={14} />
                </button>
              </div>
              <div className="flex items-center gap-2 px-3 py-2.5">
                <input
                  ref={otherInputRef}
                  type="text"
                  value={otherText}
                  onChange={(e) => setOtherText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleOtherConfirm()}
                  placeholder="e.g. Board games, bookstore, art gallery…"
                  className="flex-1 bg-transparent outline-none text-sm"
                  style={{
                    color: "#2D1B69",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                />
                <button
                  onClick={handleOtherConfirm}
                  disabled={!otherText.trim()}
                  className="flex items-center justify-center rounded-full transition-all duration-150 active:scale-90"
                  style={{
                    width: 32,
                    height: 32,
                    background: otherText.trim()
                      ? "linear-gradient(135deg, #6D4EDB, #8B6CE8)"
                      : "rgba(200,180,255,0.3)",
                    flexShrink: 0,
                  }}
                >
                  <Send size={13} color="white" />
                </button>
              </div>
              {/* Quick suggestions */}
              <div className="flex flex-wrap gap-1.5 px-3 pb-3">
                {["Board games", "Bookstore", "Art gallery", "Cycling", "Karaoke", "Escape room"].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setOtherText(s);
                      setTimeout(() => otherInputRef.current?.focus(), 0);
                    }}
                    className="px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-100 active:scale-95"
                    style={{
                      background: otherText === s ? "rgba(109,78,219,0.15)" : "rgba(255,255,255,0.7)",
                      border: otherText === s ? "1.5px solid rgba(109,78,219,0.35)" : "1px solid rgba(200,180,255,0.25)",
                      color: otherText === s ? "#4A2DB0" : "#7C6BA0",
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div
          className="flex items-center rounded-2xl px-4 py-3"
          style={{
            background: "rgba(255,255,255,0.8)",
            border: "1px solid rgba(200,180,255,0.15)",
            boxShadow: "0 2px 8px rgba(150,120,200,0.05)",
          }}
        >
          <input
            type="text"
            placeholder="Tell Lumi what you feel like doing…"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !isAnalyzing) handleShakeClick();
            }}
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-purple-300"
            style={{ color: "#2D1B69" }}
          />
          <button
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ml-2 active:scale-90 transition-transform"
            style={{
              background: "linear-gradient(135deg, #7C5FD8, #9B7FE8)",
              boxShadow: "0 3px 12px rgba(124,95,216,0.35)",
            }}
          >
            <Mic size={16} color="white" />
          </button>
        </div>

        {/* Lumi AI Parse Card — Narrative loading + result */}
        {narrativeStep >= 0 && (
          <div
            className="rounded-2xl p-4 transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, rgba(240,232,255,0.9), rgba(248,244,255,0.75))",
              border: "1px solid rgba(200,180,255,0.25)",
            }}
          >
            {/* Lumi avatar + header */}
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0" style={{ background: "white", boxShadow: "0 2px 8px rgba(150,120,200,0.15)" }}>
                <img src={LUMI_AVATAR} alt="Lumi" className="w-full h-full object-contain" />
              </div>
              <div className="flex-1">
                {narrativeStep < 3 ? (
                  <span className="text-sm font-semibold" style={{ color: "#2D1B69" }}>Lumi is on it…</span>
                ) : (
                  <p className="text-sm font-semibold italic" style={{ color: "#2D1B69", lineHeight: 1.4 }}>
                    “{analysis?.lumiMessage ?? "Got it — you want something relaxed tonight."}”
                  </p>
                )}
              </div>
              {narrativeStep >= 3 && (
                <span className="text-xs sparkle-twinkle" style={{ color: "#C4B5FD" }}>❆</span>
              )}
            </div>

            {/* Narrative steps */}
            {narrativeStep < 3 ? (
              <div className="flex flex-col gap-2 pl-1">
                {NARRATIVE_STEPS.map((step) => {
                  const isDone = narrativeStep > step.id;
                  const isActive = narrativeStep === step.id;
                  const isPending = narrativeStep < step.id;
                  return (
                    <div
                      key={step.id}
                      className={`narrative-step flex items-center gap-2.5`}
                      style={{
                        animationDelay: `${step.id * 150}ms`,
                        opacity: isDone ? 0.45 : isPending ? 0.2 : 1,
                      }}
                    >
                      {isActive ? (
                        <div
                          className="narrative-dot"
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: "#6D4EDB",
                            flexShrink: 0,
                          }}
                        />
                      ) : isDone ? (
                        <span style={{ fontSize: 12, flexShrink: 0 }}>✓</span>
                      ) : (
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "rgba(200,180,255,0.3)", flexShrink: 0 }} />
                      )}
                      <span
                        className="text-sm"
                        style={{
                          color: isActive ? "#4A2DB0" : isDone ? "#8B7AAD" : "#C4B5FD",
                          fontWeight: isActive ? 600 : 400,
                        }}
                      >
                        {step.icon} {step.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Parsed result chips */
              <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                {[
                  { label: "Time:", value: analysis?.parsedTime ?? selectedTime },
                  { label: "Activity:", value: analysis?.parsedActivity ?? selectedActivities.join(" / ") },
                  { label: "Vibe:", value: analysis?.parsedVibe ?? "Open to anything" },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <span className="text-xs" style={{ color: "#8B7AAD" }}>{label}</span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ background: "rgba(180,160,240,0.2)", color: "#3D2B6B" }}
                    >
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* Matched Activities Results with Compatibility Ring */}
        {intentId && (
          <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.85)", border: "1px solid rgba(200,180,255,0.18)" }}>
            <p className="text-sm font-semibold mb-3" style={{ color: "#2D1B69" }}>Matched Activities</p>
            {matchQuery.isLoading ? (
              <div className="flex flex-col items-center gap-3 py-5">
                <div className="flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" style={{ color: "#6D4EDB" }} />
                  <span className="text-sm" style={{ color: "#7C6BA0" }}>Scoring compatibility…</span>
                </div>
              </div>
            ) : matchQuery.isError ? (
              <div className="text-center py-4">
                <p className="text-sm" style={{ color: "#9B7FE8" }}>Could not find matches right now</p>
              </div>
            ) : matchQuery.data && matchQuery.data.matchedActivities.length > 0 ? (
              <div className="flex flex-col gap-3">
                {matchQuery.data.matchedActivities.slice(0, 5).map((activity, idx) => {
                  const ms = (activity as any).matchScore as { vibe: number; interest: number; time: number; popularity: number; total: number } | undefined;
                  const total = ms?.total ?? 70;
                  const isExpanded = expandedActivity === activity.id;
                  return (
                    <div
                      key={activity.id}
                      className="rounded-xl overflow-hidden transition-all duration-200"
                      style={{
                        background: idx === 0 ? "linear-gradient(135deg, rgba(240,232,255,0.8), rgba(248,244,255,0.6))" : "rgba(248,244,255,0.5)",
                        border: idx === 0 ? "1.5px solid rgba(109,78,219,0.2)" : "1px solid rgba(200,180,255,0.15)",
                        animationDelay: `${idx * 80}ms`,
                      }}
                    >
                      {/* Main row */}
                      <button
                        className="w-full flex items-center gap-3 p-3 text-left active:scale-[0.98] transition-transform"
                        onClick={() => setExpandedActivity(isExpanded ? null : activity.id)}
                      >
                        <span className="text-2xl flex-shrink-0">{activity.emoji || "✨"}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: "#2D1B69" }}>{activity.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs" style={{ color: "#8B7AAD" }}>{activity.time}</span>
                            {activity.participantCount > 0 && (
                              <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "rgba(167,139,250,0.15)", color: "#6D4EDB" }}>
                                {activity.participantCount} joined
                              </span>
                            )}
                          </div>
                        </div>
                        {/* Compatibility Ring */}
                        {ms && (
                          <div className="flex-shrink-0">
                            <CompatRing
                              score={total}
                              label="Match"
                              color={total >= 80 ? "#6D4EDB" : total >= 60 ? "#8B6CE8" : "#A78BFA"}
                              size={52}
                            />
                          </div>
                        )}
                        <ChevronDown
                          size={14}
                          style={{
                            color: "#A78BFA",
                            flexShrink: 0,
                            transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 200ms ease",
                          }}
                        />
                      </button>

                      {/* Expanded breakdown */}
                      {isExpanded && ms && (
                        <div
                          className="px-4 pb-4"
                          style={{
                            borderTop: "1px solid rgba(200,180,255,0.15)",
                            paddingTop: 12,
                          }}
                        >
                          {/* Three mini rings */}
                          <div className="flex justify-around mb-3">
                            <CompatRing score={ms.vibe} label="Vibe" color="#8B6CE8" size={44} />
                            <CompatRing score={ms.interest} label="Interest" color="#6D4EDB" size={44} />
                            <CompatRing score={ms.time} label="Time" color="#A78BFA" size={44} />
                            <CompatRing score={ms.popularity} label="Popular" color="#C4B5FD" size={44} />
                          </div>
                          {/* Why this suits you */}
                          <div
                            className="rounded-lg px-3 py-2"
                            style={{ background: "rgba(180,160,240,0.1)", border: "1px solid rgba(200,180,255,0.2)" }}
                          >
                            <p className="text-xs" style={{ color: "#5A4A7A", lineHeight: 1.6 }}>
                              <span style={{ fontWeight: 600 }}>✨ Why this suits you: </span>
                              {ms.interest >= 24 ? "Strong activity match" : ms.vibe >= 20 ? "Great vibe alignment" : "Fits your schedule"}
                              {activity.participantCount > 0 ? ` · ${activity.participantCount} people already joined` : " · Be the first to join!"}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm" style={{ color: "#9B7FE8" }}>No matches yet — try shaking again!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
