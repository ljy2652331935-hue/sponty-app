import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";

export const profileRouter = router({
  /** Get current user's profile */
  me: protectedProcedure.query(async ({ ctx }) => {
    const profile = await db.getOrCreateProfile(ctx.user.id);
    return { user: ctx.user, profile };
  }),

  /** Update current user's profile */
  update: protectedProcedure
    .input(
      z.object({
        avatarUrl: z.string().optional(),
        bio: z.string().max(500).optional(),
        pronouns: z.string().max(32).optional(),
        location: z.string().max(128).optional(),
        mbti: z.string().max(8).optional(),
        interests: z.array(z.string()).optional(),
        lifestyleTags: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await db.updateProfile(ctx.user.id, input);
      return { success: true };
    }),

  /** Get another user's profile by ID */
  getById: protectedProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      const user = await db.getUserById(input.userId);
      if (!user) return null;
      const profile = await db.getOrCreateProfile(input.userId);
      return { user: { id: user.id, name: user.name }, profile };
    }),
});
