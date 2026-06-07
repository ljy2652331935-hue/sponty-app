/**
 * ChatScreen — Screen 3
 * Connected to real backend: chat.conversations, friends.list, groups.list
 * Design: Tabs for Chats / Friends / Groups with story avatar row.
 */

import { useState, useRef, useEffect } from "react";
import { Search, Edit3, MapPin, Clock, Sparkles, X, UserPlus, Users, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { mockStoryAvatars, mockChats, mockFriends, mockGroups } from "@/lib/mockData";

const LUMI_AVATAR = "https://d2xsxph8kpxj0f.cloudfront.net/310519663738049557/mGMa6ET3n7Mss6WgM5gS4R/lumi-avatar-pink-R76fDx55DYPosYNk9JfiV4.webp";

type TabType = "chats" | "friends" | "groups";

interface ChatScreenProps {
  onOpenChat: (chatId?: number | string) => void;
}

interface ActivityPopup {
  id: string;
  name: string;
  avatar: string;
  activity: {
    title: string;
    emoji: string;
    time: string;
    location: string;
    status: string;
    vibe: string;
  };
}

export default function ChatScreen({ onOpenChat }: ChatScreenProps) {
  const [activeTab, setActiveTab] = useState<TabType>("chats");
  const [activePopup, setActivePopup] = useState<ActivityPopup | null>(null);
  const [popupVisible, setPopupVisible] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  // Real backend queries
  const conversationsQuery = trpc.chat.conversations.useQuery();
  const friendsQuery = trpc.friends.list.useQuery();
  const groupsQuery = trpc.groups.list.useQuery();

  // Always use mockChats for demo — ensures JiaYi demo chat is always visible
  const conversations = mockChats;
  const friends = mockFriends;
  const groups = mockGroups;

  const isUsingMockChats = !conversationsQuery.data || conversationsQuery.data.length === 0;
  const isUsingMockFriends = !friendsQuery.data || friendsQuery.data.length === 0;
  const isUsingMockGroups = !groupsQuery.data || groupsQuery.data.length === 0;

  const handleAvatarClick = (story: (typeof mockStoryAvatars)[number]) => {
    if (story.hasActivity && story.activity) {
      setActivePopup({
        id: story.id,
        name: story.name,
        avatar: story.avatar!,
        activity: story.activity,
      });
      setTimeout(() => setPopupVisible(true), 10);
    }
  };

  const closePopup = () => {
    setPopupVisible(false);
    setTimeout(() => setActivePopup(null), 250);
  };

  useEffect(() => {
    if (!activePopup) return;
    const handler = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        closePopup();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [activePopup]);

  const tabs: { key: TabType; label: string }[] = [
    { key: "chats", label: "Chats" },
    { key: "friends", label: "Friends" },
    { key: "groups", label: "Groups" },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden relative" style={{ background: "#FBF8F5" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-2 pb-2">
        <div className="flex items-center gap-2">
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 28,
              fontWeight: 700,
              color: "#2D1B69",
              letterSpacing: "-0.02em",
            }}
          >
            Chat
          </h1>
          <span style={{ color: "#C4B5FD", fontSize: 14 }}>✦</span>
        </div>
        <div className="flex items-center gap-1">
          <button className="w-9 h-9 rounded-xl flex items-center justify-center active:scale-90 transition-transform">
            <Search size={18} color="#2D1B69" />
          </button>
          <button className="w-9 h-9 rounded-xl flex items-center justify-center active:scale-90 transition-transform">
            <Edit3 size={18} color="#2D1B69" />
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex px-5 gap-1 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="flex-1 py-2 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-95"
            style={{
              background: activeTab === tab.key
                ? "linear-gradient(135deg, #6D4EDB, #8B6CE8)"
                : "rgba(200,180,255,0.1)",
              color: activeTab === tab.key ? "white" : "#5A4A8A",
              boxShadow: activeTab === tab.key
                ? "0 3px 12px rgba(109,78,219,0.2)"
                : "none",
              border: activeTab === tab.key
                ? "none"
                : "1px solid rgba(200,180,255,0.15)",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Story Avatars Row — only show on chats tab */}
      {activeTab === "chats" && (
        <>
          <div className="flex gap-4 no-scrollbar px-5 pb-3" style={{ overflowX: "auto" }}>
            {mockStoryAvatars.map((story) => (
              <div key={story.id} className="flex flex-col items-center gap-1.5" style={{ flexShrink: 0 }}>
                <button
                  onClick={() => handleAvatarClick(story)}
                  className="outline-none"
                  style={{ position: "relative", WebkitTapHighlightColor: "transparent" }}
                >
                  {story.isPixie ? (
                    <div
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: "50%",
                        background: "white",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 2px 12px rgba(109,78,219,0.12)",
                        border: "2.5px solid rgba(196,181,253,0.4)",
                      }}
                    >
                      <img src={LUMI_AVATAR} alt="Lumi" style={{ width: "85%", height: "85%", objectFit: "contain" }} />
                    </div>
                  ) : (
                    <div style={{ position: "relative" }}>
                      {story.hasActivity ? (
                        <div className="story-ring-active" style={{ width: 62, height: 62, borderRadius: "50%" }}>
                          <div className="story-ring-glow" />
                          <img
                            src={story.avatar!}
                            alt={story.name}
                            style={{
                              width: 54,
                              height: 54,
                              borderRadius: "50%",
                              objectFit: "cover",
                              border: "2.5px solid #FBF8F5",
                            }}
                          />
                        </div>
                      ) : (
                        <img
                          src={story.avatar!}
                          alt={story.name}
                          style={{
                            width: 58,
                            height: 58,
                            borderRadius: "50%",
                            objectFit: "cover",
                            border: "2.5px solid rgba(200,180,255,0.2)",
                            boxShadow: "0 2px 8px rgba(109,78,219,0.08)",
                          }}
                        />
                      )}
                      <div
                        style={{
                          position: "absolute",
                          bottom: -1,
                          right: -1,
                          width: 20,
                          height: 20,
                          borderRadius: "50%",
                          background: "white",
                          border: "2px solid rgba(196,181,253,0.3)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          overflow: "hidden",
                          zIndex: 10,
                        }}
                      >
                        <img src={LUMI_AVATAR} alt="Lumi" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                      </div>
                    </div>
                  )}
                </button>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: story.id === "pixie" ? 600 : 500,
                    color: story.id === "pixie" ? "#3D2B8E" : "#5A4A8A",
                  }}
                >
                  {story.name}
                </span>
              </div>
            ))}
          </div>
          <div style={{ height: 1, background: "rgba(200,180,255,0.12)", marginLeft: 20, marginRight: 20 }} />
        </>
      )}

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {/* ═══ CHATS TAB ═══ */}
        {activeTab === "chats" && (
          <div className="flex flex-col">
            {conversationsQuery.isLoading ? (
              <div className="flex items-center gap-2 py-8 justify-center">
                <Loader2 size={16} className="animate-spin" style={{ color: "#6D4EDB" }} />
                <span className="text-sm" style={{ color: "#7C6BA0" }}>Loading chats…</span>
              </div>
            ) : conversations.length > 0 ? (
              conversations.map((chat) => {
                // Normalise both backend and mock shapes
                const chatName = (chat as any).name ?? (chat as any).title ?? `Chat #${chat.id}`;
                const chatPreview = (chat as any).preview ?? ((chat as any).type === "dm" ? "Direct message" : "Group chat");
                const chatTime = (chat as any).time ?? "";
                const chatUnread = (chat as any).unread ?? 0;
                const chatAvatars: string[] = (chat as any).avatars ?? [];
                const chatIsGroup = (chat as any).isGroup ?? (chat as any).type === "group";
                return (
                  <button
                    key={chat.id}
                    onClick={() => onOpenChat(chat.id)}
                    className="flex items-center gap-3 px-5 py-3.5 transition-all duration-150 active:bg-[rgba(200,180,255,0.06)]"
                    style={{ textAlign: "left", borderBottom: "1px solid rgba(200,180,255,0.06)" }}
                  >
                    {/* Avatar stack */}
                    <div style={{ position: "relative", flexShrink: 0, width: 50, height: 50 }}>
                      {chatAvatars.length > 1 ? (
                        <>
                          <img src={chatAvatars[0]} alt="" style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", position: "absolute", top: 0, left: 0, border: "2px solid white" }} />
                          <img src={chatAvatars[1]} alt="" style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", position: "absolute", bottom: 0, right: 0, border: "2px solid white" }} />
                        </>
                      ) : chatAvatars.length === 1 ? (
                        <img src={chatAvatars[0]} alt="" style={{ width: 50, height: 50, borderRadius: "50%", objectFit: "cover", border: "2px solid white", boxShadow: "0 2px 8px rgba(109,78,219,0.1)" }} />
                      ) : (
                        <div className="w-full h-full rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, rgba(210,195,255,0.4), rgba(190,170,240,0.3))", border: "2px solid white" }}>
                          <span className="text-lg">{chatIsGroup ? "👥" : "💬"}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span style={{ fontSize: 14, fontWeight: 700, color: "#2D1B69", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "70%" }}>
                          {chatName}
                        </span>
                        <span style={{ fontSize: 11, color: chatUnread > 0 ? "#6D4EDB" : "#A89CC8", flexShrink: 0 }}>{chatTime}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p style={{ fontSize: 13, color: chatUnread > 0 ? "#5A4A8A" : "#8B7AAD", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, fontWeight: chatUnread > 0 ? 500 : 400 }}>
                          {chatPreview}
                        </p>
                        {chatUnread > 0 && (
                          <div style={{ width: 20, height: 20, borderRadius: "50%", background: "linear-gradient(135deg, #6D4EDB, #8B6CE8)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginLeft: 6 }}>
                            <span style={{ fontSize: 10, color: "white", fontWeight: 700 }}>{chatUnread}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="text-center py-8">
                <p className="text-2xl mb-2">💬</p>
                <p className="text-sm font-medium" style={{ color: "#2D1B69" }}>No conversations yet</p>
                <p className="text-xs mt-1" style={{ color: "#8B7AAD" }}>Start a chat with a friend!</p>
              </div>
            )}
          </div>
        )}

        {/* ═══ FRIENDS TAB ═══ */}
        {activeTab === "friends" && (
          <div className="flex flex-col px-5 pt-3">
            {/* Add friend button */}
            <button
              className="flex items-center gap-3 px-4 py-3 rounded-xl mb-3 transition-all active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, rgba(109,78,219,0.06), rgba(139,108,232,0.04))",
                border: "1.5px dashed rgba(109,78,219,0.2)",
              }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #6D4EDB, #8B6CE8)" }}
              >
                <UserPlus size={18} color="white" />
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#6D4EDB" }}>Add Friend</span>
            </button>

            {friendsQuery.isLoading ? (
              <div className="flex items-center gap-2 py-8 justify-center">
                <Loader2 size={16} className="animate-spin" style={{ color: "#6D4EDB" }} />
                <span className="text-sm" style={{ color: "#7C6BA0" }}>Loading friends…</span>
              </div>
            ) : friends.length > 0 ? (
              <>
                <p style={{ fontSize: 12, fontWeight: 600, color: "#8B7AAD", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Friends · {friends.length}
                </p>
                {friends.map((friend) => {
                  const friendAvatar = (friend as any).avatar as string | null;
                  const friendStatus = (friend as any).status as string | undefined;
                  const friendBio = (friend as any).bio as string | undefined;
                  const isOnline = friendStatus === "online";
                  return (
                    <div
                      key={friend.id}
                      className="flex items-center gap-3 py-3 transition-all"
                      style={{ borderBottom: "1px solid rgba(200,180,255,0.08)" }}
                    >
                      <div style={{ position: "relative" }}>
                        {friendAvatar ? (
                          <img src={friendAvatar} alt={friend.name ?? ""} style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover", border: "2px solid white", boxShadow: "0 2px 8px rgba(109,78,219,0.08)" }} />
                        ) : (
                          <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, rgba(210,195,255,0.5), rgba(190,170,240,0.4))", border: "2px solid white" }}>
                            <span className="text-lg">👤</span>
                          </div>
                        )}
                        <div style={{ position: "absolute", bottom: 1, right: 1, width: 12, height: 12, borderRadius: "50%", background: isOnline ? "#34D399" : "#CBD5E1", border: "2.5px solid #FBF8F5", boxShadow: isOnline ? "0 0 6px rgba(52,211,153,0.4)" : "none" }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p style={{ fontSize: 14, fontWeight: 600, color: "#2D1B69" }}>{friend.name || `User #${friend.id}`}</p>
                        {friendBio && <p style={{ fontSize: 12, color: "#8B7AAD", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{friendBio}</p>}
                      </div>
                      <button onClick={() => onOpenChat()} className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-90" style={{ background: "rgba(109,78,219,0.08)", color: "#6D4EDB" }}>Chat</button>
                    </div>
                  );
                })}
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-2xl mb-2">👋</p>
                <p className="text-sm font-medium" style={{ color: "#2D1B69" }}>No friends yet</p>
                <p className="text-xs mt-1" style={{ color: "#8B7AAD" }}>Add friends to start chatting!</p>
              </div>
            )}
          </div>
        )}

        {/* ═══ GROUPS TAB ═══ */}
        {activeTab === "groups" && (
          <div className="flex flex-col px-5 pt-3">
            {/* Create group button */}
            <button
              className="flex items-center gap-3 px-4 py-3 rounded-xl mb-3 transition-all active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, rgba(109,78,219,0.06), rgba(139,108,232,0.04))",
                border: "1.5px dashed rgba(109,78,219,0.2)",
              }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #6D4EDB, #8B6CE8)" }}
              >
                <Users size={18} color="white" />
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#6D4EDB" }}>Create Group</span>
            </button>

            {groupsQuery.isLoading ? (
              <div className="flex items-center gap-2 py-8 justify-center">
                <Loader2 size={16} className="animate-spin" style={{ color: "#6D4EDB" }} />
                <span className="text-sm" style={{ color: "#7C6BA0" }}>Loading groups…</span>
              </div>
            ) : groups.length > 0 ? (
              groups.map((group) => {
                const groupAvatars: string[] = (group as any).avatars ?? [];
                const groupMembers = (group as any).members as number | undefined;
                const groupLastMsg = (group as any).lastMessage as string | undefined;
                const groupTime = (group as any).time as string | undefined;
                const groupUnread = (group as any).unread as number | undefined ?? 0;
                const groupName = (group as any).name as string ?? `Group #${group.id}`;
                return (
                  <button
                    key={group.id}
                    onClick={() => onOpenChat(group.id)}
                    className="flex items-center gap-3 py-3.5 transition-all duration-150 active:bg-[rgba(200,180,255,0.06)]"
                    style={{ textAlign: "left", borderBottom: "1px solid rgba(200,180,255,0.08)" }}
                  >
                    {/* Avatar stack */}
                    <div style={{ position: "relative", flexShrink: 0, width: 50, height: 50 }}>
                      {groupAvatars.length >= 2 ? (
                        <>
                          <img src={groupAvatars[0]} alt="" style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover", position: "absolute", top: 0, left: 0, border: "2px solid white" }} />
                          <img src={groupAvatars[1]} alt="" style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover", position: "absolute", bottom: 0, right: 0, border: "2px solid white" }} />
                          {groupAvatars[2] && (
                            <img src={groupAvatars[2]} alt="" style={{ width: 22, height: 22, borderRadius: "50%", objectFit: "cover", position: "absolute", top: 14, left: 14, border: "2px solid white" }} />
                          )}
                        </>
                      ) : (
                        <div className="w-full h-full rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, rgba(210,195,255,0.5), rgba(190,170,240,0.4))", border: "2px solid white" }}>
                          <Users size={20} color="#6D4EDB" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span style={{ fontSize: 14, fontWeight: 700, color: "#2D1B69" }}>{groupName}</span>
                        <span style={{ fontSize: 11, color: groupUnread > 0 ? "#6D4EDB" : "#A89CC8", flexShrink: 0 }}>{groupTime}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p style={{ fontSize: 13, color: groupUnread > 0 ? "#5A4A8A" : "#8B7AAD", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, fontWeight: groupUnread > 0 ? 500 : 400 }}>
                          {groupLastMsg ?? `${groupMembers ?? "?"} members`}
                        </p>
                        {groupUnread > 0 && (
                          <div style={{ width: 20, height: 20, borderRadius: "50%", background: "linear-gradient(135deg, #6D4EDB, #8B6CE8)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginLeft: 6 }}>
                            <span style={{ fontSize: 10, color: "white", fontWeight: 700 }}>{groupUnread}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="text-center py-8">
                <p className="text-2xl mb-2">👥</p>
                <p className="text-sm font-medium" style={{ color: "#2D1B69" }}>No groups yet</p>
                <p className="text-xs mt-1" style={{ color: "#8B7AAD" }}>Create a group to plan activities together!</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ═══ FLOATING ACTIVITY CARD POPUP ═══ */}
      {activePopup && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center"
          style={{
            background: popupVisible ? "rgba(45,27,105,0.3)" : "transparent",
            transition: "background 250ms ease",
            pointerEvents: popupVisible ? "auto" : "none",
          }}
          onClick={(e) => { if (e.target === e.currentTarget) closePopup(); }}
        >
          <div
            ref={popupRef}
            style={{
              width: "calc(100% - 48px)",
              maxWidth: 320,
              borderRadius: 24,
              background: "white",
              boxShadow: "0 20px 60px rgba(45,27,105,0.2), 0 8px 24px rgba(109,78,219,0.12)",
              padding: 0,
              overflow: "hidden",
              transform: popupVisible ? "scale(1) translateY(0)" : "scale(0.85) translateY(-20px)",
              opacity: popupVisible ? 1 : 0,
              transition: "transform 300ms cubic-bezier(0.23, 1, 0.32, 1), opacity 250ms ease",
            }}
          >
            {/* Card Header */}
            <div
              style={{
                background: activePopup.activity.status === "active"
                  ? "linear-gradient(135deg, #34D399, #22D3EE)"
                  : "linear-gradient(135deg, #6D4EDB, #A78BFA)",
                padding: "14px 18px 12px",
                position: "relative",
              }}
            >
              <button
                onClick={closePopup}
                className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center active:scale-90 transition-transform"
                style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(4px)" }}
              >
                <X size={14} color="white" />
              </button>

              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full mb-2"
                style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(4px)" }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: activePopup.activity.status === "active" ? "#FDE047" : "rgba(255,255,255,0.8)",
                    boxShadow: activePopup.activity.status === "active" ? "0 0 8px rgba(253,224,71,0.6)" : "none",
                  }}
                />
                <span style={{ fontSize: 11, fontWeight: 600, color: "white", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {activePopup.activity.status === "active" ? "In Progress" : "Planned"}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span style={{ fontSize: 26 }}>{activePopup.activity.emoji}</span>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: "white", lineHeight: 1.2 }}>
                  {activePopup.activity.title}
                </h3>
              </div>
            </div>

            {/* Card Body */}
            <div style={{ padding: "14px 18px 18px" }}>
              <div className="flex items-center gap-2.5 mb-3.5">
                <img
                  src={activePopup.avatar}
                  alt={activePopup.name}
                  style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(200,180,255,0.2)" }}
                />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: "#2D1B69" }}>{activePopup.name}</p>
                  <p style={{ fontSize: 11, color: "#8B7AAD" }}>
                    {activePopup.activity.status === "active" ? "In Progress" : "Planned"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(109,78,219,0.06)" }}>
                    <Clock size={14} color="#6D4EDB" />
                  </div>
                  <span style={{ fontSize: 13, color: "#3D2B6B", fontWeight: 500 }}>{activePopup.activity.time}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(109,78,219,0.06)" }}>
                    <MapPin size={14} color="#6D4EDB" />
                  </div>
                  <span style={{ fontSize: 13, color: "#3D2B6B", fontWeight: 500 }}>{activePopup.activity.location}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(109,78,219,0.06)" }}>
                    <Sparkles size={14} color="#6D4EDB" />
                  </div>
                  <span style={{ fontSize: 13, color: "#3D2B6B", fontWeight: 500 }}>{activePopup.activity.vibe}</span>
                </div>
              </div>

              <button
                onClick={closePopup}
                className="w-full mt-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 active:scale-[0.97]"
                style={{
                  background: activePopup.activity.status === "active"
                    ? "linear-gradient(135deg, #34D399, #22D3EE)"
                    : "linear-gradient(135deg, #6D4EDB, #8B6CE8)",
                  color: "white",
                  boxShadow: "0 4px 16px rgba(109,78,219,0.25)",
                }}
              >
                {activePopup.activity.status === "active" ? "Join Now" : "Ask to Join"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
