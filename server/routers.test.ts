import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ── Mock the database module ──
vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue({}),
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
  getUserById: vi.fn().mockResolvedValue({ id: 1, name: "Test User", openId: "test-open-id" }),
  getOrCreateProfile: vi.fn().mockResolvedValue({
    id: 1,
    userId: 1,
    avatarUrl: null,
    bio: null,
    pronouns: null,
    location: null,
    mbti: null,
    interests: null,
    lifestyleTags: null,
    spontaneityScore: 0,
  }),
  updateProfile: vi.fn().mockResolvedValue(undefined),
  createActivity: vi.fn().mockResolvedValue(1),
  getActivities: vi.fn().mockResolvedValue([
    { id: 1, creatorId: 1, title: "Coffee Chat", time: "Tonight", status: "planned" },
  ]),
  getActivityById: vi.fn().mockResolvedValue({
    id: 1,
    creatorId: 1,
    title: "Coffee Chat",
    time: "Tonight",
    status: "planned",
  }),
  getActivityParticipantCount: vi.fn().mockResolvedValue(3),
  getActivityParticipants: vi.fn().mockResolvedValue([]),
  getUserActivities: vi.fn().mockResolvedValue([]),
  joinActivity: vi.fn().mockResolvedValue(undefined),
  sendFriendRequest: vi.fn().mockResolvedValue(undefined),
  acceptFriendRequest: vi.fn().mockResolvedValue(undefined),
  getFriends: vi.fn().mockResolvedValue([]),
  getPendingFriendRequests: vi.fn().mockResolvedValue([]),
  createGroup: vi.fn().mockResolvedValue(1),
  getUserGroups: vi.fn().mockResolvedValue([]),
  addGroupMember: vi.fn().mockResolvedValue(undefined),
  getGroupMembers: vi.fn().mockResolvedValue([]),
  getUserConversations: vi.fn().mockResolvedValue([]),
  getConversationById: vi.fn().mockResolvedValue({ id: 1, type: "dm", title: null }),
  getConversationParticipants: vi.fn().mockResolvedValue([{ user: { id: 1, name: "Test User" }, joinedAt: Date.now() }]),
  createConversation: vi.fn().mockResolvedValue(1),
  getMessages: vi.fn().mockResolvedValue([]),
  sendMessage: vi.fn().mockResolvedValue(1),
  addReaction: vi.fn().mockResolvedValue(undefined),
  createLumiConversation: vi.fn().mockResolvedValue(1),
  getLumiConversation: vi.fn().mockResolvedValue(null),
  getLumiConversationById: vi.fn().mockResolvedValue({ id: 1, userId: 1, type: "pixie", isActive: true }),
  addLumiMessage: vi.fn().mockResolvedValue(1),
  getLumiMessages: vi.fn().mockResolvedValue([]),
  createShakeIntent: vi.fn().mockResolvedValue(1),
  getShakeIntent: vi.fn().mockResolvedValue({ id: 1, userId: 1, parsedTime: "Tonight", parsedActivity: "Coffee", parsedVibe: "Relaxed" }),
  updateShakeIntent: vi.fn().mockResolvedValue(undefined),
  getUserShakeIntents: vi.fn().mockResolvedValue([]),
  updateActivity: vi.fn().mockResolvedValue(undefined),
  deleteActivity: vi.fn().mockResolvedValue(undefined),
  leaveActivity: vi.fn().mockResolvedValue(undefined),
}));

// ── Mock the LLM module (still needed for other tests) ──
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: JSON.stringify({
            parsedTime: "Tonight",
            parsedActivity: "Coffee",
            parsedVibe: "Relaxed",
            lumiMessage: "Got it!",
          }),
        },
      },
    ],
  }),
}));

