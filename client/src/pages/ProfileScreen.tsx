/**
 * ProfileScreen — Sponty Profile Page
 * Connected to real backend: profile.me, profile.update
 * Design: Inspired by Hinge/Bumble editorial-style profiles
 */

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

const AVATAR_URL = "/manus-storage/user-avatar_245c732e.jpg";

// Default prompts (stored locally for now)
const DEFAULT_PROMPTS = [
  {
    question: "My ideal spontaneous plan is...",
    answer: "Grabbing coffee at a new café, then wandering wherever the conversation takes us ☕✨",
  },
  {
    question: "I'm most fun when...",
    answer: "It's golden hour and someone suggests we go somewhere we've never been before 🌅",
  },
  {
    question: "You should shake me if...",
    answer: "You love deep talks, good food, or need a hiking buddy who takes too many photos 📸",
  },
];

const DEFAULT_PHOTOS = [
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663738049557/mGMa6ET3n7Mss6WgM5gS4R/profile-photo-hiking-P6UmCuq8k6viTw6GTPybya.webp",
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663738049557/mGMa6ET3n7Mss6WgM5gS4R/profile-photo-cafe-gmk4YHojtyAhBcTe79w95U.webp",
];

export default function ProfileScreen() {
  const [activeSection, setActiveSection] = useState<"view" | "edit">("view");
  const { user, logout } = useAuth();

  // Fetch profile from backend
  const profileQuery = trpc.profile.me.useQuery();
  const updateProfile = trpc.profile.update.useMutation({
    onSuccess: () => {
      profileQuery.refetch();
      setActiveSection("view");
    },
  });

  // Edit state
  const [editBio, setEditBio] = useState("");
  const [editPronouns, setEditPronouns] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editMbti, setEditMbti] = useState("");

  const profile = profileQuery.data?.profile;
  const userName = profileQuery.data?.user?.name ?? user?.name ?? "User";

  // Parse interests and lifestyle from profile
  const interests = profile?.interests
    ? (typeof profile.interests === "string" ? JSON.parse(profile.interests) : profile.interests) as string[]
    : ["☕ Coffee", "🥾 Hiking", "📚 Reading", "🎵 Live Music", "🍜 Foodie", "📷 Photography"];

  const lifestyleTags = profile?.lifestyleTags
    ? (typeof profile.lifestyleTags === "string" ? JSON.parse(profile.lifestyleTags) : profile.lifestyleTags) as string[]
    : ["🌙 Night owl", "🍷 Social drinker", "♒ Aquarius", "🐱 Cat lover"];

  const handleStartEdit = () => {
    setEditBio(profile?.bio ?? "");
    setEditPronouns(profile?.pronouns ?? "");
    setEditLocation(profile?.location ?? "");
    setEditMbti(profile?.mbti ?? "");
    setActiveSection("edit");
  };

  const handleSaveProfile = () => {
    updateProfile.mutate({
      bio: editBio || undefined,
      pronouns: editPronouns || undefined,
      location: editLocation || undefined,
      mbti: editMbti || undefined,
    });
  };

  if (profileQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={24} className="animate-spin" style={{ color: "oklch(0.55 0.22 290)" }} />
      </div>
    );
  }

  if (profileQuery.isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <p style={{ color: "oklch(0.5 0.1 290)", fontSize: 14 }}>Failed to load profile</p>
        <button
          onClick={() => profileQuery.refetch()}
          style={{
            padding: "8px 16px",
            borderRadius: 12,
            background: "oklch(0.55 0.22 290)",
            color: "white",
            fontSize: 13,
            fontWeight: 600,
            border: "none",
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: 32 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "4px 4px 16px",
        }}
      >
        <h1
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 28,
            fontWeight: 700,
            color: "oklch(0.25 0.12 290)",
          }}
        >
          Profile
          <span style={{ color: "oklch(0.65 0.2 290)", marginLeft: 4, fontSize: 14 }}>✦</span>
        </h1>
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={handleStartEdit}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: activeSection === "edit" ? "oklch(0.55 0.22 290)" : "oklch(0.95 0.03 290)",
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: 16,
            }}
          >
            {activeSection === "edit" ? "✓" : "✏️"}
          </button>
          <button
            onClick={() => logout()}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "oklch(0.95 0.03 290)",
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: 16,
            }}
          >
            ⚙️
          </button>
        </div>
      </div>

      {/* Hero Avatar Section */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <div style={{ position: "relative", width: 120, height: 120, marginBottom: 16 }}>
          <div
            className="story-ring-active"
            style={{ position: "absolute", inset: -4, borderRadius: "50%" }}
          />
          <img
            src={profile?.avatarUrl || AVATAR_URL}
            alt="Profile"
            style={{
              width: 120,
              height: 120,
              borderRadius: "50%",
              objectFit: "cover",
              border: "3px solid white",
              position: "relative",
              zIndex: 1,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 4,
              right: 4,
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "linear-gradient(135deg, oklch(0.65 0.2 290), oklch(0.55 0.25 290))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid white",
              zIndex: 2,
              fontSize: 14,
              color: "white",
            }}
          >
            ✓
          </div>
        </div>

        {/* Name & basic info */}
        <h2
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 24,
            fontWeight: 700,
            color: "oklch(0.22 0.12 290)",
            marginBottom: 4,
          }}
        >
          {userName}
        </h2>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap", justifyContent: "center" }}>
          {(profile?.pronouns || activeSection === "view") && (
            <span
              style={{
                fontSize: 13,
                color: "oklch(0.5 0.1 290)",
                background: "oklch(0.95 0.03 290)",
                padding: "3px 10px",
                borderRadius: 12,
              }}
            >
              {profile?.pronouns || "they/them"}
            </span>
          )}
          {(profile?.location || activeSection === "view") && (
            <span
              style={{
                fontSize: 13,
                color: "oklch(0.5 0.1 290)",
                background: "oklch(0.95 0.03 290)",
                padding: "3px 10px",
                borderRadius: 12,
              }}
            >
              📍 {profile?.location || "Earth"}
            </span>
          )}
          {(profile?.mbti || activeSection === "view") && (
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "oklch(0.45 0.2 290)",
                background: "linear-gradient(135deg, oklch(0.92 0.08 290), oklch(0.88 0.1 320))",
                padding: "3px 10px",
                borderRadius: 12,
                border: "1px solid oklch(0.82 0.1 290)",
              }}
            >
              🧠 {profile?.mbti || "INFP"}
            </span>
          )}
        </div>

        {/* Bio */}
        {activeSection === "view" ? (
          <p
            style={{
              fontSize: 14,
              lineHeight: 1.6,
              color: "oklch(0.4 0.06 290)",
              textAlign: "center",
              maxWidth: 280,
              marginTop: 4,
            }}
          >
            {profile?.bio || "Tell the world about yourself ✨"}
          </p>
        ) : null}
      </div>

      {/* Edit Form */}
      {activeSection === "edit" && (
        <div
          style={{
            background: "white",
            borderRadius: 20,
            padding: "20px",
            marginBottom: 20,
            boxShadow: "0 2px 12px oklch(0.5 0.1 290 / 0.06)",
          }}
        >
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "oklch(0.25 0.12 290)", marginBottom: 16 }}>
            Edit Profile
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "oklch(0.5 0.1 290)", marginBottom: 4, display: "block" }}>Bio</label>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Tell the world about yourself..."
                maxLength={500}
                style={{
                  width: "100%",
                  minHeight: 80,
                  borderRadius: 12,
                  border: "1.5px solid oklch(0.88 0.05 290)",
                  padding: "10px 12px",
                  fontSize: 14,
                  color: "oklch(0.3 0.06 290)",
                  resize: "vertical",
                  outline: "none",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "oklch(0.5 0.1 290)", marginBottom: 4, display: "block" }}>Pronouns</label>
                <input
                  value={editPronouns}
                  onChange={(e) => setEditPronouns(e.target.value)}
                  placeholder="she/her"
                  style={{
                    width: "100%",
                    borderRadius: 10,
                    border: "1.5px solid oklch(0.88 0.05 290)",
                    padding: "8px 12px",
                    fontSize: 14,
                    color: "oklch(0.3 0.06 290)",
                    outline: "none",
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "oklch(0.5 0.1 290)", marginBottom: 4, display: "block" }}>MBTI</label>
                <input
                  value={editMbti}
                  onChange={(e) => setEditMbti(e.target.value)}
                  placeholder="INFP"
                  maxLength={8}
                  style={{
                    width: "100%",
                    borderRadius: 10,
                    border: "1.5px solid oklch(0.88 0.05 290)",
                    padding: "8px 12px",
                    fontSize: 14,
                    color: "oklch(0.3 0.06 290)",
                    outline: "none",
                  }}
                />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: "oklch(0.5 0.1 290)", marginBottom: 4, display: "block" }}>Location</label>
              <input
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder="Melbourne, AU"
                style={{
                  width: "100%",
                  borderRadius: 10,
                  border: "1.5px solid oklch(0.88 0.05 290)",
                  padding: "8px 12px",
                  fontSize: 14,
                  color: "oklch(0.3 0.06 290)",
                  outline: "none",
                }}
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button
              onClick={() => setActiveSection("view")}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: 12,
                background: "transparent",
                border: "1.5px solid oklch(0.85 0.06 290)",
                color: "oklch(0.5 0.15 290)",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveProfile}
              disabled={updateProfile.isPending}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: 12,
                background: "linear-gradient(135deg, oklch(0.6 0.22 290), oklch(0.5 0.25 310))",
                color: "white",
                fontSize: 14,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                opacity: updateProfile.isPending ? 0.7 : 1,
              }}
            >
              {updateProfile.isPending ? "Saving…" : "Save ✦"}
            </button>
          </div>
        </div>
      )}

      {/* Spontaneity Score */}
      <div
        style={{
          background: "linear-gradient(135deg, oklch(0.92 0.06 290), oklch(0.96 0.03 320))",
          borderRadius: 20,
          padding: "18px 20px",
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "linear-gradient(135deg, oklch(0.6 0.22 290), oklch(0.5 0.25 310))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: 20, fontWeight: 800, color: "white" }}>87</span>
        </div>
        <div>
          <p
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 16,
              fontWeight: 700,
              color: "oklch(0.25 0.12 290)",
              marginBottom: 2,
            }}
          >
            Spontaneity Score
          </p>
          <p style={{ fontSize: 12, color: "oklch(0.5 0.1 290)" }}>
            Top 15% most spontaneous in your area ✨
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 10,
          marginBottom: 24,
        }}
      >
        {[
          { value: 23, label: "Activities" },
          { value: 14, label: "Friends" },
          { value: 56, label: "Shakes" },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              background: "white",
              borderRadius: 16,
              padding: "14px 8px",
              textAlign: "center",
              boxShadow: "0 2px 8px oklch(0.5 0.1 290 / 0.06)",
            }}
          >
            <p style={{ fontSize: 22, fontWeight: 700, color: "oklch(0.45 0.2 290)", marginBottom: 2 }}>
              {stat.value}
            </p>
            <p style={{ fontSize: 11, color: "oklch(0.55 0.08 290)" }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Prompt Cards */}
      <div style={{ marginBottom: 24 }}>
        <h3
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 18,
            fontWeight: 700,
            color: "oklch(0.25 0.12 290)",
            marginBottom: 12,
          }}
        >
          About Me
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {DEFAULT_PROMPTS.map((prompt, i) => (
            <div
              key={i}
              style={{
                background: "white",
                borderRadius: 20,
                padding: "16px 18px",
                boxShadow: "0 2px 12px oklch(0.5 0.1 290 / 0.06)",
                borderLeft: `3px solid oklch(${0.65 + i * 0.05} ${0.2 - i * 0.03} ${290 + i * 15})`,
              }}
            >
              <p
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "oklch(0.55 0.15 290)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  marginBottom: 6,
                }}
              >
                {prompt.question}
              </p>
              <p style={{ fontSize: 15, lineHeight: 1.5, color: "oklch(0.3 0.06 290)" }}>
                {prompt.answer}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Photo Grid */}
      <div style={{ marginBottom: 24 }}>
        <h3
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 18,
            fontWeight: 700,
            color: "oklch(0.25 0.12 290)",
            marginBottom: 12,
          }}
        >
          Moments
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {DEFAULT_PHOTOS.map((photo, i) => (
            <div
              key={i}
              style={{
                borderRadius: 16,
                overflow: "hidden",
                aspectRatio: "3/4",
                boxShadow: "0 4px 16px oklch(0.5 0.1 290 / 0.1)",
              }}
            >
              <img
                src={photo}
                alt={`Moment ${i + 1}`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Interests */}
      <div style={{ marginBottom: 24 }}>
        <h3
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 18,
            fontWeight: 700,
            color: "oklch(0.25 0.12 290)",
            marginBottom: 12,
          }}
        >
          Interests
        </h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {interests.map((interest) => {
            const parts = interest.split(" ");
            const emoji = parts.length > 1 ? parts[0] : "✨";
            const label = parts.length > 1 ? parts.slice(1).join(" ") : interest;
            return (
              <span
                key={interest}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  background: "white",
                  border: "1.5px solid oklch(0.88 0.06 290)",
                  borderRadius: 20,
                  padding: "7px 14px",
                  fontSize: 13,
                  color: "oklch(0.35 0.08 290)",
                  fontWeight: 500,
                }}
              >
                <span style={{ fontSize: 15 }}>{emoji}</span>
                {label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Lifestyle Details */}
      <div style={{ marginBottom: 24 }}>
        <h3
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 18,
            fontWeight: 700,
            color: "oklch(0.25 0.12 290)",
            marginBottom: 12,
          }}
        >
          Lifestyle
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {lifestyleTags.map((item) => {
            const parts = item.split(" ");
            const icon = parts.length > 1 ? parts[0] : "✨";
            const label = parts.length > 1 ? parts.slice(1).join(" ") : item;
            return (
              <div
                key={item}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  background: "oklch(0.97 0.015 290)",
                  borderRadius: 14,
                  padding: "12px 16px",
                }}
              >
                <span style={{ fontSize: 18 }}>{icon}</span>
                <span style={{ fontSize: 14, color: "oklch(0.35 0.06 290)", fontWeight: 500 }}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
        <button
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: 16,
            background: "linear-gradient(135deg, oklch(0.6 0.22 290), oklch(0.5 0.25 310))",
            color: "white",
            fontSize: 15,
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
            letterSpacing: "0.3px",
          }}
        >
          Share Profile ✦
        </button>
        <button
          onClick={() => logout()}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: 16,
            background: "transparent",
            color: "oklch(0.5 0.15 290)",
            fontSize: 14,
            fontWeight: 500,
            border: "1.5px solid oklch(0.85 0.06 290)",
            cursor: "pointer",
          }}
        >
          Log Out
        </button>
      </div>
    </div>
  );
}
