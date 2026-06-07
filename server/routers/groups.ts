import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";

export const groupsRouter = router({
  /** List groups the current user belongs to */
  list: protectedProcedure.query(async ({ ctx }) => {
    return db.getUserGroups(ctx.user.id);
  }),

  /** Create a new group */
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(128),
        description: z.string().optional(),
        avatarUrl: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const groupId = await db.createGroup({
        ...input,
        creatorId: ctx.user.id,
      });
      return { id: groupId };
    }),

  /** Add a member to a group */
  addMember: protectedProcedure
    .input(z.object({ groupId: z.number(), userId: z.number() }))
    .mutation(async ({ input }) => {
      await db.addGroupMember(input.groupId, input.userId);
      return { success: true };
    }),

  /** Get group members */
  members: protectedProcedure
    .input(z.object({ groupId: z.number() }))
    .query(async ({ input }) => {
      return db.getGroupMembers(input.groupId);
    }),
});