// ── Mock the Pixie API client ──
vi.mock("./pixieClient", () => ({
  pixieLiveChat: vi.fn().mockResolvedValue({
    content: "Hey! I totally get that feeling.",
    bubbles: [{ type: "comfort", text: "Hey! I totally get that feeling.", emotion: "warm", delayMs: 0 }],
    quickReplies: ["Tell me more", "What should I do?"],
    suggestedAction: "",
  }),
  pixieSuggest: vi.fn().mockResolvedValue({
    privateBubbles: [{ type: "coaching", text: "Try being open and casual!", emotion: "encouraging", delayMs: 0 }],
    suggestedPublicMessage: "Sounds fun! How about we grab coffee?",
    detectedMode: "social_soothing",
    detectedIntent: "wants_to_connect",
    emotionDetected: "curious",
    riskLevel: "low",
    confidence: 0.85,
  }),
  pixieAutoContext: vi.fn().mockResolvedValue({
    shouldSpeak: false,
    visibility: "none",
    interventionType: "stay_silent",
    reason: "No intervention needed",
    message: null,
    suggestedNextAction: "none",
    planUpdate: { activity: null, time: null, place: null, notes: null },
    cooldownTurns: 5,
    riskLevel: "low",
    confidence: 0.9,
  }),
  pixieChat: vi.fn().mockResolvedValue({
    responseStyle: "single",
    visibility: "private",
    bubbles: [{ type: "coaching", text: "You're doing great!", emotion: "warm", delayMs: 0 }],
    suggestedPublicMessage: null,
    quickReplies: [],
    riskLevel: "low",
    confidence: 0.8,
  }),
  askLumi: vi.fn().mockResolvedValue({
    analysis: { scene: "social", emotions: ["curious"], intensity: 3, risk_level: "low", user_need: "social_support", thinking_trap: [], should_generate_reply: true, mode: "social_soothing" },
    response: { mode: "social_soothing", your_vibe_right_now: "You seem curious!", tiny_next_move: "Just be yourself" },
    safetyFlagged: false,
  }),
}));

// ── Helper to create authenticated context ──
function createAuthContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-open-id",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("Profile Router", () => {
  it("profile.me returns user and profile", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.profile.me();
    expect(result.user).toBeDefined();
    expect(result.user.id).toBe(1);
    expect(result.profile).toBeDefined();
  });

  it("profile.update succeeds", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.profile.update({ bio: "Hello world" });
    expect(result.success).toBe(true);
  });

  it("profile.getById returns user profile", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.profile.getById({ userId: 1 });
    expect(result).toBeDefined();
    expect(result?.user.id).toBe(1);
  });
});

describe("Activity Router", () => {
  it("activity.list returns activities with participant counts", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.activity.list({ limit: 10, offset: 0 });
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]).toHaveProperty("participantCount");
  });

  it("activity.create returns new activity id", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.activity.create({
      title: "Coffee Chat",
      time: "Tonight · 7:30 PM",
      location: "Starbucks",
      tags: ["coffee", "chill"],
    });
    expect(result.id).toBe(1);
  });

  it("activity.join succeeds", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.activity.join({ activityId: 1 });
    expect(result.success).toBe(true);
  });

  it("activity.getById returns activity with participants", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.activity.getById({ id: 1 });
    expect(result).toBeDefined();
    expect(result?.title).toBe("Coffee Chat");
  });

  it("rejects unauthenticated access", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.activity.list()).rejects.toThrow();
  });

  it("activity.update succeeds for creator", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.activity.update({ id: 1, title: "Updated Title" });
    expect(result.success).toBe(true);
  });

  it("activity.update rejects non-creator", async () => {
    const db = await import("./db");
    (db.getActivityById as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      id: 1,
      creatorId: 999, // different user
      title: "Coffee Chat",
      time: "Tonight",
      status: "planned",
    });
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.activity.update({ id: 1, title: "Hacked" })).rejects.toThrow(
      "Only the creator can update this activity"
    );
  });

  it("activity.delete succeeds for creator", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.activity.delete({ id: 1 });
    expect(result.success).toBe(true);
  });

  it("activity.delete rejects non-creator", async () => {
    const db = await import("./db");
    (db.getActivityById as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      id: 1,
      creatorId: 999,
      title: "Coffee Chat",
      time: "Tonight",
      status: "planned",
    });
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.activity.delete({ id: 1 })).rejects.toThrow(
      "Only the creator can delete this activity"
    );
  });

  it("activity.leave succeeds", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.activity.leave({ activityId: 1 });
    expect(result.success).toBe(true);
  });
});

