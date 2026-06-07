import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  json,
  bigint,
} from "drizzle-orm/mysql-core";

// ═══════════════════════════════════════════════════════════════
// USERS
// ═══════════════════════════════════════════════════════════════

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// USER PROFILES (extended user info for social features)
// ═══════════════════════════════════════════════════════════════

export const userProfiles = mysqlTable("user_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  avatarUrl: text("avatarUrl"),
  bio: text("bio"),
  pronouns: varchar("pronouns", { length: 32 }),
  location: varchar("location", { length: 128 }),
  mbti: varchar("mbti", { length: 8 }),
  interests: json("interests").$type<string[]>(),
  lifestyleTags: json("lifestyleTags").$type<string[]>(),
  spontaneityScore: int("spontaneityScore").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// ACTIVITIES (shaken/matched activities)
// ═══════════════════════════════════════════════════════════════

export const activities = mysqlTable("activities", {
  id: int("id").autoincrement().primaryKey(),
  creatorId: int("creatorId").notNull(),
  title: varchar("title", { length: 256 }).notNull(),
  description: text("description"),
  emoji: varchar("emoji", { length: 16 }),
  imageUrl: text("imageUrl"),
  time: varchar("time", { length: 128 }).notNull(), // e.g. "Tonight · 7:30 PM"
  scheduledAt: bigint("scheduledAt", { mode: "number" }), // UTC ms timestamp
  location: varchar("location", { length: 256 }),
  tags: json("tags").$type<string[]>(),
  vibe: varchar("vibe", { length: 128 }),
  status: mysqlEnum("status", ["planned", "active", "completed", "cancelled"]).default("planned").notNull(),
  maxParticipants: int("maxParticipants"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = typeof activities.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// ACTIVITY PARTICIPANTS
// ═══════════════════════════════════════════════════════════════

export const activityParticipants = mysqlTable("activity_participants", {
  id: int("id").autoincrement().primaryKey(),
  activityId: int("activityId").notNull(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["interested", "joined", "matched"]).default("interested").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

export type ActivityParticipant = typeof activityParticipants.$inferSelect;
export type InsertActivityParticipant = typeof activityParticipants.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// FRIENDSHIPS
// ═══════════════════════════════════════════════════════════════

export const friendships = mysqlTable("friendships", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  friendId: int("friendId").notNull(),
  status: mysqlEnum("status", ["pending", "accepted", "blocked"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Friendship = typeof friendships.$inferSelect;
export type InsertFriendship = typeof friendships.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// GROUPS
// ═══════════════════════════════════════════════════════════════

export const groups = mysqlTable("groups", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 128 }).notNull(),
  description: text("description"),
  avatarUrl: text("avatarUrl"),
  creatorId: int("creatorId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Group = typeof groups.$inferSelect;
export type InsertGroup = typeof groups.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// GROUP MEMBERS
// ═══════════════════════════════════════════════════════════════

export const groupMembers = mysqlTable("group_members", {
  id: int("id").autoincrement().primaryKey(),
  groupId: int("groupId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["member", "admin", "owner"]).default("member").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

export type GroupMember = typeof groupMembers.$inferSelect;
export type InsertGroupMember = typeof groupMembers.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// CONVERSATIONS (DM or group chat)
// ═══════════════════════════════════════════════════════════════

export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  type: mysqlEnum("type", ["dm", "group", "activity"]).notNull(),
  title: varchar("title", { length: 256 }),
  groupId: int("groupId"), // if type = group
  activityId: int("activityId"), // if type = activity
  lastMessageAt: bigint("lastMessageAt", { mode: "number" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// CONVERSATION PARTICIPANTS
// ═══════════════════════════════════════════════════════════════

export const conversationParticipants = mysqlTable("conversation_participants", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  userId: int("userId").notNull(),
  lastReadAt: bigint("lastReadAt", { mode: "number" }),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

export type ConversationParticipant = typeof conversationParticipants.$inferSelect;
export type InsertConversationParticipant = typeof conversationParticipants.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// MESSAGES
// ═══════════════════════════════════════════════════════════════

export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  senderId: int("senderId").notNull(),
  content: text("content").notNull(),
  messageType: mysqlEnum("messageType", ["text", "image", "audio", "system", "lumi_bubble"]).default("text").notNull(),
  reactions: json("reactions").$type<{ emoji: string; userIds: number[] }[]>(),
  createdAt: bigint("createdAt", { mode: "number" }).notNull(), // UTC ms
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// LUMI CONVERSATIONS (AI chat sessions — separate from human chats)
// Covers: Pixie standalone chat, Whisper context chat, Ask Lumi suggestions
// ═══════════════════════════════════════════════════════════════

export const lumiConversations = mysqlTable("lumi_conversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["pixie", "whisper", "ask_lumi", "match_analysis"]).notNull(),
  /** For whisper/ask_lumi: the human conversation this is attached to */
  contextConversationId: int("contextConversationId"),
  title: varchar("title", { length: 256 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LumiConversation = typeof lumiConversations.$inferSelect;
export type InsertLumiConversation = typeof lumiConversations.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// LUMI MESSAGES (AI conversation messages)
// ═══════════════════════════════════════════════════════════════

export const lumiMessages = mysqlTable("lumi_messages", {
  id: int("id").autoincrement().primaryKey(),
  lumiConversationId: int("lumiConversationId").notNull(),
  role: mysqlEnum("role", ["user", "lumi"]).notNull(),
  content: text("content").notNull(),
  /** Structured metadata: suggestions, vibes, watch-outs, metrics */
  metadata: json("metadata").$type<Record<string, unknown>>(),
  createdAt: bigint("createdAt", { mode: "number" }).notNull(), // UTC ms
});

export type LumiMessage = typeof lumiMessages.$inferSelect;
export type InsertLumiMessage = typeof lumiMessages.$inferInsert;

// ═══════════════════════════════════════════════════════════════
// SHAKE INTENTS (user's match input from ShakeScreen)
// ═══════════════════════════════════════════════════════════════

export const shakeIntents = mysqlTable("shake_intents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  inputText: text("inputText"), // free-text intent
  selectedTime: varchar("selectedTime", { length: 64 }), // "Now", "Tonight", etc.
  selectedActivities: json("selectedActivities").$type<string[]>(),
  /** AI-parsed result */
  parsedTime: varchar("parsedTime", { length: 128 }),
  parsedActivity: varchar("parsedActivity", { length: 128 }),
  parsedVibe: varchar("parsedVibe", { length: 128 }),
  /** Matched activity IDs */
  matchedActivityIds: json("matchedActivityIds").$type<number[]>(),
  status: mysqlEnum("status", ["pending", "analyzed", "matched", "expired"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ShakeIntent = typeof shakeIntents.$inferSelect;
export type InsertShakeIntent = typeof shakeIntents.$inferInsert;
