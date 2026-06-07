import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";

/** Verify that the current user is a participant in the conversation */
async function assertMembership(userId: number, conversationId: number) {
  const participants = await db.getConversationParticipants(conversationId);
  const isMember = participants.some((p) => p.user.id === userId);
  if (!isMember) {
    throw new TRPCError({ code: "FORBIDDEN", message: "You are not a member of this conversation" });
  }
}

export const chatRouter = router({
  /** List user's conversations (inbox) */
  conversations: protectedProcedure.query(async ({ ctx }) => {
    return db.getUserConversations(ctx.user.id);
  }),

  /** Get a conversation by ID with participants */
  getConversation: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const conversation = await db.getConversationById(input.id);
      if (!conversation) return null;
      await assertMembership(ctx.user.id, input.id);
      const participants = await db.getConversationParticipants(input.id);
      return { ...conversation, participants };
    }),

  /** Create a new conversation (DM or group) */
  createConversation: protectedProcedure
    .input(
      z.object({
        type: z.enum(["dm", "group", "activity"]),
        title: z.string().optional(),
        groupId: z.number().optional(),
        activityId: z.number().optional(),
        participantIds: z.array(z.number()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { participantIds, ...conversationData } = input;
      // Always include the creator
      const allParticipants = Array.from(new Set([ctx.user.id, ...participantIds]));
      const conversationId = await db.createConversation(conversationData, allParticipants);
      return { id: conversationId };
    }),

  /** Get messages in a conversation */
  messages: protectedProcedure
    .input(
      z.object({
        conversationId: z.number(),
        limit: z.number().min(1).max(100).default(50),
        beforeId: z.number().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      await assertMembership(ctx.user.id, input.conversationId);
      const messages = await db.getMessages(input.conversationId, input.limit, input.beforeId);
      return messages;
    }),

  /** Send a message */
  sendMessage: protectedProcedure
    .input(
      z.object({
        conversationId: z.number(),
        content: z.string().min(1),
        messageType: z.enum(["text", "image", "audio", "system", "lumi_bubble"]).default("text"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await assertMembership(ctx.user.id, input.conversationId);
      const messageId = await db.sendMessage({
        conversationId: input.conversationId,
        senderId: ctx.user.id,
        content: input.content,
        messageType: input.messageType,
        createdAt: Date.now(),
      });
      return { id: messageId };
    }),

  /** Add a reaction to a message */
  addReaction: protectedProcedure
    .input(z.object({ messageId: z.number(), conversationId: z.number(), emoji: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await assertMembership(ctx.user.id, input.conversationId);
      await db.addReaction(input.messageId, input.emoji, ctx.user.id);
      return { success: true };
    }),
});