describe("Friends Router", () => {
  it("friends.list returns empty array for new user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.friends.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("friends.sendRequest succeeds", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.friends.sendRequest({ friendId: 2 });
    expect(result.success).toBe(true);
  });

  it("friends.sendRequest rejects self-add", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.friends.sendRequest({ friendId: 1 })).rejects.toThrow(
      "Cannot add yourself as a friend"
    );
  });

  it("friends.acceptRequest succeeds", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.friends.acceptRequest({ friendId: 2 });
    expect(result.success).toBe(true);
  });
});

describe("Groups Router", () => {
  it("groups.create returns group id", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.groups.create({ name: "Study Group" });
    expect(result.id).toBe(1);
  });

  it("groups.list returns user groups", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.groups.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Chat Router", () => {
  it("chat.conversations returns user conversations", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.conversations();
    expect(Array.isArray(result)).toBe(true);
  });

  it("chat.createConversation returns conversation id", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.createConversation({
      type: "dm",
      participantIds: [2],
    });
    expect(result.id).toBe(1);
  });

  it("chat.sendMessage returns message id", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.sendMessage({
      conversationId: 1,
      content: "Hello!",
    });
    expect(result.id).toBe(1);
  });

  it("chat.messages returns messages", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.messages({ conversationId: 1 });
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Activity Match", () => {
  it("activity.match returns matched activities for valid intent", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.activity.match({ intentId: 1 });
    expect(result).toHaveProperty("intentId", 1);
    expect(result).toHaveProperty("matchedActivities");
    expect(result).toHaveProperty("totalMatches");
  });
});

describe("Lumi Router", () => {
  it("lumi.pixie.getConversation creates or returns conversation", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.lumi.pixie.getConversation();
    expect(result).toBeDefined();
    expect(result?.type).toBe("pixie");
  });

  it("lumi.pixie.send returns AI response", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.lumi.pixie.send({
      conversationId: 1,
      content: "I'm feeling anxious about meeting new people",
    });
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("content");
  });

  it("lumi.analyzeIntent parses user intent", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.lumi.analyzeIntent({
      inputText: "I want to grab coffee tonight",
      selectedTime: "Tonight",
      selectedActivities: ["Coffee"],
    });
    expect(result).toHaveProperty("intentId");
    expect(result).toHaveProperty("parsedTime");
    expect(result).toHaveProperty("parsedActivity");
  });

  it("lumi.askLumi returns suggestion", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.lumi.askLumi({
      conversationId: 1,
      chatContext: [
        { sender: "Alice", text: "Hey, want to hang out?" },
        { sender: "Me", text: "Sure, what do you have in mind?" },
      ],
    });
    expect(result).toBeDefined();
    expect(result).toHaveProperty("suggestion");
    expect(result).toHaveProperty("coaching");
  });

  it("lumi.whisper.getSession creates or returns whisper session", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.lumi.whisper.getSession({ conversationId: 1 });
    expect(result).toBeDefined();
  });

  it("lumi.whisper.send returns coaching response", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.lumi.whisper.send({
      sessionId: 1,
      content: "What should I say next?",
      chatContext: [
        { sender: "Alice", text: "I had a rough day" },
        { sender: "Me", text: "Oh no, what happened?" },
      ],
    });
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("messages");
    expect(result).toHaveProperty("bubbles");
    expect(result).toHaveProperty("metrics");
  });

  it("lumi.autoContext returns intervention decision", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.lumi.autoContext({
      conversationId: 1,
      chatContext: [
        { sender: "Alice", text: "Should we meet at 7?" },
        { sender: "Bob", text: "Works for me!" },
      ],
    });
    expect(result).toHaveProperty("shouldSpeak");
    expect(result).toHaveProperty("visibility");
    expect(result).toHaveProperty("interventionType");
    expect(result).toHaveProperty("riskLevel");
  });

  it("lumi.askLumiDeep returns safety-aware response", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.lumi.askLumiDeep({
      message: "I'm feeling really down today",
      chatContext: [{ role: "user", content: "Everything feels hard" }],
    });
    expect(result).toHaveProperty("analysis");
    expect(result).toHaveProperty("response");
    expect(result).toHaveProperty("safetyFlagged");
    expect(result.analysis).toHaveProperty("risk_level");
    expect(result.response).toHaveProperty("mode");
  });
});
