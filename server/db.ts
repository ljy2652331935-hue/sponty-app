import { and, desc, eq, or, sql, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  userProfiles,
  InsertUserProfile,
  activities,
  InsertActivity,
  activityParticipants,
  InsertActivityParticipant,
  friendships,
  InsertFriendship,
  groups,
  InsertGroup,
  groupMembers,
  InsertGroupMember,
  conversations,
  InsertConversation,
  conversationParticipants,
  InsertConversationParticipant,
  messages,
  InsertMessage,
  lumiConversations,
  InsertLumiConversation,
  lumiMessages,
  InsertLumiMessage,
  shakeIntents,
  InsertShakeIntent,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ═══════════════════════════════════════════════════════════════
// USER HELPERS
// ═══════════════════════════════════════════════════════════════

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ═══════════════════════════════════════════════════════════════
// USER PROFILE HELPERS
// ═══════════════════════════════════════════════════════════════

export async function getOrCreateProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const existing = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  if (existing.length > 0) return existing[0];
  await db.insert(userProfiles).values({ userId });
  const created = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  return created[0];
}

export async function updateProfile(userId: number, data: Partial<InsertUserProfile>) {
  const db = await getDb();
  if (!db) return;
  await db.update(userProfiles).set(data).where(eq(userProfiles.userId, userId));
}

// ═══════════════════════════════════════════════════════════════
// ACTIVITY HELPERS
// ═══════════════════════════════════════════════════════════════

export async function createActivity(data: InsertActivity) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(activities).values(data);
  return result[0].insertId;
}

export async function getActivities(limit = 20, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(activities)
    .where(eq(activities.status, "planned"))
    .orderBy(desc(activities.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getActivityById(activityId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(activities).where(eq(activities.id, activityId)).limit(1);
  return result[0];
}

export async function getUserActivities(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(activities).where(eq(activities.creatorId, userId)).orderBy(desc(activities.createdAt));
}

export async function joinActivity(data: InsertActivityParticipant) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(activityParticipants).values(data);
}

export async function getActivityParticipants(activityId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      participant: activityParticipants,
      user: { id: users.id, name: users.name, openId: users.openId },
    })
    .from(activityParticipants)
    .innerJoin(users, eq(activityParticipants.userId, users.id))
    .where(eq(activityParticipants.activityId, activityId));
}

export async function getActivityParticipantCount(activityId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(activityParticipants)
    .where(eq(activityParticipants.activityId, activityId));
  return result[0]?.count ?? 0;
}

export async function updateActivity(
  activityId: number,
  data: Partial<Pick<InsertActivity, "title" | "description" | "emoji" | "imageUrl" | "time" | "scheduledAt" | "location" | "tags" | "vibe" | "status" | "maxParticipants">>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(activities).set(data).where(eq(activities.id, activityId));
}

export async function deleteActivity(activityId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Remove participants first, then the activity
  await db.delete(activityParticipants).where(eq(activityParticipants.activityId, activityId));
  await db.delete(activities).where(eq(activities.id, activityId));
}

export async function leaveActivity(activityId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .delete(activityParticipants)
    .where(and(eq(activityParticipants.activityId, activityId), eq(activityParticipants.userId, userId)));
}

// ═══════════════════════════════════════════════════════════════
// FRIENDSHIP HELPERS
// ═══════════════════════════════════════════════════════════════

export async function sendFriendRequest(userId: number, friendId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(friendships).values({ userId, friendId, status: "pending" });
}

export async function acceptFriendRequest(userId: number, friendId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(friendships)
    .set({ status: "accepted" })
    .where(and(eq(friendships.userId, friendId), eq(friendships.friendId, userId)));
}

export async function getFriends(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const sent = await db
    .select({ friendId: friendships.friendId })
    .from(friendships)
    .where(and(eq(friendships.userId, userId), eq(friendships.status, "accepted")));
  const received = await db
    .select({ friendId: friendships.userId })
    .from(friendships)
    .where(and(eq(friendships.friendId, userId), eq(friendships.status, "accepted")));

  const friendIds = [...sent.map((r) => r.friendId), ...received.map((r) => r.friendId)];
  if (friendIds.length === 0) return [];

  return db.select().from(users).where(inArray(users.id, friendIds));
}

export async function getPendingFriendRequests(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      friendship: friendships,
      user: { id: users.id, name: users.name },
    })
    .from(friendships)
    .innerJoin(users, eq(friendships.userId, users.id))
    .where(and(eq(friendships.friendId, userId), eq(friendships.status, "pending")));
}

export async function removeFriend(userId: number, friendId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Remove both directions
  await db
    .delete(friendships)
    .where(
      or(
        and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)),
        and(eq(friendships.userId, friendId), eq(friendships.friendId, userId))
      )
    );
}

// ═══════════════════════════════════════════════════════════════
// GROUP HELPERS
// ═══════════════════════════════════════════════════════════════

export async function createGroup(data: InsertGroup) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(groups).values(data);
  const groupId = result[0].insertId;
  // Add creator as owner
  await db.insert(groupMembers).values({ groupId, userId: data.creatorId, role: "owner" });
  return groupId;
}

export async function getUserGroups(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const memberships = await db
    .select({ groupId: groupMembers.groupId })
    .from(groupMembers)
    .where(eq(groupMembers.userId, userId));
  if (memberships.length === 0) return [];
  return db
    .select()
    .from(groups)
    .where(inArray(groups.id, memberships.map((m) => m.groupId)));
}

