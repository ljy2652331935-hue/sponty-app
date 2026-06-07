/**
 * ChatRoomScreen — Screen 4
 * Connected to real backend: chat.messages, chat.sendMessage, lumi.askLumi
 * Design: Soft Lavender Dream — Group chat room + Ask Lumi bottom sheet overlay
 */

import { useState, useRef, useEffect } from "react";
import { ArrowLeft, Phone, MoreVertical, Send, Sparkles, Loader2, X, AlertTriangle, Heart, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { mockChatRoomMessages, AVATARS } from "@/lib/mockData";

interface ChatRoomScreenProps {
  onBack: () => void;
  onOpenWhisper: () => void;
  conversationId?: number | string;
}

const LUMI_AVATAR = "https://d2xsxph8kpxj0f.cloudfront.net/310519663738049557/mGMa6ET3n7Mss6WgM5gS4R/lumi-avatar-pink-R76fDx55DYPosYNk9JfiV4.webp";

function LumiAvatar({ size = 36 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.45,
        boxShadow: "0 2px 10px oklch(0.55 0.22 290 / 0.4)",
        flexShrink: 0,
      }}
    >
      <img src={LUMI_AVATAR} alt="Lumi" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
    </div>
  );
}

// ─── Vibe chip ────────────────────────────────────────────────────────────────
function VibeChip({ icon, label }: { icon: string; label: string }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "5px 11px",
        borderRadius: 999,
        background: "oklch(0.96 0.025 290)",
        border: "1.5px solid oklch(0.88 0.06 290)",
        fontSize: 12,
        color: "oklch(0.38 0.18 290)",
        fontWeight: 500,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontSize: 13 }}>{icon}</span>
      {label}
    </div>
  );
}

// ─── Watch-out chip ───────────────────────────────────────────────────────────
function WatchOutChip({ icon, label }: { icon: string; label: string }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "5px 11px",
        borderRadius: 999,
        background: "oklch(0.97 0.01 75)",
        border: "1.5px solid oklch(0.88 0.04 75)",
        fontSize: 12,
        color: "oklch(0.42 0.08 60)",
        fontWeight: 500,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontSize: 13 }}>{icon}</span>
      {label}
    </div>
  );
}

// ─── Section label ────────────────────────────────────────────────────────────
function SectionLabel({ icon, text, color = "oklch(0.38 0.18 290)" }: { icon: React.ReactNode; text: string; color?: string }) {
  return (
    <div className="flex items-center gap-1.5 mb-2">
      <span style={{ color, display: "flex", alignItems: "center" }}>{icon}</span>
      <span style={{ fontSize: 12, fontWeight: 700, color, letterSpacing: "0.02em" }}>{text}</span>
    </div>
  );
}

