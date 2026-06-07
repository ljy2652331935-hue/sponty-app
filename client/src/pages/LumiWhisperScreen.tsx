/**
 * LumiWhisperScreen — Screen 5
 * Connected to real backend: lumi.whisper.getSession, messages, send
 * Design: Soft Lavender Dream — Chat room background + Lumi Whisper private multi-turn panel
 */

import { useState, useRef, useEffect } from "react";
import { ArrowLeft, Phone, Video, MoreVertical, Send, X, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface LumiWhisperScreenProps {
  onBack: () => void;
  conversationId?: number;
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

const quickChips = [
  { icon: "💬", text: "Help me reply" },
  { icon: "🤔", text: "What does she mean?" },
  { icon: "✨", text: "Can I send this?" },
  { icon: "💜", text: "Ask her out" },
];

export default function LumiWhisperScreen({ onBack, conversationId }: LumiWhisperScreenProps) {
  const [whisperInput, setWhisperInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeConvId = conversationId ?? 1;

  // Get or create whisper session
  const sessionQuery = trpc.lumi.whisper.getSession.useQuery(
    { conversationId: activeConvId },
    { enabled: !!activeConvId }
  );

  const sessionId = sessionQuery.data?.id;

  // Fetch whisper messages
  const messagesQuery = trpc.lumi.whisper.messages.useQuery(
    { sessionId: sessionId!, limit: 30 },
    { enabled: !!sessionId }
  );

  // Send whisper message
  const sendWhisper = trpc.lumi.whisper.send.useMutation({
    onSuccess: () => {
      setWhisperInput("");
      messagesQuery.refetch();
    },
  });

  const messages = messagesQuery.data ?? [];

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = (text?: string) => {
    const content = text ?? whisperInput.trim();
    if (!content || !sessionId) return;
    sendWhisper.mutate({
      sessionId,
      content,
      chatContext: [],
    });
    if (!text) setWhisperInput("");
  };

  return (
    <div
      className="screen-enter flex flex-col"
      style={{ height: "100%", position: "relative", background: "oklch(0.975 0.008 75)" }}
    >
      {/* Chat Room Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 16px",
          borderBottom: "1px solid oklch(0.92 0.03 290)",
          background: "white",
          flexShrink: 0,
        }}
      >
        <button onClick={onBack} style={{ color: "oklch(0.38 0.18 290)", padding: 4 }}>
          <ArrowLeft size={22} />
        </button>

        <div style={{ position: "relative", width: 44, height: 36, flexShrink: 0 }}>
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, rgba(210,195,255,0.5), rgba(190,170,240,0.4))",
              position: "absolute", top: 0, left: 0, border: "2px solid white",
            }}
          >
            <span className="text-xs">💬</span>
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-1">
            <span style={{ fontSize: 15, fontWeight: 700, color: "oklch(0.22 0.18 290)" }}>Chat 💜</span>
            <span style={{ fontSize: 13 }}>🔒</span>
          </div>
          <span style={{ fontSize: 12, color: "oklch(0.62 0.1 290)" }}>Whisper mode</span>
        </div>

        <button style={{ color: "oklch(0.38 0.18 290)" }}><Phone size={20} /></button>
        <button style={{ color: "oklch(0.38 0.18 290)" }}><Video size={20} /></button>
        <button style={{ color: "oklch(0.38 0.18 290)" }}><MoreVertical size={20} /></button>
      </div>

      {/* Background Chat Messages (placeholder context) */}
      <div
        className="flex-1 overflow-hidden px-4 py-3"
        style={{ maxHeight: 120, flexShrink: 0, opacity: 0.5 }}
      >
        <div className="flex items-start gap-2 mb-3">
          <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "oklch(0.93 0.04 290)", flexShrink: 0 }}>
            <span className="text-xs">👤</span>
          </div>
          <div>
            <div className="bubble-received" style={{ fontSize: 13 }}>That coffee place you mentioned last time was amazing! ☕</div>
          </div>
        </div>
        <div className="flex justify-end mb-3">
          <div className="bubble-sent" style={{ fontSize: 13 }}>Right! The vibe there is so chill 🤤</div>
        </div>
      </div>

      {/* Lumi Whisper Panel */}
      <div
        className="glass-sheet sheet-enter"
        style={{
          borderRadius: "24px 24px 0 0",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div style={{ width: 36, height: 4, borderRadius: 2, background: "oklch(0.85 0.04 290)" }} />
        </div>

        {/* Whisper Header */}
        <div className="flex items-center gap-3 px-5 py-2">
          <LumiAvatar size={40} />
          <div className="flex-1">
            <div className="flex items-center gap-1">
              <span style={{ fontSize: 16, fontWeight: 700, color: "oklch(0.22 0.18 290)" }}>Lumi Whisper</span>
              <span className="sparkle" style={{ fontSize: 12, color: "oklch(0.55 0.22 290)" }}>✦</span>
            </div>
            <div className="flex items-center gap-1">
              <span style={{ fontSize: 11, color: "oklch(0.62 0.1 290)" }}>🔒 Only you can see this</span>
            </div>
          </div>
          <button
            onClick={onBack}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "oklch(0.93 0.04 290)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "oklch(0.55 0.15 290)",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Whisper Messages */}
        <div
          className="flex-1 overflow-y-auto no-scrollbar px-4 py-2"
          style={{ minHeight: 0 }}
        >
          {sessionQuery.isLoading || messagesQuery.isLoading ? (
            <div className="flex items-center gap-2 py-6 justify-center">
              <Loader2 size={16} className="animate-spin" style={{ color: "oklch(0.55 0.22 290)" }} />
              <span className="text-sm" style={{ color: "oklch(0.62 0.1 290)" }}>Connecting to Lumi…</span>
            </div>
          ) : messages.length > 0 ? (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex mb-3 ${msg.role === "user" ? "justify-end" : "items-start gap-2"}`}
              >
                {msg.role === "lumi" && <LumiAvatar size={28} />}
                <div style={{ maxWidth: "80%" }}>
                  {msg.role === "lumi" && (
                    <p style={{ fontSize: 11, fontWeight: 600, color: "oklch(0.55 0.22 290)", marginBottom: 2 }}>Lumi</p>
                  )}
                  <div className={msg.role === "user" ? "bubble-sent" : "bubble-lumi"}>
                    {msg.content}
                  </div>
                  <span
                    style={{
                      fontSize: 11,
                      color: "oklch(0.72 0.08 290)",
                      marginTop: 2,
                      display: "block",
                      textAlign: msg.role === "user" ? "right" : "left",
                    }}
                  >
                    {new Date(msg.createdAt as number).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-6">
              <LumiAvatar size={48} />
              <p className="text-sm mt-3" style={{ color: "oklch(0.45 0.15 290)", fontWeight: 600 }}>
                Hey! I'm here to help ✦
              </p>
              <p className="text-xs mt-1" style={{ color: "oklch(0.62 0.1 290)" }}>
                Ask me anything about this conversation
              </p>
            </div>
          )}

          {/* Lumi suggestion card from latest response */}
          {(sendWhisper.data as any)?.suggestion && (
            <div
              style={{
                background: "linear-gradient(135deg, oklch(0.93 0.04 290), oklch(0.88 0.07 290 / 0.6))",
                borderRadius: 16,
                padding: "12px 14px",
                border: "1px solid oklch(0.85 0.06 290)",
                marginTop: 4,
                marginBottom: 8,
              }}
            >
              <div className="flex items-center gap-1 mb-2">
                <span className="sparkle" style={{ fontSize: 12, color: "oklch(0.55 0.22 290)" }}>✦</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "oklch(0.38 0.18 290)" }}>Lumi suggests</span>
              </div>
              <p style={{ fontSize: 14, color: "oklch(0.28 0.18 290)", lineHeight: 1.5, marginBottom: 10 }}>
                {(sendWhisper.data as any)?.suggestion}
              </p>
              <div className="flex gap-2">
                <button
                  className="btn-join flex items-center gap-1"
                  style={{ flex: 1, padding: "8px 0", justifyContent: "center", fontSize: 13 }}
                >
                  ✨ Use this
                </button>
                <button
                  style={{
                    flex: 1,
                    padding: "8px 0",
                    borderRadius: 999,
                    border: "1.5px solid oklch(0.78 0.09 290)",
                    color: "oklch(0.38 0.18 290)",
                    fontSize: 13,
                    fontWeight: 600,
                    background: "transparent",
                  }}
                >
                  😊 More casual
                </button>
              </div>
            </div>
          )}

          {/* Loading indicator for sending */}
          {sendWhisper.isPending && (
            <div className="flex items-start gap-2 mb-3">
              <LumiAvatar size={28} />
              <div className="bubble-lumi flex items-center gap-2">
                <Loader2 size={12} className="animate-spin" style={{ color: "oklch(0.55 0.22 290)" }} />
                <span>Thinking…</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Whisper Input */}
        <div style={{ padding: "8px 16px 4px", flexShrink: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "oklch(0.975 0.008 75)",
              borderRadius: 999,
              border: "1.5px solid oklch(0.88 0.05 290)",
              padding: "8px 8px 8px 14px",
            }}
          >
            <span className="sparkle" style={{ fontSize: 14, color: "oklch(0.55 0.22 290)" }}>✦</span>
            <input
              type="text"
              value={whisperInput}
              onChange={(e) => setWhisperInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask Lumi privately…"
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: 14,
                color: "oklch(0.38 0.18 290)",
                fontFamily: "'DM Sans', sans-serif",
              }}
              className="placeholder:text-[oklch(0.75_0.08_290)]"
            />
            <button
              onClick={() => handleSend()}
              disabled={!whisperInput.trim() || sendWhisper.isPending}
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: whisperInput.trim() ? "oklch(0.38 0.18 290)" : "oklch(0.85 0.04 290)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transition: "background 200ms ease",
                opacity: sendWhisper.isPending ? 0.6 : 1,
              }}
            >
              {sendWhisper.isPending ? (
                <Loader2 size={12} className="animate-spin" color="white" />
              ) : (
                <Send size={14} color="white" />
              )}
            </button>
          </div>
        </div>

        {/* Quick chips */}
        <div
          className="flex gap-2 no-scrollbar px-4 py-2"
          style={{ overflowX: "auto", flexShrink: 0 }}
        >
          {quickChips.map(({ icon, text }) => (
            <button
              key={text}
              onClick={() => handleSend(text)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "5px 12px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 500,
                background: "white",
                border: "1.5px solid oklch(0.88 0.05 290)",
                color: "oklch(0.45 0.15 290)",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              <span style={{ fontSize: 13 }}>{icon}</span>
              {text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