export async function addGroupMember(groupId: number, userId: number, role: "member" | "admin" | "owner" = "member") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(groupMembers).values({ groupId, userId, role });
}

export async function getGroupMembers(groupId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      member: groupMembers,
      user: { id: users.id, name: users.name },
    })
    .from(groupMembers)
    .innerJoin(users, eq(groupMembers.userId, users.id))
    .where(eq(groupMembers.groupId, groupId));
}

// ═══════════════════════════════════════════════════════════════
// CONVERSATION HELPERS
// ═══════════════════════════════════════════════════════════════

export async function createConversation(data: InsertConversation, participantIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(conversations).values(data);
  const conversationId = result[0].insertId;
  if (participantIds.length > 0) {
    await db.insert(conversationParticipants).values(
      participantIds.map((userId) => ({ conversationId, userId }))
    );
  }
  return conversationId;
}

export async function getUserConversations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const participations = await db
    .select({ conversationId: conversationParticipants.conversationId })
    .from(conversationParticipants)
    .where(eq(conversationParticipants.userId, userId));
  if (participations.length === 0) return [];
  return db
    .select()
    .from(conversations)
    .where(inArray(conversations.id, participations.map((p) => p.conversationId)))
    .orderBy(desc(conversations.lastMessageAt));
}

export async function getConversationById(conversationId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(conversations).where(eq(conversations.id, conversationId)).limit(1);
  return result[0];
}

export async function getConversationParticipants(conversationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      participant: conversationParticipants,
      user: { id: users.id, name: users.name },
    })
    .from(conversationParticipants)
    .innerJoin(users, eq(conversationParticipants.userId, users.id))
    .where(eq(conversationParticipants.conversationId, conversationId));
}

// ═══════════════════════════════════════════════════════════════
// MESSAGE HELPERS
// ═══════════════════════════════════════════════════════════════

export async function sendMessage(data: InsertMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(messages).values(data);
  // Update conversation lastMessageAt
  await db
    .update(conversations)
    .set({ lastMessageAt: data.createdAt })
    .where(eq(conversations.id, data.conversationId));
  return result[0].insertId;
}

export async function getMessages(conversationId: number, limit = 50, beforeId?: number) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(messages.conversationId, conversationId)];
  if (beforeId) {
    conditions.push(sql`${messages.id} < ${beforeId}`);
  }
  return db
    .select({
      message: messages,
      sender: { id: users.id, name: users.name },
    })
    .from(messages)
    .innerJoin(users, eq(messages.senderId, users.id))
    .where(and(...conditions))
    .orderBy(desc(messages.createdAt))
    .limit(limit);
}

export async function addReaction(messageId: number, emoji: string, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const msg = await db.select().from(messages).where(eq(messages.id, messageId)).limit(1);
  if (!msg[0]) throw new Error("Message not found");
  const currentReactions = (msg[0].reactions ?? []) as { emoji: string; userIds: number[] }[];
  const existing = currentReactions.find((r) => r.emoji === emoji);
  if (existing) {
    if (!existing.userIds.includes(userId)) {
      existing.userIds.push(userId);
    }
  } else {
    currentReactions.push({ emoji, userIds: [userId] });
  }
  await db.update(messages).set({ reactions: currentReactions }).where(eq(messages.id, messageId));
}

// ═══════════════════════════════════════════════════════════════
// LUMI CONVERSATION HELPERS
// ═══════════════════════════════════════════════════════════════

export async function createLumiConversation(data: InsertLumiConversation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(lumiConversations).values(data);
  return result[0].insertId;
}

export async function getLumiConversation(userId: number, type: string, contextConversationId?: number) {
  const db = await getDb();
  if (!db) return undefined;
  const conditions = [
    eq(lumiConversations.userId, userId),
    eq(lumiConversations.type, type as any),
    eq(lumiConversations.isActive, true),
  ];
  if (contextConversationId) {
    conditions.push(eq(lumiConversations.contextConversationId, contextConversationId));
  }
  const result = await db
    .select()
    .from(lumiConversations)
    .where(and(...conditions))
    .orderBy(desc(lumiConversations.createdAt))
    .limit(1);
  return result[0];
}

export async function getLumiConversationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(lumiConversations).where(eq(lumiConversations.id, id)).limit(1);
  return result[0];
}

export async function addLumiMessage(data: InsertLumiMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(lumiMessages).values(data);
  return result[0].insertId;
}

export async function getLumiMessages(lumiConversationId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(lumiMessages)
    .where(eq(lumiMessages.lumiConversationId, lumiConversationId))
    .orderBy(desc(lumiMessages.createdAt))
    .limit(limit);
}

// ═══════════════════════════════════════════════════════════════
// SHAKE INTENT HELPERS
// ═══════════════════════════════════════════════════════════════

export async function createShakeIntent(data: InsertShakeIntent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(shakeIntents).values(data);
  return result[0].insertId;
}

export async function getShakeIntent(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(shakeIntents).where(eq(shakeIntents.id, id)).limit(1);
  return result[0];
}

export async function updateShakeIntent(id: number, data: Partial<InsertShakeIntent>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(shakeIntents).set(data).where(eq(shakeIntents.id, id));
}

export async function getUserShakeIntents(userId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(shakeIntents)
    .where(eq(shakeIntents.userId, userId))
    .orderBy(desc(shakeIntents.createdAt))
    .limit(limit);
}
