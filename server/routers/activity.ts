import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";

export const activityRouter = router({
  /** List available activities */
  list: protectedProcedure
    .input(z.object({ limit: z.number().min(1).max(50).default(20), offset: z.number().min(0).default(0) }).optional())
    .query(async ({ input }) => {
      const { limit = 20, offset = 0 } = input ?? {};
      const activities = await db.getActivities(limit, offset);
      // Attach participant counts
      const withCounts = await Promise.all(
        activities.map(async (activity) => {
          const count = await db.getActivityParticipantCount(activity.id);
          return { ...activity, participantCount: count };
        })
      );
      return withCounts;
    }),

  /** Get a single activity by ID */
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const activity = await db.getActivityById(input.id);
      if (!activity) return null;
      const participants = await db.getActivityParticipants(input.id);
      return { ...activity, participants };
    }),

  /** Create a new activity */
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(256),
        description: z.string().optional(),
        emoji: z.string().optional(),
        imageUrl: z.string().optional(),
        time: z.string().min(1),
        scheduledAt: z.number().optional(),
        location: z.string().optional(),
        tags: z.array(z.string()).optional(),
        vibe: z.string().optional(),
        maxParticipants: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const activityId = await db.createActivity({
        ...input,
        creatorId: ctx.user.id,
      });
      return { id: activityId };
    }),

  /** Join an activity */
  join: protectedProcedure
    .input(z.object({ activityId: z.number(), status: z.enum(["interested", "joined"]).default("interested") }))
    .mutation(async ({ ctx, input }) => {
      await db.joinActivity({
        activityId: input.activityId,
        userId: ctx.user.id,
        status: input.status,
      });
      return { success: true };
    }),

  /** Get activities created by current user */
  mine: protectedProcedure.query(async ({ ctx }) => {
    return db.getUserActivities(ctx.user.id);
  }),

  /** Update an activity (creator only) */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).max(256).optional(),
        description: z.string().optional(),
        emoji: z.string().optional(),
        imageUrl: z.string().optional(),
        time: z.string().optional(),
        scheduledAt: z.number().optional(),
        location: z.string().optional(),
        tags: z.array(z.string()).optional(),
        vibe: z.string().optional(),
        status: z.enum(["planned", "active", "completed", "cancelled"]).optional(),
        maxParticipants: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const activity = await db.getActivityById(input.id);
      if (!activity) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Activity not found" });
      }
      if (activity.creatorId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the creator can update this activity" });
      }
      const { id, ...updateData } = input;
      await db.updateActivity(id, updateData);
      return { success: true };
    }),

  /** Delete an activity (creator only) */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const activity = await db.getActivityById(input.id);
      if (!activity) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Activity not found" });
      }
      if (activity.creatorId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only the creator can delete this activity" });
      }
      await db.deleteActivity(input.id);
      return { success: true };
    }),

  /** Leave an activity */
  leave: protectedProcedure
    .input(z.object({ activityId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.leaveActivity(input.activityId, ctx.user.id);
      return { success: true };
    }),

  /** Match activities based on analyzed intent */
  match: protectedProcedure
    .input(
      z.object({
        intentId: z.number(),
      })
    )
    .query(async ({ ctx, input }) => {
      // Load the saved intent and verify ownership
      const intent = await db.getShakeIntent(input.intentId);
      if (!intent) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Intent not found" });
      }
      if (intent.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your intent" });
      }

      // Use stored parsed data from the intent
      const parsedTime = intent.parsedTime ?? undefined;
      const parsedActivity = intent.parsedActivity ?? undefined;
      const parsedVibe = intent.parsedVibe ?? undefined;

      // Get all available activities and filter by intent criteria
      const allActivities = await db.getActivities(50, 0);

      // Simple matching logic: filter by time and activity keywords
      const matched = allActivities.filter((activity) => {
        let score = 0;

        // Time matching
        if (parsedTime && activity.time) {
          const timeLower = parsedTime.toLowerCase();
          const actTimeLower = activity.time.toLowerCase();
          if (actTimeLower.includes(timeLower) || timeLower.includes(actTimeLower)) {
            score += 2;
          }
        }

        // Activity/tag matching
        if (parsedActivity && activity.tags) {
          const activityKeywords = parsedActivity.toLowerCase().split(/[,\s]+/);
          const activityTags = (activity.tags as string[]).map((t) => t.toLowerCase());
          for (const keyword of activityKeywords) {
            if (activityTags.some((tag) => tag.includes(keyword) || keyword.includes(tag))) {
              score += 2;
            }
          }
        }

        // Vibe matching
        if (parsedVibe && activity.vibe) {
          const vibeLower = parsedVibe.toLowerCase();
          const actVibeLower = activity.vibe.toLowerCase();
          if (actVibeLower.includes(vibeLower) || vibeLower.includes(actVibeLower)) {
            score += 1;
          }
        }

        return score > 0;
      });

      // Attach participant counts
      const withCounts = await Promise.all(
        matched.map(async (activity) => {
          const count = await db.getActivityParticipantCount(activity.id);
          return { ...activity, participantCount: count };
        })
      );

      return {
        intentId: input.intentId,
        matchedActivities: withCounts,
        totalMatches: withCounts.length,
      };
    }),
});
