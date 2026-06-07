import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";

export const friendsRouter = router({
  /** List current user's friends */
  list: protectedProcedure.query(async ({ ctx }) => {
    return db.getFriends(ctx.user.id);
  }),

  /** Send a friend request */
  sendRequest: protectedProcedure
    .input(z.object({ friendId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (input.friendId === ctx.user.id) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot add yourself as a friend" });
      }
      await db.sendFriendRequest(ctx.user.id, input.friendId);
      return { success: true };
    }),

  /** Accept a friend request */
  acceptRequest: protectedProcedure
    .input(z.object({ friendId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.acceptFriendRequest(ctx.user.id, input.friendId);
      return { success: true };
    }),

  /** Remove a friend (unfriend) */
  remove: protectedProcedure
    .input(z.object({ friendId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.removeFriend(ctx.user.id, input.friendId);
      return { success: true };
    }),

  /** Get pending friend requests */
  pendingRequests: protectedProcedure.query(async ({ ctx }) => {
    return db.getPendingFriendRequests(ctx.user.id);
  }),
});
