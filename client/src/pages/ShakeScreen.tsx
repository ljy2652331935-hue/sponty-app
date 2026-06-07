/**
 * ShakeScreen — Main matching page
 * Design: Click the "Shake" title to trigger matching with an explosive
 * particle burst + shockwave ring effect. Connected to real backend.
 */

import { useState, useRef, useCallback } from "react";
import { Mic, Calendar, Loader2, ChevronDown, Clock } from "lucide-react";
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

export default function ShakeScreen() {
  const [selectedTime, setSelectedTime] = useState("Now");
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timeFrom, setTimeFrom] = useState("18:00");
  const [timeTo, setTimeTo] = useState("20:00");
  const [selectedActivities, setSelectedActivities] = useState<string[]>(["Coffee"]);
  const [inputText, setInputText] = useState("");
  const [particles, setParticles] = useState<Particle[]>([]);
  const [shockwave, setShockwave] = useState(false);
  const [titleBounce, setTitleBounce] = useState(false);
  const [analysis, setAnalysis] = useState<LumiAnalysis | null>(null);
  const [intentId, setIntentId] = useState<number | null>(null);
  const particleIdRef = useRef(0);

  // tRPC query for matching activities (only runs when intentId is set)
  const matchQuery = trpc.activity.match.useQuery(
    { intentId: intentId! },
    { enabled: !!intentId }
  );

  // tRPC mutation for analyzing intent
  const analyzeIntent = trpc.lumi.analyzeIntent.useMutation({
    onSuccess: (data) => {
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
      // Fallback on error
      setAnalysis({
        parsedTime: selectedTime,
        parsedActivity: selectedActivities.join(", "),
        parsedVibe: "Open to anything",
        lumiMessage: "收到了！让我帮你找找看~",
      });
    },
  });

  const toggleActivity = (label: string) => {
    setSelectedActivities((prev) =>
      prev.includes(label) ? prev.filter((a) => a !== label) : [...prev, label]
    );
  };

  const handleShakeClick = useCallback(() => {
    // Trigger title bounce
    setTitleBounce(true);
    setTimeout(() => setTitleBounce(false), 600);

    // Trigger shockwave
    setShockwave(true);
    setTimeout(() => setShockwave(false), 700);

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
            {ACTIVITIES.slice(5).map((act) => {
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

        {/* Lumi AI Parse Card — shows loading or result */}
        <div
          className="rounded-2xl p-4 flex gap-3 transition-all duration-200"
          style={{
            background: "linear-gradient(135deg, rgba(240,232,255,0.85), rgba(248,244,255,0.7))",
            border: "1px solid rgba(200,180,255,0.2)",
            opacity: isAnalyzing ? 0.7 : 1,
          }}
        >
          <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0" style={{ background: "white", boxShadow: "0 2px 8px rgba(150,120,200,0.12)" }}>
            <img src={LUMI_AVATAR} alt="Lumi" className="w-full h-full object-contain" />
          </div>
          <div className="flex-1">
            {isAnalyzing ? (
              <div className="flex items-center gap-2 py-3">
                <Loader2 size={16} className="animate-spin" style={{ color: "#6D4EDB" }} />
                <span className="text-sm" style={{ color: "#6D4EDB" }}>Lumi is thinking…</span>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between mb-2">
                  <p className="text-sm font-semibold italic" style={{ color: "#2D1B69", lineHeight: 1.4 }}>
                    "{analysis?.lumiMessage ?? "Got it — you want something relaxed tonight."}"
                  </p>
                  <span className="text-xs ml-1 sparkle-twinkle" style={{ color: "#C4B5FD" }}>✦</span>
                </div>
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
              </>
            )}
          </div>
        </div>
        {/* Matched Activities Results */}
        {intentId && (
          <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.8)", border: "1px solid rgba(200,180,255,0.15)" }}>
            <p className="text-sm font-semibold mb-3" style={{ color: "#2D1B69" }}>Matched Activities</p>
            {matchQuery.isLoading ? (
              <div className="flex items-center gap-2 py-4 justify-center">
                <Loader2 size={16} className="animate-spin" style={{ color: "#6D4EDB" }} />
                <span className="text-sm" style={{ color: "#7C6BA0" }}>Finding matches…</span>
              </div>
            ) : matchQuery.isError ? (
              <div className="text-center py-4">
                <p className="text-sm" style={{ color: "#9B7FE8" }}>Could not find matches right now</p>
              </div>
            ) : matchQuery.data && matchQuery.data.matchedActivities.length > 0 ? (
              <div className="flex flex-col gap-2">
                {matchQuery.data.matchedActivities.slice(0, 5).map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center gap-3 p-3 rounded-xl transition-all duration-150 active:scale-[0.98]"
                    style={{ background: "rgba(240,232,255,0.5)", border: "1px solid rgba(200,180,255,0.15)" }}
                  >
                    <span className="text-2xl">{activity.emoji || "\u2728"}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium" style={{ color: "#2D1B69" }}>{activity.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs" style={{ color: "#8B7AAD" }}>{activity.time}</span>
                        {activity.participantCount > 0 && (
                          <span className="text-xs" style={{ color: "#A78BFA" }}>
                            {activity.participantCount} joined
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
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
