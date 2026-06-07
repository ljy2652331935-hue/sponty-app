/**
 * PixieScreen — Lumi AI Companion Main Page
 * Connected to real backend: lumi.pixie.getConversation, messages, send
 * Design: Large hero character (55% top), overlapping welcome bubble,
 * horizontal quick-action chips, chat with real messages, fixed input bar.
 */

import { useState, useRef, useEffect } from "react";
import { Settings, Sparkles, Loader2, Send } from "lucide-react";
import { trpc } from "@/lib/trpc";

// ── CDN image URLs ──
const LUMI_HERO = "/manus-storage/lumi-nobg_79c31bba.png";
const LUMI_AVATAR = "/manus-storage/lumi-body-white_e364ecfc.png";

// ── Quick action data ──
const QUICK_ACTIONS = [
  { emoji: "🌧️", label: "I'm feeling anxious" },
  { emoji: "🪐", label: "I'm so bored" },
  { emoji: "💬", label: "Save my chat" },
  { emoji: "👥", label: "Meet new people" },
  { emoji: "💜", label: "Compliment me" },
];

export default function PixieScreen() {
  const [inputValue, setInputValue] = useState("");
  const [showChat, setShowChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get or create pixie conversation
  const convQuery = trpc.lumi.pixie.getConversation.useQuery();
  const conversationId = convQuery.data?.id;

  // Fetch messages
  const messagesQuery = trpc.lumi.pixie.messages.useQuery(
    { conversationId: conversationId!, limit: 50 },
    { enabled: !!conversationId }
  );

  // Send message mutation
  const sendMessage = trpc.lumi.pixie.send.useMutation({
    onSuccess: () => {
      setInputValue("");
      messagesQuery.refetch();
    },
  });

  const messages = messagesQuery.data ?? [];

  // Show chat view once there are messages
  useEffect(() => {
    if (messages.length > 0) setShowChat(true);
  }, [messages.length]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sendMessage.isPending]);

  const handleSend = (text?: string) => {
    const content = text ?? inputValue.trim();
    if (!content || !conversationId) return;
    setShowChat(true);
    sendMessage.mutate({ conversationId, content });
    if (!text) setInputValue("");
  };

  const handleQuickAction = (label: string) => {
    handleSend(label);
  };

  return (
    <div className="flex flex-col h-full relative overflow-hidden" style={{ background: "#FBF8F5" }}>
      {/* ═══ HERO SECTION ═══ */}
      {!showChat && (
        <div
          className="relative w-full flex-shrink-0"
          style={{
            height: "42%",
            minHeight: 260,
            background: "linear-gradient(180deg, #F3EAFF 0%, #E8DEFF 30%, #DDD4F8 60%, #EDE5FF 100%)",
            borderBottomLeftRadius: 32,
            borderBottomRightRadius: 32,
          }}
        >
          {/* Sparkle particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute animate-pulse"
                style={{
                  left: `${10 + Math.random() * 80}%`,
                  top: `${10 + Math.random() * 70}%`,
                  width: 3 + Math.random() * 4,
                  height: 3 + Math.random() * 4,
                  background: "white",
                  borderRadius: "50%",
                  opacity: 0.5 + Math.random() * 0.5,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 2}s`,
                }}
              />
            ))}
            <div className="absolute" style={{ left: "15%", top: "20%", fontSize: 16, opacity: 0.7 }}>✦</div>
            <div className="absolute" style={{ left: "78%", top: "15%", fontSize: 12, opacity: 0.6 }}>✦</div>
            <div className="absolute" style={{ left: "85%", top: "55%", fontSize: 14, opacity: 0.5 }}>✧</div>
            <div className="absolute" style={{ left: "8%", top: "65%", fontSize: 10, opacity: 0.6 }}>✦</div>
          </div>

          {/* Title bar */}
          <div className="relative z-10 flex items-start justify-between px-5 pt-3">
            <div>
              <h1
                className="text-3xl font-bold tracking-tight"
                style={{ color: "#2D1B69", fontFamily: "'Playfair Display', serif" }}
              >
                Lumi
              </h1>
              <p className="text-sm mt-0.5" style={{ color: "#9B7FD4" }}>
                Your private social sidekick <span style={{ color: "#E8A0BF" }}>✦</span>
              </p>
            </div>
            <button
              className="w-10 h-10 rounded-full flex items-center justify-center mt-1"
              style={{ background: "rgba(255,255,255,0.5)", backdropFilter: "blur(8px)" }}
            >
              <Settings size={18} style={{ color: "#5E3FD8" }} />
            </button>
          </div>

          {/* Character image */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex items-end justify-center" style={{ width: "85%" }}>
            <img
              src={LUMI_HERO}
              alt="Lumi"
              className="pixie-float"
              style={{
                width: "100%",
                maxWidth: 260,
                height: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 16px 32px rgba(120,80,200,0.3)) drop-shadow(0 6px 12px rgba(200,160,255,0.4))",
              }}
            />
          </div>

          {/* Cloud/mist at bottom */}
          <div
            className="absolute bottom-0 left-0 right-0"
            style={{
              height: 40,
              background: "linear-gradient(0deg, #FBF8F5 0%, transparent 100%)",
              borderBottomLeftRadius: 32,
              borderBottomRightRadius: 32,
            }}
          />
        </div>
      )}

      {/* ═══ CHAT HEADER (when in chat mode) ═══ */}
      {showChat && (
        <div className="flex items-center gap-3 px-5 py-3 flex-shrink-0" style={{ background: "#FBF8F5" }}>
          <img
            src={LUMI_AVATAR}
            alt="Lumi"
            className="w-10 h-10 rounded-full object-cover"
            style={{ background: "white", border: "1.5px solid rgba(200,180,255,0.3)" }}
          />
          <div className="flex-1">
            <h2 className="text-lg font-bold" style={{ color: "#2D1B69" }}>Lumi</h2>
            <p className="text-xs" style={{ color: "#9B7FD4" }}>Your private social sidekick ✦</p>
          </div>
          <button
            onClick={() => setShowChat(false)}
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: "rgba(245,240,255,0.8)" }}
          >
            <Settings size={16} style={{ color: "#5E3FD8" }} />
          </button>
        </div>
      )}

      {/* ═══ SCROLLABLE CONTENT ═══ */}
      <div className="flex-1 overflow-y-auto px-4 relative z-10" style={{ paddingBottom: 80, marginTop: showChat ? 0 : -16 }}>
        {!showChat ? (
          <>
            {/* Welcome bubble */}
            <div
              className="rounded-2xl px-5 py-4 shadow-sm mb-4"
              style={{
                background: "rgba(255,255,255,0.85)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(200,180,255,0.2)",
              }}
            >
              <p className="text-center leading-relaxed" style={{ color: "#2D1B69", fontSize: 15 }}>
                Hey there! 😋<br />
                Want to vent, get some love,<br />
                or let me pull you out of the spiral?
              </p>
            </div>

            {/* Quick action chips */}
            <div className="grid grid-cols-3 gap-2.5 mb-2.5">
              {QUICK_ACTIONS.slice(0, 3).map((action, i) => (
                <button
                  key={i}
                  onClick={() => handleQuickAction(action.label)}
                  className="group flex items-center justify-center gap-2 px-3 py-3.5 rounded-2xl transition-all duration-200 active:scale-95 hover:scale-[1.02]"
                  style={{
                    background: "linear-gradient(145deg, rgba(255,255,255,0.97), rgba(245,240,255,0.95))",
                    border: "1.5px solid rgba(180,160,240,0.15)",
                    boxShadow: "0 2px 10px rgba(140,100,220,0.06), 0 1px 3px rgba(140,100,220,0.04), inset 0 1px 0 rgba(255,255,255,0.9)",
                    fontSize: 13,
                    color: "#2D1B69",
                  }}
                >
                  <span style={{ fontSize: 18, opacity: 0.85 }}>{action.emoji}</span>
                  <span className="font-semibold">{action.label}</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2.5 mb-5">
              {QUICK_ACTIONS.slice(3).map((action, i) => (
                <button
                  key={i}
                  onClick={() => handleQuickAction(action.label)}
                  className="group flex items-center justify-center gap-2 px-3 py-3.5 rounded-2xl transition-all duration-200 active:scale-95 hover:scale-[1.02]"
                  style={{
                    background: "linear-gradient(145deg, rgba(255,255,255,0.97), rgba(245,240,255,0.95))",
                    border: "1.5px solid rgba(180,160,240,0.15)",
                    boxShadow: "0 2px 10px rgba(140,100,220,0.06), 0 1px 3px rgba(140,100,220,0.04), inset 0 1px 0 rgba(255,255,255,0.9)",
                    fontSize: 13,
                    color: "#2D1B69",
                  }}
                >
                  <span style={{ fontSize: 18, opacity: 0.85 }}>{action.emoji}</span>
                  <span className="font-semibold">{action.label}</span>
                </button>
              ))}
            </div>

            {/* Chat preview section (from history) */}
            {messages.length > 0 && (
              <div
                className="rounded-2xl p-4 mb-4 cursor-pointer"
                onClick={() => setShowChat(true)}
                style={{
                  background: "rgba(245,240,255,0.6)",
                  border: "1px solid rgba(200,180,255,0.15)",
                }}
              >
                <p className="text-xs mb-2" style={{ color: "#9B7FD4", fontWeight: 600 }}>Recent chat ↗</p>
                {messages.slice(-3).map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 mb-2 last:mb-0 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.role === "lumi" && (
                      <img
                        src={LUMI_AVATAR}
                        alt="Lumi"
                        className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                        style={{ background: "white", border: "1.5px solid rgba(200,180,255,0.3)" }}
                      />
                    )}
                    <div
                      className="px-3 py-2 rounded-2xl"
                      style={{
                        maxWidth: "75%",
                        background: msg.role === "user"
                          ? "linear-gradient(135deg, #7C5FD8, #9B7FE8)"
                          : "rgba(255,255,255,0.9)",
                        color: msg.role === "user" ? "white" : "#2D1B69",
                        fontSize: 13,
                        lineHeight: 1.4,
                      }}
                    >
                      {msg.content.length > 60 ? msg.content.slice(0, 60) + "…" : msg.content}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          /* ═══ FULL CHAT VIEW ═══ */
          <div className="pt-2">
            {messagesQuery.isLoading ? (
              <div className="flex items-center gap-2 py-8 justify-center">
                <Loader2 size={16} className="animate-spin" style={{ color: "#9B7FD4" }} />
                <span className="text-sm" style={{ color: "#9B7FD4" }}>Loading…</span>
              </div>
            ) : messages.length > 0 ? (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 mb-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "lumi" && (
                    <img
                      src={LUMI_AVATAR}
                      alt="Lumi"
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                      style={{ background: "white", border: "1.5px solid rgba(200,180,255,0.3)" }}
                    />
                  )}
                  <div className="flex flex-col" style={{ maxWidth: "78%" }}>
                    {msg.role === "lumi" && (
                      <span className="text-xs mb-0.5 ml-1" style={{ color: "#9B7FD4" }}>Lumi</span>
                    )}
                    <div
                      className="px-3.5 py-2.5 rounded-2xl"
                      style={{
                        background: msg.role === "user"
                          ? "linear-gradient(135deg, #7C5FD8, #9B7FE8)"
                          : "rgba(255,255,255,0.9)",
                        color: msg.role === "user" ? "white" : "#2D1B69",
                        fontSize: 14,
                        lineHeight: 1.5,
                        boxShadow: msg.role === "user"
                          ? "0 3px 12px rgba(120,80,200,0.25)"
                          : "0 2px 6px rgba(150,120,200,0.08)",
                      }}
                    >
                      {msg.content}
                    </div>
                    <span className="text-xs mt-1 ml-1" style={{ color: "#B8A5D8" }}>
                      {new Date(msg.createdAt as number).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-sm" style={{ color: "#9B7FD4" }}>Start chatting with Lumi ✦</p>
              </div>
            )}

            {/* Lumi typing indicator */}
            {sendMessage.isPending && (
              <div className="flex items-end gap-2 mb-3">
                <img
                  src={LUMI_AVATAR}
                  alt="Lumi"
                  className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                  style={{ background: "white", border: "1.5px solid rgba(200,180,255,0.3)" }}
                />
                <div
                  className="px-3.5 py-2.5 rounded-2xl flex items-center gap-2"
                  style={{ background: "rgba(255,255,255,0.9)" }}
                >
                  <Loader2 size={14} className="animate-spin" style={{ color: "#9B7FD4" }} />
                  <span className="text-sm" style={{ color: "#9B7FD4" }}>Thinking…</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* ═══ FIXED INPUT BAR ═══ */}
      <div
        className="absolute bottom-0 left-0 right-0 px-4 py-3 flex items-center gap-3"
        style={{
          background: "rgba(251,248,245,0.95)",
          backdropFilter: "blur(12px)",
          borderTop: "1px solid rgba(200,180,255,0.1)",
          zIndex: 20,
        }}
      >
        <div
          className="flex-1 flex items-center rounded-full px-4 py-3"
          style={{
            background: "white",
            border: "1px solid rgba(200,180,255,0.3)",
            boxShadow: "0 2px 8px rgba(150,120,200,0.06)",
          }}
        >
          <input
            type="text"
            placeholder="Talk to Lumi…"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: "#2D1B69" }}
          />
        </div>
        <button
          onClick={() => handleSend()}
          disabled={!inputValue.trim() || sendMessage.isPending}
          className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-all active:scale-90"
          style={{
            background: inputValue.trim()
              ? "linear-gradient(135deg, #8B5CF6, #7C3AED)"
              : "linear-gradient(135deg, #C4B5E0, #B8A5D8)",
            boxShadow: inputValue.trim()
              ? "0 4px 16px rgba(124,58,237,0.35)"
              : "0 2px 8px rgba(150,120,200,0.15)",
            opacity: sendMessage.isPending ? 0.7 : 1,
          }}
        >
          {sendMessage.isPending ? (
            <Loader2 size={18} className="animate-spin" color="white" />
          ) : inputValue.trim() ? (
            <Send size={18} color="white" />
          ) : (
            <Sparkles size={20} color="white" />
          )}
        </button>
      </div>
    </div>
  );
}
