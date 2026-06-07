import { relations } from "drizzle-orm";
import {
  users,
  userProfiles,
  activities,
  activityParticipants,
  friendships,
  groups,
  groupMembers,
  conversations,
  conversationParticipants,
  messages,
  lumiConversations,
  lumiMessages,
  shakeIntents,
} from "./schema";

// ── User relations ──
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(userProfiles, { fields: [users.id], references: [userProfiles.userId] }),
  createdActivities: many(activities),
  activityParticipations: many(activityParticipants),
  sentFriendships: many(friendships),
  groupMemberships: many(groupMembers),
  conversationParticipations: many(conversationParticipants),
  messages: many(messages),
  lumiConversations: many(lumiConversations),
  shakeIntents: many(shakeIntents),
}));

// ── UserProfile relations ──
export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, { fields: [userProfiles.userId], references: [users.id] }),
}));

// ── Activity relations ──
export const activitiesRelations = relations(activities, ({ one, many }) => ({
  creator: one(users, { fields: [activities.creatorId], references: [users.id] }),
  participants: many(activityParticipants),
}));

// ── ActivityParticipant relations ──
export const activityParticipantsRelations = relations(activityParticipants, ({ one }) => ({
  activity: one(activities, { fields: [activityParticipants.activityId], references: [activities.id] }),
  user: one(users, { fields: [activityParticipants.userId], references: [users.id] }),
}));

// ── Friendship relations ──
export const friendshipsRelations = relations(friendships, ({ one }) => ({
  user: one(users, { fields: [friendships.userId], references: [users.id] }),
  friend: one(users, { fields: [friendships.friendId], references: [users.id] }),
}));

// ── Group relations ──
export const groupsRelations = relations(groups, ({ one, many }) => ({
  creator: one(users, { fields: [groups.creatorId], references: [users.id] }),
  members: many(groupMembers),
}));

// ── GroupMember relations ──
export const groupMembersRelations = relations(groupMembers, ({ one }) => ({
  group: one(groups, { fields: [groupMembers.groupId], references: [groups.id] }),
  user: one(users, { fields: [groupMembers.userId], references: [users.id] }),
}));

// ── Conversation relations ──
export const conversationsRelations = relations(conversations, ({ many }) => ({
  participants: many(conversationParticipants),
  messages: many(messages),
  lumiConversations: many(lumiConversations),
}));

// ── ConversationParticipant relations ──
export const conversationParticipantsRelations = relations(conversationParticipants, ({ one }) => ({
  conversation: one(conversations, { fields: [conversationParticipants.conversationId], references: [conversations.id] }),
  user: one(users, { fields: [conversationParticipants.userId], references: [users.id] }),
}));

// ── Message relations ──
export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, { fields: [messages.conversationId], references: [conversations.id] }),
  sender: one(users, { fields: [messages.senderId], references: [users.id] }),
}));

// ── LumiConversation relations ──
export const lumiConversationsRelations = relations(lumiConversations, ({ one, many }) => ({
  user: one(users, { fields: [lumiConversations.userId], references: [users.id] }),
  contextConversation: one(conversations, { fields: [lumiConversations.contextConversationId], references: [conversations.id] }),
  messages: many(lumiMessages),
}));

// ── LumiMessage relations ──
export const lumiMessagesRelations = relations(lumiMessages, ({ one }) => ({
  lumiConversation: one(lumiConversations, { fields: [lumiMessages.lumiConversationId], references: [lumiConversations.id] }),
}));

// ── ShakeIntent relations ──
export const shakeIntentsRelations = relations(shakeIntents, ({ one }) => ({
  user: one(users, { fields: [shakeIntents.userId], references: [users.id] }),
}));
