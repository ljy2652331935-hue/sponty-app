/**
 * ChatRoomScreen — Screen 4
 * Connected to real backend: chat.messages, chat.sendMessage, lumi.askLumi
 * Design: Soft Lavender Dream — Group chat room + Ask Lumi bottom sheet overlay
 */

import { useState, useRef, useEffect } from "react";
import { ArrowLeft, Phone, MoreVertical, Send, Sparkles, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

interface ChatRoomScreenProps {
  onBack: () => void;
  onOpenWhisper: () => void;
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

  const askLumi = trpc.lumi.askLumi.useMutation();

  const handleAsk = () => {
    if (!lumiQuestion.trim() || !conversationId) return;
    askLumi.mutate({
      conversationId,
      chatContext: [],
      userIntent: lumiQuestion.trim(),
    });
  };

  const suggestion = (askLumi.data?.suggestion as string) ?? "你刚刚说的那个地方听起来不错。你平时也喜欢这种安静一点的地方吗？";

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
          background: "oklch(0.22 0.12 290 / 0.3)",
          backdropFilter: "blur(2px)",
        }}
      />

      {/* Sheet */}
      <div
        className="glass-sheet sheet-enter"
        style={{
          position: "relative",
          borderRadius: "24px 24px 0 0",
          padding: "0 0 20px",
          maxHeight: "80%",
          overflowY: "auto",
        }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div style={{ width: 36, height: 4, borderRadius: 2, background: "oklch(0.85 0.04 290)" }} />
        </div>

        <div className="px-5 pb-2">
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <LumiAvatar size={44} />
            <div className="flex-1">
              <div className="flex items-center gap-1">
                <span style={{ fontSize: 17, fontWeight: 700, color: "oklch(0.22 0.18 290)" }}>
                  Ask Lumi
                </span>
                <span className="sparkle" style={{ fontSize: 12, color: "oklch(0.55 0.22 290)" }}>✦</span>
              </div>
              <div className="flex items-center gap-1">
                <span style={{ fontSize: 11, color: "oklch(0.62 0.1 290)" }}>🔒 Only you can see this</span>
              </div>
            </div>
          </div>

          {/* Question Input */}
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
              }}
            >
              {askLumi.isPending ? <Loader2 size={14} className="animate-spin" /> : "Ask"}
            </button>
          </div>

          {/* Lumi bubbles */}
          <div className="flex flex-col gap-2 mb-4">
            {askLumi.isPending ? (
              <div className="bubble-lumi flex items-center gap-2" style={{ borderRadius: 14 }}>
                <Loader2 size={14} className="animate-spin" style={{ color: "oklch(0.55 0.22 290)" }} />
                <span>Lumi is thinking…</span>
              </div>
            ) : (
              <>
                <div className="bubble-lumi" style={{ borderRadius: 14 }}>
                  <span className="sparkle" style={{ fontSize: 10, marginRight: 4 }}>✦</span>
                  {(askLumi.data?.coaching as string[])?.join(" ") ?? "脑子空白了是吧？没事，我来救一下场。"}
                </div>
              </>
            )}
          </div>

          {/* Try sending this */}
          <div
            style={{
              background: "linear-gradient(135deg, oklch(0.93 0.04 290), oklch(0.88 0.07 290 / 0.5))",
              borderRadius: 16,
              padding: "14px",
              border: "1px solid oklch(0.85 0.06 290)",
              marginBottom: 12,
            }}
          >
            <div className="flex items-center gap-1 mb-2">
              <span className="sparkle" style={{ fontSize: 12, color: "oklch(0.55 0.22 290)" }}>✦</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: "oklch(0.38 0.18 290)" }}>Try sending this</span>
            </div>
            <p
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: "oklch(0.28 0.18 290)",
                lineHeight: 1.6,
              }}
            >
              {suggestion}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => onUseThis(suggestion)}
              className="btn-join flex-1 flex items-center justify-center gap-1"
              style={{ padding: "10px 0" }}
            >
              <Send size={14} />
              Use this
            </button>
            <button
              onClick={onClose}
              style={{
                padding: "10px 16px",
                borderRadius: 999,
                border: "1.5px solid oklch(0.88 0.04 290)",
                color: "oklch(0.62 0.1 290)",
                fontSize: 14,
                fontWeight: 600,
                background: "transparent",
              }}
            >
              ✕
            </button>
          </div>

          {/* Metrics */}
          {askLumi.data && (
            <div
              className="flex items-center justify-center gap-3"
              style={{ fontSize: 11, color: "oklch(0.68 0.08 290)" }}
            >
              <span>Risk: {(askLumi.data?.tone as string) ?? "Low"}</span>
              <span>·</span>
              <span>Tone: {(askLumi.data?.tone as string) ?? "casual"}</span>
            </div>
          )}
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

  // Use a default conversationId of 1 if none provided (for demo)
  const activeConvId = conversationId ?? 1;

  // Fetch messages from backend
  const messagesQuery = trpc.chat.messages.useQuery(
    { conversationId: activeConvId, limit: 50 },
    { enabled: !!activeConvId, refetchInterval: 5000 }
  );

  // Send message mutation
  const sendMessage = trpc.chat.sendMessage.useMutation({
    onSuccess: () => {
      setInputText("");
      messagesQuery.refetch();
    },
  });

  const messages = messagesQuery.data ?? [];

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage.mutate({
      conversationId: activeConvId,
      content: inputText.trim(),
      messageType: "text",
    });
  };

  const handleUseThis = (text: string) => {
    setInputText(text);
    setShowAskLumi(false);
  };

  return (
    <div
      className="screen-enter flex flex-col"
      style={{ height: "100%", position: "relative" }}
    >
      {/* Header */}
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

        {/* Group avatars */}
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
            <span style={{ fontSize: 15, fontWeight: 700, color: "oklch(0.22 0.18 290)" }}>
              Chat Room ✨
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#4CAF50", display: "inline-block" }} />
            <span style={{ fontSize: 12, color: "oklch(0.62 0.1 290)" }}>Active</span>
          </div>
        </div>

        <button style={{ color: "oklch(0.38 0.18 290)" }}><Phone size={20} /></button>
        <button style={{ color: "oklch(0.38 0.18 290)" }}><MoreVertical size={20} /></button>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto no-scrollbar px-4 py-3"
        style={{ background: "oklch(0.975 0.008 75)" }}
      >
        {messagesQuery.isLoading ? (
          <div className="flex items-center gap-2 py-8 justify-center">
            <Loader2 size={16} className="animate-spin" style={{ color: "oklch(0.55 0.22 290)" }} />
            <span className="text-sm" style={{ color: "oklch(0.62 0.1 290)" }}>Loading messages…</span>
          </div>
        ) : messages.length > 0 ? (
          messages.map((item) => {
            const msg = item.message;
            const sender = item.sender;
            const isMe = msg.senderId === user?.id;
            return (
              <div key={msg.id} className={`flex items-start gap-2 mb-4 ${isMe ? "flex-row-reverse" : ""}`}>
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{
                    background: isMe
                      ? "linear-gradient(135deg, oklch(0.38 0.18 290), oklch(0.45 0.22 290))"
                      : "linear-gradient(135deg, rgba(210,195,255,0.5), rgba(190,170,240,0.4))",
                  }}
                >
                  <span className="text-xs text-white">{isMe ? "Me" : "👤"}</span>
                </div>
                <div style={{ maxWidth: "70%" }}>
                  <div
                    style={{
                      background: isMe ? "oklch(0.38 0.18 290)" : "white",
                      color: isMe ? "white" : "oklch(0.22 0.18 290)",
                      borderRadius: isMe ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                      padding: "10px 14px",
                      fontSize: 14,
                      lineHeight: 1.5,
                      boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                      whiteSpace: "pre-line",
                    }}
                  >
                    {msg.content}
                  </div>
                  <span style={{ fontSize: 11, color: "oklch(0.72 0.08 290)", marginTop: 4, display: "block" }}>
                    {new Date(msg.createdAt as number).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-8">
            <p className="text-2xl mb-2">💬</p>
            <p className="text-sm" style={{ color: "oklch(0.62 0.1 290)" }}>No messages yet — say hello!</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div
        style={{
          padding: "10px 12px",
          background: "white",
          borderTop: "1px solid oklch(0.92 0.03 290)",
          display: "flex",
          alignItems: "center",
          gap: 8,
          flexShrink: 0,
        }}
      >
        {/* Ask Lumi button */}
        <button
          onClick={() => setShowAskLumi(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "8px 10px",
            borderRadius: 999,
            background: "oklch(0.93 0.04 290)",
            border: "1px solid oklch(0.85 0.06 290)",
            fontSize: 12,
            fontWeight: 600,
            color: "oklch(0.38 0.18 290)",
            flexShrink: 0,
          }}
        >
          <Sparkles size={13} />
          Ask Lumi
        </button>

        {/* Lumi Whisper button */}
        <button
          onClick={onOpenWhisper}
          title="Lumi Whisper"
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            flexShrink: 0,
            boxShadow: "0 2px 8px oklch(0.55 0.22 290 / 0.35)",
          }}
        >
          <img src={LUMI_AVATAR} alt="Lumi" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Message…"
          style={{
            flex: 1,
            border: "1.5px solid oklch(0.9 0.04 290)",
            borderRadius: 999,
            padding: "8px 14px",
            fontSize: 14,
            outline: "none",
            background: "oklch(0.975 0.008 75)",
            color: "oklch(0.22 0.18 290)",
            fontFamily: "'DM Sans', sans-serif",
          }}
        />

        <button
          onClick={handleSend}
          disabled={!inputText.trim() || sendMessage.isPending}
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: inputText.trim() ? "oklch(0.38 0.18 290)" : "oklch(0.9 0.04 290)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            transition: "background 200ms ease",
            opacity: sendMessage.isPending ? 0.6 : 1,
          }}
        >
          {sendMessage.isPending ? (
            <Loader2 size={14} className="animate-spin" color="white" />
          ) : (
            <Send size={16} color={inputText.trim() ? "white" : "oklch(0.72 0.08 290)"} />
          )}
        </button>
      </div>

      {/* Ask Lumi Sheet */}
      {showAskLumi && (
        <AskLumiSheet
          onClose={() => setShowAskLumi(false)}
          onUseThis={handleUseThis}
          conversationId={activeConvId}
        />
      )}
    </div>
  );
}
