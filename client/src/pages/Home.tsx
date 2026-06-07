/**
 * Home — Sponty App Root
 * Design: Soft Lavender Dream
 * Orchestrates all 6 screens with bottom nav and screen transitions
 */

import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import AppShell from "@/components/AppShell";
import ShakeScreen from "./ShakeScreen";
import ActivityScreen from "./ActivityScreen";
import ChatScreen from "./ChatScreen";
import ChatRoomScreen from "./ChatRoomScreen";
import LumiWhisperScreen from "./LumiWhisperScreen";
import PixieScreen from "./PixieScreen";
import ProfileScreen from "./ProfileScreen";

type Tab = "match" | "activity" | "chat" | "pixie" | "profile";
type SubScreen = "chat-room" | "lumi-whisper" | null;



export default function Home() {
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>("match");
  const [subScreen, setSubScreen] = useState<SubScreen>(null);
  const [activeChatId, setActiveChatId] = useState<number | string | undefined>(undefined);

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setSubScreen(null);
  };

  const handleOpenChat = (chatId?: number | string) => {
    setActiveChatId(chatId);
    setSubScreen("chat-room");
  };

  const handleOpenWhisper = () => {
    setSubScreen("lumi-whisper");
  };

  const handleBackFromChat = () => {
    setSubScreen(null);
  };

  const handleBackFromWhisper = () => {
    setSubScreen("chat-room");
  };

  // Determine which tab to show as active in nav
  const navTab: Tab =
    subScreen === "lumi-whisper" || subScreen === "chat-room"
      ? "chat"
      : activeTab;

  // Render the correct screen
  const renderScreen = () => {
    if (subScreen === "lumi-whisper") {
      return <LumiWhisperScreen onBack={handleBackFromWhisper} />;
    }
    if (subScreen === "chat-room") {
      return <ChatRoomScreen onBack={handleBackFromChat} onOpenWhisper={handleOpenWhisper} conversationId={activeChatId} />;
    }

    switch (activeTab) {
      case "match":
        return <ShakeScreen />;
      case "activity":
        return <ActivityScreen />;
      case "chat":
        return <ChatScreen onOpenChat={handleOpenChat} />;
      case "pixie":
        return <PixieScreen />;
      case "profile":
        return <ProfileScreen />;
      default:
        return <ShakeScreen />;
    }
  };

  // Hide bottom nav for sub-screens that need full height
  const hideBottomNav = subScreen === "lumi-whisper";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, oklch(0.93 0.04 290 / 0.3) 0%, oklch(0.975 0.008 75) 40%, oklch(0.93 0.04 290 / 0.2) 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {/* Decorative sparkles on outer background */}
      <span className="sparkle" style={{ position: "fixed", top: "8%", left: "8%", fontSize: 18, color: "oklch(0.55 0.22 290 / 0.4)", animationDelay: "0s" }}>✦</span>
      <span className="sparkle" style={{ position: "fixed", top: "15%", right: "10%", fontSize: 12, color: "oklch(0.55 0.22 290 / 0.3)", animationDelay: "0.7s" }}>✦</span>
      <span className="sparkle" style={{ position: "fixed", bottom: "12%", left: "6%", fontSize: 10, color: "oklch(0.78 0.09 290 / 0.4)", animationDelay: "1.3s" }}>✦</span>
      <span className="sparkle" style={{ position: "fixed", bottom: "20%", right: "8%", fontSize: 14, color: "oklch(0.78 0.09 290 / 0.3)", animationDelay: "0.4s" }}>✦</span>

      {hideBottomNav ? (
        /* Full screen without bottom nav for Lumi Whisper */
        <div
          className="phone-shell flex flex-col"
          style={{ height: "844px", fontFamily: "'DM Sans', sans-serif" }}
        >
          {/* Status Bar */}
          <div className="status-bar select-none">
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>9:41</span>
            <div className="flex items-center gap-1.5">
              <svg width="17" height="12" viewBox="0 0 17 12" fill="none">
                <rect x="0" y="7" width="3" height="5" rx="1" fill="currentColor" opacity="0.4"/>
                <rect x="4.5" y="4.5" width="3" height="7.5" rx="1" fill="currentColor" opacity="0.6"/>
                <rect x="9" y="2" width="3" height="10" rx="1" fill="currentColor" opacity="0.8"/>
                <rect x="13.5" y="0" width="3" height="12" rx="1" fill="currentColor"/>
              </svg>
              <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
                <path d="M8 9.5C8.83 9.5 9.5 10.17 9.5 11S8.83 12.5 8 12.5 6.5 11.83 6.5 11 7.17 9.5 8 9.5Z" fill="currentColor"/>
                <path d="M8 6C9.93 6 11.68 6.78 12.95 8.05L14.07 6.93C12.49 5.35 10.35 4.4 8 4.4S3.51 5.35 1.93 6.93L3.05 8.05C4.32 6.78 6.07 6 8 6Z" fill="currentColor" opacity="0.6"/>
              </svg>
              <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
                <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="currentColor" strokeOpacity="0.35"/>
                <rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor"/>
              </svg>
            </div>
          </div>
          <div className="flex-1 overflow-hidden" style={{ position: "relative" }}>
            {renderScreen()}
          </div>
        </div>
      ) : (
        <AppShell
          activeTab={navTab}
          onTabChange={handleTabChange}
          scrollable={subScreen !== "chat-room"}
        >
          <div
            key={`${activeTab}-${subScreen}`}
            style={{
              minHeight: "100%",
              position: (subScreen === "chat-room" || activeTab === "pixie") ? "relative" : "static",
              height: (subScreen === "chat-room" || activeTab === "pixie") ? "100%" : "auto",
            }}
          >
            {renderScreen()}
          </div>
        </AppShell>
      )}
    </div>
  );
}
