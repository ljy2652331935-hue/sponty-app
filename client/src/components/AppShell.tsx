/**
 * AppShell — Sponty App
 * Design: Soft Lavender Dream
 * iPhone-style shell with status bar, scrollable content, and bottom navigation
 */

import { useRef, useEffect } from "react";
import { Heart, Bell, MessageCircle, Sparkles, User } from "lucide-react";

export type Screen =
  | "shake"
  | "activity"
  | "chat"
  | "chat-room"
  | "lumi-whisper"
  | "pixie"
  | "profile";

interface AppShellProps {
  children: React.ReactNode;
  activeTab: "match" | "activity" | "chat" | "pixie" | "profile";
  onTabChange: (tab: "match" | "activity" | "chat" | "pixie" | "profile") => void;
  scrollable?: boolean;
}

const navItems = [
  { id: "match" as const, label: "Match", Icon: Heart },
  { id: "activity" as const, label: "Activity", Icon: Bell },
  { id: "chat" as const, label: "Chat", Icon: MessageCircle },
  { id: "pixie" as const, label: "Pixie", Icon: Sparkles },
  { id: "profile" as const, label: "Profile", Icon: User },
];

export function StatusBar() {
  return (
    <div className="status-bar select-none">
      <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>9:41</span>
      <div className="flex items-center gap-1.5">
        {/* Signal bars */}
        <svg width="17" height="12" viewBox="0 0 17 12" fill="none">
          <rect x="0" y="7" width="3" height="5" rx="1" fill="currentColor" opacity="0.4"/>
          <rect x="4.5" y="4.5" width="3" height="7.5" rx="1" fill="currentColor" opacity="0.6"/>
          <rect x="9" y="2" width="3" height="10" rx="1" fill="currentColor" opacity="0.8"/>
          <rect x="13.5" y="0" width="3" height="12" rx="1" fill="currentColor"/>
        </svg>
        {/* WiFi */}
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
          <path d="M8 9.5C8.83 9.5 9.5 10.17 9.5 11S8.83 12.5 8 12.5 6.5 11.83 6.5 11 7.17 9.5 8 9.5Z" fill="currentColor"/>
          <path d="M8 6C9.93 6 11.68 6.78 12.95 8.05L14.07 6.93C12.49 5.35 10.35 4.4 8 4.4S3.51 5.35 1.93 6.93L3.05 8.05C4.32 6.78 6.07 6 8 6Z" fill="currentColor" opacity="0.6"/>
          <path d="M8 2.5C11.03 2.5 13.76 3.73 15.72 5.72L16.84 4.6C14.57 2.32 11.45 0.9 8 0.9S1.43 2.32-.84 4.6L.28 5.72C2.24 3.73 4.97 2.5 8 2.5Z" fill="currentColor" opacity="0.3"/>
        </svg>
        {/* Battery */}
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
          <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="currentColor" strokeOpacity="0.35"/>
          <rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor"/>
          <path d="M23 4V8C23.83 7.67 24.5 6.9 24.5 6S23.83 4.33 23 4Z" fill="currentColor" opacity="0.4"/>
        </svg>
      </div>
    </div>
  );
}

export default function AppShell({ children, activeTab, onTabChange, scrollable = true }: AppShellProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [activeTab]);
  return (
    <div
      className="phone-shell flex flex-col"
      style={{ height: "844px", fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Status Bar */}
      <StatusBar />

      {/* Content Area */}
      <div
        ref={contentRef}
        className={`flex-1 overflow-y-auto no-scrollbar ${scrollable ? "" : "overflow-hidden"}`}
        style={{ paddingBottom: 0 }}
      >
        {children}
      </div>

      {/* Bottom Navigation */}
      <div className="bottom-nav">
        <div className="flex items-center justify-around px-2">
          {navItems.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => onTabChange(id)}
                className="flex flex-col items-center gap-1 px-3 py-1 transition-all duration-200"
                style={{ minWidth: 56 }}
              >
                <div
                  className="relative flex items-center justify-center"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 12,
                    background: isActive ? "oklch(0.38 0.18 290 / 0.12)" : "transparent",
                    transition: "background 200ms ease",
                  }}
                >
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    style={{
                      color: isActive ? "oklch(0.38 0.18 290)" : "oklch(0.62 0.1 290)",
                      fill: isActive && id === "match" ? "oklch(0.38 0.18 290)" : "none",
                      transition: "color 200ms ease",
                    }}
                  />
                  {isActive && (
                    <span
                      style={{
                        position: "absolute",
                        bottom: -6,
                        left: "50%",
                        transform: "translateX(-50%)",
                        width: 4,
                        height: 4,
                        borderRadius: "50%",
                        background: "oklch(0.38 0.18 290)",
                      }}
                    />
                  )}
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? "oklch(0.38 0.18 290)" : "oklch(0.62 0.1 290)",
                    transition: "color 200ms ease",
                  }}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