function AskLumiSheet({
  onClose,
  onUseThis,
  conversationId,
}: {
  onClose: () => void;
  onUseThis: (text: string) => void;
  conversationId?: number;
}) {
  const [lumiQuestion, setLumiQuestion] = useState("");
  const [variantMode, setVariantMode] = useState<"default" | "playful">("default");

  const askLumi = trpc.lumi.askLumi.useMutation();

  const handleAsk = () => {
    if (!lumiQuestion.trim() || !conversationId) return;
    askLumi.mutate({
      conversationId,
      chatContext: [],
      userIntent: lumiQuestion.trim(),
    });
  };

  const data = askLumi.data;

  // ── Derived display values ─────────────────────────────────────────────────
  const coachingBubbles: string[] = (data?.coaching as string[]) ?? [];
  const suggestion: string =
    (data?.suggestion as string) ?? "That place sounds nice. Do you usually like quieter spots like that?";

  // Your vibe right now — from emotionDetected or coaching
  const vibes: Array<{ icon: string; label: string }> =
    data && (data as any).emotionDetected?.length
      ? (data as any).emotionDetected.slice(0, 3).map((e: string) => ({
          icon: e.includes("anxious") || e.includes("nervous") ? "〜" : e.includes("want") ? "💭" : "😊",
          label: e,
        }))
      : [
          { icon: "〜", label: "A bit nervous" },
          { icon: "💭", label: "Want to keep talking" },
          { icon: "😊", label: "Worried about awkwardness" },
        ];

  // Watch-outs — from riskFlags or defaults
  const watchOuts: Array<{ icon: string; label: string }> =
    data && (data as any).riskFlags?.length
      ? (data as any).riskFlags.slice(0, 3).map((r: string) => ({ icon: "ⓘ", label: r }))
      : [
          { icon: "ⓘ", label: "Not specific enough" },
          { icon: "💬", label: "Seems like nothing to say" },
          { icon: "👤", label: "A bit pushy" },
        ];

  // What I think you mean
  const interpretation: string =
    coachingBubbles[0] ??
    "You want to keep the conversation going, but you're not sure how to continue naturally.";

  // Metrics
  const riskLevel: string = (data as any)?.riskLevel ?? "Low";
  const confidence: number = Math.round(((data as any)?.confidence ?? 0.92) * 100);
  const voiceMatch: number = Math.round(((data as any)?.userVoiceMatch ?? 0.88) * 100);

  // Playful variant — slightly reworded suggestion
  const playfulSuggestion = suggestion.replace(/\?$/, " How does that sound? 😄");

  const displaySuggestion = variantMode === "playful" ? playfulSuggestion : suggestion;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
      }}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "oklch(0.22 0.12 290 / 0.35)",
          backdropFilter: "blur(3px)",
        }}
      />

      {/* Sheet */}
      <div
        className="glass-sheet sheet-enter"
        style={{
          position: "relative",
          borderRadius: "24px 24px 0 0",
          padding: "0 0 8px",
          maxHeight: "88%",
          overflowY: "auto",
        }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div style={{ width: 36, height: 4, borderRadius: 2, background: "oklch(0.85 0.04 290)" }} />
        </div>

        <div className="px-5 pb-2">
          {/* ── Header ────────────────────────────────────────────────────── */}
          <div className="flex items-center gap-3 mb-4">
            <LumiAvatar size={46} />
            <div className="flex-1">
              <div className="flex items-center gap-1">
                <span style={{ fontSize: 18, fontWeight: 700, color: "oklch(0.22 0.18 290)" }}>Ask Lumi</span>
                <span className="sparkle" style={{ fontSize: 12, color: "oklch(0.55 0.22 290)" }}>✦</span>
              </div>
              <div className="flex items-center gap-1">
                <span style={{ fontSize: 11, color: "oklch(0.62 0.1 290)" }}>🔒 Only you can see this</span>
              </div>
            </div>
            <button
              onClick={onClose}
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: "oklch(0.93 0.03 290)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "oklch(0.55 0.15 290)",
                flexShrink: 0,
              }}
            >
              <X size={15} />
            </button>
          </div>

          {/* ── Question Input ─────────────────────────────────────────────── */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={lumiQuestion}
              onChange={(e) => setLumiQuestion(e.target.value)}
              placeholder="Ask Lumi for help…"
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
              style={{
                flex: 1,
                border: "1.5px solid oklch(0.88 0.04 290)",
                borderRadius: 12,
                padding: "10px 14px",
                fontSize: 14,
                outline: "none",
                background: "oklch(0.975 0.008 75)",
                color: "oklch(0.22 0.18 290)",
                fontFamily: "'DM Sans', sans-serif",
              }}
            />
            <button
              onClick={handleAsk}
              disabled={askLumi.isPending || !lumiQuestion.trim()}
              style={{
                padding: "10px 16px",
                borderRadius: 12,
                background: "linear-gradient(135deg, oklch(0.38 0.18 290), oklch(0.45 0.22 290))",
                color: "white",
                fontSize: 13,
                fontWeight: 600,
                opacity: askLumi.isPending || !lumiQuestion.trim() ? 0.6 : 1,
                flexShrink: 0,
              }}
            >
              {askLumi.isPending ? <Loader2 size={14} className="animate-spin" /> : "Ask"}
            </button>
          </div>

          {/* ── Lumi coaching bubbles ──────────────────────────────────────── */}
          {askLumi.isPending ? (
            <div className="bubble-lumi flex items-center gap-2 mb-4" style={{ borderRadius: 14 }}>
              <Loader2 size={14} className="animate-spin" style={{ color: "oklch(0.55 0.22 290)" }} />
              <span>Lumi is thinking…</span>
            </div>
          ) : (
            <div className="flex flex-col gap-2 mb-4">
              {coachingBubbles.length > 0 ? (
                coachingBubbles.slice(0, 2).map((b, i) => (
                  <div key={i} className="bubble-lumi" style={{ borderRadius: 14 }}>
                    <span className="sparkle" style={{ fontSize: 10, marginRight: 4 }}>✦</span>
                    {b}
                  </div>
                ))
              ) : (
                <>
                  <div className="bubble-lumi" style={{ borderRadius: 14 }}>
                    <span className="sparkle" style={{ fontSize: 10, marginRight: 4 }}>✦</span>
                    Mind went blank?
                  </div>
                  <div className="bubble-lumi" style={{ borderRadius: 14 }}>
                    <span className="sparkle" style={{ fontSize: 10, marginRight: 4 }}>✦</span>
                    No worries, I got you.
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── Your vibe right now ────────────────────────────────────────── */}
          <div
            style={{
              background: "oklch(0.975 0.01 290)",
              borderRadius: 14,
              padding: "12px 14px",
              border: "1px solid oklch(0.9 0.04 290)",
              marginBottom: 12,
            }}
          >
            <SectionLabel
              icon={<Heart size={12} />}
              text="Your vibe right now"
              color="oklch(0.5 0.18 290)"
            />
            {/* Two-column layout: your state (purple) vs their likely feel (teal) */}
            <div className="flex gap-2 mb-1.5">
              <div
                style={{
                  flex: 1,
                  background: "oklch(0.93 0.06 290 / 0.4)",
                  borderRadius: 10,
                  padding: "6px 8px",
                  border: "1px solid oklch(0.85 0.08 290 / 0.5)",
                }}
              >
                <div style={{ fontSize: 10, fontWeight: 700, color: "oklch(0.45 0.18 290)", marginBottom: 4, letterSpacing: "0.04em" }}>YOU</div>
                <div className="flex flex-col gap-1">
                  {vibes.slice(0, 2).map((v, i) => (
                    <VibeChip key={i} icon={v.icon} label={v.label} />
                  ))}
                </div>
              </div>
              <div
                style={{
                  flex: 1,
                  background: "oklch(0.93 0.06 195 / 0.3)",
                  borderRadius: 10,
                  padding: "6px 8px",
                  border: "1px solid oklch(0.82 0.08 195 / 0.4)",
                }}
              >
                <div style={{ fontSize: 10, fontWeight: 700, color: "oklch(0.38 0.15 195)", marginBottom: 4, letterSpacing: "0.04em" }}>THEM (LIKELY)</div>
                <div className="flex flex-col gap-1">
                  {vibes.length > 2 ? (
                    <VibeChip key="them" icon={vibes[2].icon} label={vibes[2].label} />
                  ) : (
                    <VibeChip icon="💭" label="Curious" />
                  )}
                  <VibeChip icon="😊" label="Open" />
                </div>
              </div>
            </div>
          </div>

          {/* ── Watch-outs ─────────────────────────────────────────────────── */}
          <div
            style={{
              background: "oklch(0.98 0.008 75)",
              borderRadius: 14,
              padding: "12px 14px",
              border: "1px solid oklch(0.91 0.03 75)",
              marginBottom: 12,
            }}
          >
            <SectionLabel
              icon={<AlertTriangle size={12} />}
              text="Watch-outs"
              color="oklch(0.5 0.1 60)"
            />
            <div className="flex flex-wrap gap-2">
              {watchOuts.map((w, i) => (
                <WatchOutChip key={i} icon={w.icon} label={w.label} />
              ))}
            </div>
          </div>

          {/* ── What I think you mean ──────────────────────────────────────── */}
          <div
            style={{
              background: "oklch(0.975 0.008 75)",
              borderRadius: 14,
              padding: "12px 14px",
              border: "1px solid oklch(0.9 0.04 290)",
              marginBottom: 12,
            }}
          >
            <SectionLabel
              icon={<Zap size={12} />}
              text="What I think you mean"
              color="oklch(0.45 0.18 290)"
            />
            <p style={{ fontSize: 13, color: "oklch(0.38 0.12 290)", lineHeight: 1.6, margin: 0 }}>
              {interpretation}
            </p>
          </div>

          {/* ── Try sending this ───────────────────────────────────────────── */}
          <div
            style={{
              background: "linear-gradient(135deg, oklch(0.9 0.06 290 / 0.7), oklch(0.85 0.09 290 / 0.5))",
              borderRadius: 16,
              padding: "14px",
              border: "1.5px solid oklch(0.82 0.08 290)",
              marginBottom: 14,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Decorative sparkles */}
            <span
              className="sparkle"
              style={{
                position: "absolute",
                top: 10,
                right: 14,
                fontSize: 14,
                color: "oklch(0.55 0.22 290)",
                opacity: 0.6,
              }}
            >
              ✦
            </span>
            <span
              className="sparkle"
              style={{
                position: "absolute",
                bottom: 14,
                right: 30,
                fontSize: 10,
                color: "oklch(0.55 0.22 290)",
                opacity: 0.4,
              }}
            >
              ✦
            </span>

            <div className="flex items-center gap-2 mb-2">
              <Send size={13} style={{ color: "oklch(0.38 0.18 290)" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "oklch(0.38 0.18 290)" }}>Try sending this</span>
            </div>
            <p
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: "oklch(0.22 0.18 290)",
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              {displaySuggestion}
            </p>
          </div>

          {/* ── Action buttons ─────────────────────────────────────────────── */}
          <div className="flex gap-2 mb-3">
            {/* Use this */}
            <button
              onClick={() => onUseThis(displaySuggestion)}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                padding: "11px 0",
                borderRadius: 999,
                background: "linear-gradient(135deg, oklch(0.38 0.18 290), oklch(0.45 0.22 290))",
                color: "white",
                fontSize: 14,
                fontWeight: 700,
                boxShadow: "0 4px 14px oklch(0.38 0.18 290 / 0.35)",
              }}
            >
              <Send size={14} />
              Use this
            </button>

            {/* More playful */}
            <button
              onClick={() => setVariantMode(variantMode === "playful" ? "default" : "playful")}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                padding: "11px 0",
                borderRadius: 999,
                border: `1.5px solid ${variantMode === "playful" ? "oklch(0.55 0.22 290)" : "oklch(0.85 0.05 290)"}`,
                background: variantMode === "playful" ? "oklch(0.93 0.05 290)" : "transparent",
                color: variantMode === "playful" ? "oklch(0.38 0.18 290)" : "oklch(0.55 0.15 290)",
                fontSize: 13,
                fontWeight: 600,
                transition: "all 180ms ease",
              }}
            >
              <span style={{ fontSize: 14 }}>😄</span>
              More playful
            </button>

            {/* Cancel */}
            <button
              onClick={onClose}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                padding: "11px 14px",
                borderRadius: 999,
                border: "1.5px solid oklch(0.88 0.04 290)",
                color: "oklch(0.62 0.1 290)",
                fontSize: 13,
                fontWeight: 600,
                background: "transparent",
                whiteSpace: "nowrap",
              }}
            >
              <X size={13} />
              Cancel
            </button>
          </div>

          {/* ── Metrics bar ────────────────────────────────────────────────── */}
          <div
            className="flex items-center justify-center gap-2"
            style={{ fontSize: 11, color: "oklch(0.68 0.08 290)", paddingBottom: 4 }}
          >
            <span>
              Risk:{" "}
              <span
                style={{
                  color:
                    riskLevel === "high"
                      ? "oklch(0.5 0.18 30)"
                      : riskLevel === "medium"
                        ? "oklch(0.55 0.15 60)"
                        : "oklch(0.5 0.15 145)",
                  fontWeight: 600,
                }}
              >
                {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)}
              </span>
            </span>
            <span style={{ opacity: 0.4 }}>·</span>
            <span>
              Confidence:{" "}
              <span style={{ fontWeight: 600, color: "oklch(0.45 0.15 290)" }}>{confidence}%</span>
            </span>
            <span style={{ opacity: 0.4 }}>·</span>
            <span>
              Voice Match:{" "}
              <span style={{ fontWeight: 600, color: "oklch(0.45 0.15 290)" }}>{voiceMatch}%</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatRoomScreen({ onBack, onOpenWhisper, conversationId }: ChatRoomScreenProps) {
  const [showAskLumi, setShowAskLumi] = useState(false);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  // "demo" is a special string id that bypasses all API calls
  const isDemoMode = !conversationId || conversationId === "demo" || !user;
  const activeConvId = isDemoMode ? 0 : (conversationId as number);

  // Fetch messages — only when user is logged in and not in demo mode
  const messagesQuery = trpc.chat.messages.useQuery(
    { conversationId: activeConvId, limit: 50 },
    { enabled: !isDemoMode && !!user && activeConvId > 0 }
  );

  const sendMessage = trpc.chat.sendMessage.useMutation({
    onSuccess: () => {
      messagesQuery.refetch();
      setInputText("");
    },
  });

  // Use mock messages in demo mode, or when no real messages exist
  const hasRealMessages = !isDemoMode && !!user && !messagesQuery.isLoading && (messagesQuery.data?.length ?? 0) > 0;
  const isUsingMockMessages = !hasRealMessages;
  const messages = hasRealMessages ? messagesQuery.data : null;

  const messageCount = isUsingMockMessages ? mockChatRoomMessages.length : (messages?.length ?? 0);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messageCount]);

  const handleSend = (text?: string) => {
    const content = text ?? inputText.trim();
    if (!content) return;
    sendMessage.mutate({ conversationId: activeConvId, content, messageType: "text" });
    if (!text) setInputText("");
  };

  return (
    <div
      className="screen-enter flex flex-col"
      style={{ height: "100%", position: "relative", background: "oklch(0.978 0.012 60)" }}
    >
      {/* Header */}
      <div
        style={{
          padding: isUsingMockMessages ? "10px 16px 8px" : "10px 16px",
          borderBottom: "1px solid oklch(0.93 0.03 290)",
          background: "white",
          flexShrink: 0,
        }}
      >
        {isUsingMockMessages ? (
          // ── Demo dual-person header (Pat & Lucy style) ──────────────────────
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* Back button */}
            <button onClick={onBack} style={{ color: "oklch(0.38 0.18 290)", padding: "4px 8px 4px 0", flexShrink: 0 }}>
              <ArrowLeft size={20} />
            </button>

            {/* Left person: Lucy (self) */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, flexShrink: 0 }}>
              <div style={{ position: "relative" }}>
                <img
                  src={AVATARS.jiayi}
                  alt="Lucy"
                  style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover", border: "2.5px solid oklch(0.82 0.12 290)" }}
                />
                {/* Lumi sprite badge */}
                <div style={{
                  position: "absolute", bottom: -6, left: -6,
                  width: 22, height: 22, borderRadius: "50%",
                  background: "linear-gradient(135deg, oklch(0.78 0.14 290), oklch(0.68 0.2 290))",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, border: "1.5px solid white", boxShadow: "0 1px 4px oklch(0 0 0 / 0.15)"
                }}>✦</div>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "oklch(0.22 0.18 290)" }}>Lucy</span>
              <span style={{ fontSize: 10, color: "oklch(0.55 0.18 290)", fontWeight: 600 }}>✦ Lv. 12</span>
            </div>

            {/* Center: relationship label */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 1, padding: "0 8px" }}>
              <span style={{ fontSize: 10, color: "oklch(0.68 0.1 290)", letterSpacing: "0.06em" }}>✦ 🌙 ✦</span>
              <span style={{ fontSize: 11, color: "oklch(0.55 0.15 290)", fontWeight: 500, textAlign: "center", lineHeight: 1.3 }}>Getting to{"\n"}know each other</span>
            </div>

            {/* Right person: Pat */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, flexShrink: 0 }}>
              <div style={{ position: "relative" }}>
                <img
                  src={AVATARS.ethan}
                  alt="Pat"
                  style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover", border: "2.5px solid oklch(0.85 0.1 290)" }}
                />
                {/* Lumi sprite badge */}
                <div style={{
                  position: "absolute", bottom: -6, right: -6,
                  width: 22, height: 22, borderRadius: "50%",
                  background: "linear-gradient(135deg, oklch(0.85 0.1 320), oklch(0.75 0.15 320))",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, border: "1.5px solid white", boxShadow: "0 1px 4px oklch(0 0 0 / 0.15)"
                }}>✦</div>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "oklch(0.22 0.18 290)" }}>Pat</span>
              <span style={{ fontSize: 10, color: "oklch(0.55 0.18 290)", fontWeight: 600 }}>✦ Lv. 18</span>
            </div>

            {/* More button */}
            <button style={{ color: "oklch(0.38 0.18 290)", padding: "4px 0 4px 8px", flexShrink: 0 }}><MoreVertical size={20} /></button>
          </div>
        ) : (
          // ── Standard header for real conversations ────────────────────────────
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={onBack} style={{ color: "oklch(0.38 0.18 290)", padding: 4 }}>
              <ArrowLeft size={22} />
            </button>
            <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, oklch(0.85 0.08 290), oklch(0.78 0.12 290))", flexShrink: 0 }}>
              <span className="text-sm">💬</span>
            </div>
            <div className="flex-1">
              <span style={{ fontSize: 15, fontWeight: 700, color: "oklch(0.22 0.18 290)" }}>Chat 💜</span>
              <div style={{ fontSize: 12, color: "oklch(0.62 0.1 290)" }}>3 members online</div>
            </div>
            <button style={{ color: "oklch(0.38 0.18 290)" }}><Phone size={20} /></button>
            <button style={{ color: "oklch(0.38 0.18 290)" }}><MoreVertical size={20} /></button>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4" style={{ minHeight: 0 }}>
        {(!!user && messagesQuery.isLoading) ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 size={20} className="animate-spin" style={{ color: "oklch(0.55 0.22 290)" }} />
          </div>
        ) : isUsingMockMessages ? (
          // ── Demo scenario: Southbank walk → ramen plan ──────────────────────
          <>
            {/* Date label */}
            <div className="flex justify-center mb-5">
              <span style={{ fontSize: 11, color: "oklch(0.65 0.08 290)", background: "oklch(0.93 0.03 290 / 0.7)", padding: "3px 14px", borderRadius: 999, fontWeight: 500 }}>Today · 8:41 PM</span>
            </div>
            {mockChatRoomMessages.map((msg) => {
              // ── Lumi coaching bubble (sprite style) ──────────────────────
              if (msg.type === "lumi") {
                return (
                  <div key={msg.id} className="flex items-end gap-2 mb-4 mx-1">
                    {/* Lumi sprite avatar */}
                    <div
                      style={{
                        width: 36, height: 36, borderRadius: "50%",
                        background: "linear-gradient(135deg, oklch(0.88 0.1 320), oklch(0.78 0.18 290))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 17, flexShrink: 0,
                        boxShadow: "0 3px 10px oklch(0.55 0.22 290 / 0.3)",
                        border: "2px solid white",
                      }}
                    >
                      ✨
                    </div>
                    <div
                      style={{
                        background: "linear-gradient(135deg, oklch(0.92 0.05 290 / 0.95), oklch(0.88 0.08 290 / 0.9))",
                        border: "1px solid oklch(0.84 0.09 290)",
                        borderRadius: "16px 16px 16px 4px",
                        padding: "10px 14px",
                        fontSize: 13,
                        color: "oklch(0.32 0.18 290)",
                        fontStyle: "italic",
                        maxWidth: "78%",
                        lineHeight: 1.6,
                        boxShadow: "0 2px 10px oklch(0.55 0.22 290 / 0.15)",
                      }}
                    >
                      <span style={{ fontSize: 9.5, fontWeight: 800, color: "oklch(0.5 0.22 290)", display: "block", marginBottom: 4, fontStyle: "normal", letterSpacing: "0.08em" }}>✦ LUMI</span>
                      {msg.text}
                    </div>
                  </div>
                );
              }
              // ── Regular message bubble ────────────────────────────────────
              return (
                <div key={msg.id} className={`flex mb-2 ${msg.isSelf ? "justify-end items-end gap-2" : "items-end gap-2"}`}>
                  {/* Avatar for other person (left) */}
                  {!msg.isSelf && (
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <img
                        src={msg.avatar ?? AVATARS.jiayi}
                        alt={msg.sender}
                        style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover", border: "2px solid white", boxShadow: "0 1px 6px oklch(0 0 0 / 0.1)" }}
                      />
                      <div style={{
                        position: "absolute", bottom: -2, right: -2,
                        width: 14, height: 14, borderRadius: "50%",
                        background: "oklch(0.55 0.22 290)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 7, color: "white", border: "1.5px solid white"
                      }}>★</div>
                    </div>
                  )}
                  <div style={{ maxWidth: "70%", display: "flex", flexDirection: "column", alignItems: msg.isSelf ? "flex-end" : "flex-start" }}>
                    <div
                      className={msg.isSelf ? "bubble-sent-me" : "bubble-sent-them"}
                    >
                      {msg.text}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 3, flexDirection: msg.isSelf ? "row-reverse" : "row" }}>
                      {msg.reactions && (msg.reactions as Array<{ emoji: string; count: number }>).map((r, i) => (
                        <span key={i} style={{ fontSize: 11, background: "white", border: "1px solid oklch(0.9 0.04 290)", borderRadius: 999, padding: "1px 7px", boxShadow: "0 1px 3px oklch(0 0 0 / 0.06)" }}>
                          {r.emoji} {r.count}
                        </span>
                      ))}
                      <span style={{ fontSize: 10, color: "oklch(0.72 0.06 290)" }}>{msg.time}</span>
                    </div>
                  </div>
                  {/* Avatar for self (right) */}
                  {msg.isSelf && (
                    <div style={{ flexShrink: 0 }}>
                      <img
                        src={AVATARS.jiayi}
                        alt="Lucy"
                        style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover", border: "2px solid white", boxShadow: "0 1px 6px oklch(0 0 0 / 0.1)" }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </>
        ) : (
          // ── Real backend messages ──────────────────────────────────────────
          (messages ?? []).map((msg) => {
            const isMe = msg.message.senderId === user?.id;
            return (
              <div key={msg.message.id} className={`flex mb-3 ${isMe ? "justify-end" : "items-start gap-2"}`}>
                {!isMe && (
                  <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "oklch(0.93 0.04 290)", flexShrink: 0 }}>
                    <span className="text-xs">👤</span>
                  </div>
                )}
                <div className={isMe ? "bubble-sent-me" : "bubble-sent-them"} style={{ fontSize: 13, maxWidth: "75%" }}>
                  {msg.message.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div
        style={{
          padding: "10px 14px 14px",
          borderTop: "1px solid oklch(0.93 0.03 290)",
          background: "white",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >

        {/* Text input pill */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            background: "oklch(0.96 0.02 290 / 0.6)",
            borderRadius: 999,
            border: "1.5px solid oklch(0.9 0.05 290)",
            padding: "9px 14px",
          }}
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type a message..."
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              background: "transparent",
              fontSize: 14,
              color: "oklch(0.32 0.18 290)",
              fontFamily: "'DM Sans', sans-serif",
            }}
            className="placeholder:text-[oklch(0.72_0.06_290)]"
          />
        </div>

        {/* Ask Lumi pill button */}
        <button
          onClick={() => setShowAskLumi(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "9px 14px",
            borderRadius: 999,
            background: "oklch(0.96 0.02 290 / 0.6)",
            border: "1.5px solid oklch(0.9 0.05 290)",
            color: "oklch(0.42 0.18 290)",
            fontSize: 13,
            fontWeight: 600,
            flexShrink: 0,
            whiteSpace: "nowrap",
          }}
        >
          <Sparkles size={13} style={{ color: "oklch(0.55 0.22 290)" }} />
          Ask Lumi
        </button>

        {/* Send button */}
        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim() || sendMessage.isPending}
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "linear-gradient(135deg, oklch(0.55 0.22 290), oklch(0.45 0.24 290))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: "0 3px 10px oklch(0.48 0.22 290 / 0.4)",
            opacity: inputText.trim() ? 1 : 0.5,
            transition: "opacity 200ms ease, transform 100ms ease",
          }}
        >
          <Send size={16} color="white" />
        </button>
      </div>

      {/* Ask Lumi overlay */}
      {showAskLumi && (
        <AskLumiSheet
          onClose={() => setShowAskLumi(false)}
          onUseThis={(text) => {
            handleSend(text);
            setShowAskLumi(false);
          }}
          conversationId={isDemoMode ? undefined : activeConvId}
        />
      )}
    </div>
  );
}
