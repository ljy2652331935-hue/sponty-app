/**
 * ActivityScreen — Screen 2
 * Connected to real backend: activity.list and activity.mine
 */

import { useState } from "react";
import { Bell, Bookmark, MapPin, Users, ChevronRight, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { mockActivities, mockPlans } from "@/lib/mockData";

const dateItems = [
  { day: 6, label: "Thu" },
  { day: 7, label: "Fri" },
  { day: 8, label: "Sat" },
  { day: 9, label: "Sun" },
  { day: 10, label: "Mon" },
  { day: 11, label: "Tue" },
];

export default function ActivityScreen() {
  const [selectedDay, setSelectedDay] = useState(8);

  // Fetch all activities
  const activitiesQuery = trpc.activity.list.useQuery({ limit: 20, offset: 0 });
  // Fetch user's own plans
  const myPlansQuery = trpc.activity.mine.useQuery();

  // Join mutation
  const joinActivity = trpc.activity.join.useMutation({
    onSuccess: () => {
      activitiesQuery.refetch();
    },
  });

  // Use backend data if available, otherwise fall back to rich mock data for demo
  const activities = activitiesQuery.data && activitiesQuery.data.length > 0
    ? activitiesQuery.data
    : (!activitiesQuery.isLoading ? mockActivities : []);
  const myPlans = myPlansQuery.data && myPlansQuery.data.length > 0
    ? myPlansQuery.data
    : (!myPlansQuery.isLoading ? mockPlans : []);

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#FBF8F5" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-2 pb-3">
        <h1
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 32,
            fontWeight: 700,
            color: "#2D1B69",
            letterSpacing: "-0.02em",
          }}
        >
          Activity
        </h1>
        <button
          className="w-10 h-10 rounded-xl flex items-center justify-center active:scale-90 transition-transform"
          style={{
            background: "white",
            border: "1px solid rgba(200,180,255,0.2)",
            boxShadow: "0 1px 6px rgba(109,78,219,0.08)",
          }}
        >
          <Bell size={18} color="#4A3B6B" />
        </button>
      </div>

      <div className="flex flex-col gap-4 px-5 pb-6">
        {/* Date Hero Card */}
        <div
          className="relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(210,195,255,0.6), rgba(190,170,240,0.5))",
            borderRadius: 20,
            padding: "18px 20px",
          }}
        >
          <div className="flex items-center">
            <div style={{ flex: 1, borderRight: "1px solid rgba(109,78,219,0.15)", paddingRight: 16 }}>
              <p className="text-sm font-medium" style={{ color: "#5A4A8A", opacity: 0.8 }}>
                {new Date().toLocaleDateString("en-US", { weekday: "short" })}
              </p>
              <p
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: 34,
                  fontWeight: 700,
                  color: "#2D1B69",
                  lineHeight: 1.1,
                }}
              >
                {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </p>
            </div>

            <div style={{ flex: 1.3, paddingLeft: 16 }}>
              <p
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: 26,
                  fontWeight: 700,
                  color: "#2D1B69",
                  lineHeight: 1,
                }}
              >
                {new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
              </p>
              <p className="text-sm font-medium mt-0.5" style={{ color: "#4A3B6B" }}>
                {myPlans.length} plan{myPlans.length !== 1 ? "s" : ""} today
              </p>
              {myPlans.length > 0 && (
                <p className="text-xs mt-0.5" style={{ color: "#6B5A9A" }}>
                  Next up: {myPlans[0].title}
                </p>
              )}
            </div>
          </div>

          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-4xl opacity-60">
            ☕
          </div>
        </div>

        {/* Date Strip */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {dateItems.map(({ day, label }) => {
            const isActive = selectedDay === day;
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className="flex flex-col items-center transition-all duration-150 active:scale-90"
                style={{
                  minWidth: 50,
                  padding: "10px 8px",
                  borderRadius: 16,
                  background: isActive ? "#3D2B8E" : "white",
                  border: isActive ? "none" : "1.5px solid rgba(200,180,255,0.2)",
                  boxShadow: isActive ? "0 4px 14px rgba(61,43,142,0.3)" : "0 1px 4px rgba(0,0,0,0.03)",
                }}
              >
                <span
                  className="text-lg font-bold leading-none"
                  style={{ color: isActive ? "white" : "#2D1B69" }}
                >
                  {day}
                </span>
                <span
                  className="text-xs font-medium mt-0.5"
                  style={{ color: isActive ? "rgba(255,255,255,0.7)" : "#8B7AAD" }}
                >
                  {label}
                </span>
              </button>
            );
          })}
          <button
            className="flex items-center justify-center"
            style={{
              minWidth: 36,
              borderRadius: 16,
              background: "white",
              border: "1.5px solid rgba(200,180,255,0.2)",
            }}
          >
            <ChevronRight size={16} color="#8B7AAD" />
          </button>
        </div>

        {/* Your Plans */}
        <div>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 20,
              fontWeight: 700,
              color: "#2D1B69",
              marginBottom: 10,
            }}
          >
            Your plans
          </h2>
          {myPlansQuery.isLoading ? (
            <div className="flex items-center gap-2 py-4 justify-center">
              <Loader2 size={16} className="animate-spin" style={{ color: "#6D4EDB" }} />
              <span className="text-sm" style={{ color: "#7C6BA0" }}>Loading plans…</span>
            </div>
          ) : myPlans.length > 0 ? (
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {myPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="flex items-center gap-2.5 flex-shrink-0"
                  style={{
                    padding: "12px 14px",
                    borderRadius: 16,
                    background: "rgba(255,255,255,0.8)",
                    border: "1px solid rgba(200,180,255,0.12)",
                    boxShadow: "0 1px 6px rgba(150,120,200,0.06)",
                    minWidth: 170,
                  }}
                >
                  <span className="text-xl">{plan.emoji || "✨"}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: "#2D1B69" }}>
                      {plan.title}
                    </p>
                    <p className="text-xs" style={{ color: "#8B7AAD" }}>
                      {plan.time}{plan.location ? ` · ${plan.location}` : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4" style={{ background: "rgba(255,255,255,0.5)", borderRadius: 16 }}>
              <p className="text-sm" style={{ color: "#8B7AAD" }}>No plans yet — shake to find activities!</p>
            </div>
          )}
        </div>

        {/* Available Activities */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 20,
                fontWeight: 700,
                color: "#2D1B69",
              }}
            >
              Shaken results for you
            </h2>
            <span style={{ color: "#C4B5FD" }}>✦</span>
          </div>

          {activitiesQuery.isLoading ? (
            <div className="flex items-center gap-2 py-8 justify-center">
              <Loader2 size={18} className="animate-spin" style={{ color: "#6D4EDB" }} />
              <span className="text-sm" style={{ color: "#7C6BA0" }}>Loading activities…</span>
            </div>
          ) : activities.length > 0 ? (
            <div className="flex flex-col gap-3">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex overflow-hidden"
                  style={{
                    borderRadius: 16,
                    background: "rgba(255,255,255,0.8)",
                    border: "1px solid rgba(200,180,255,0.12)",
                    boxShadow: "0 1px 6px rgba(150,120,200,0.06)",
                  }}
                >
                  {/* Image or Emoji */}
                  <div
                    className="flex-shrink-0 flex items-center justify-center"
                    style={{
                      width: 100,
                      minHeight: 110,
                      background: activity.imageUrl
                        ? undefined
                        : "linear-gradient(135deg, rgba(210,195,255,0.4), rgba(190,170,240,0.3))",
                    }}
                  >
                    {activity.imageUrl ? (
                      <img
                        src={activity.imageUrl}
                        alt={activity.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl">{activity.emoji || "✨"}</span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-3 flex flex-col gap-1.5">
                    <div className="flex items-start justify-between">
                      <h3 className="text-sm font-bold" style={{ color: "#2D1B69" }}>
                        {activity.title}
                      </h3>
                      <button className="ml-2 opacity-50 hover:opacity-100 transition-opacity">
                        <Bookmark size={15} color="#8B7AAD" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1 text-xs" style={{ color: "#6B5A9A" }}>
                      <span>{activity.time}</span>
                      {activity.location && (
                        <>
                          <span>·</span>
                          <MapPin size={11} />
                          <span>{activity.location}</span>
                        </>
                      )}
                    </div>

                    {/* Tags */}
                    {activity.tags && (activity.tags as string[]).length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {(activity.tags as string[]).map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: "rgba(200,180,255,0.15)", color: "#4A3B6B" }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Bottom row */}
                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-1.5">
                        {(activity as any).creatorAvatar ? (
                          <img src={(activity as any).creatorAvatar} alt="" style={{ width: 18, height: 18, borderRadius: "50%", objectFit: "cover", border: "1.5px solid white" }} />
                        ) : null}
                        <div className="flex items-center gap-1 text-xs" style={{ color: "#8B7AAD" }}>
                          <Users size={12} />
                          <span>{activity.participantCount ?? (activity as any).interested ?? 0} interested</span>
                        </div>
                      </div>
                      <button
                        onClick={() => joinActivity.mutate({ activityId: activity.id, status: "interested" })}
                        disabled={joinActivity.isPending}
                        className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-white active:scale-90 transition-transform"
                        style={{
                          background: "linear-gradient(135deg, #6D4EDB, #8B6CE8)",
                          boxShadow: "0 2px 8px rgba(109,78,219,0.3)",
                          opacity: joinActivity.isPending ? 0.7 : 1,
                        }}
                      >
                        Join
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8" style={{ background: "rgba(255,255,255,0.5)", borderRadius: 16 }}>
              <p className="text-2xl mb-2">🌟</p>
              <p className="text-sm font-medium" style={{ color: "#2D1B69" }}>No activities yet</p>
              <p className="text-xs mt-1" style={{ color: "#8B7AAD" }}>Shake to discover what's happening around you!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
