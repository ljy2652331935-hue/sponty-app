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

      // Scoring logic — returns breakdown per activity (mirrors London Planner MatchBreakdown)
      const scoreActivity = (activity: typeof allActivities[0]) => {
        // Vibe match (0–25): compare parsedVibe with activity.vibe
        let vibeScore = 0;
        if (parsedVibe && activity.vibe) {
          const vibeLower = parsedVibe.toLowerCase();
          const actVibeLower = activity.vibe.toLowerCase();
          if (actVibeLower.includes(vibeLower) || vibeLower.includes(actVibeLower)) {
            vibeScore = 25;
          } else {
            // Partial match — share at least one word
            const vibeWords = vibeLower.split(/\s+/);
            const actVibeWords = actVibeLower.split(/\s+/);
            if (vibeWords.some((w) => actVibeWords.includes(w))) vibeScore = 12;
          }
        } else {
          vibeScore = 10; // neutral when no vibe specified
        }

        // Interest match (0–35): keyword overlap between parsedActivity and tags
        let interestScore = 0;
        if (parsedActivity && activity.tags) {
          const activityKeywords = parsedActivity.toLowerCase().split(/[,\s]+/).filter(Boolean);
          const activityTags = (activity.tags as string[]).map((t) => t.toLowerCase());
          let hits = 0;
          for (const keyword of activityKeywords) {
            if (activityTags.some((tag) => tag.includes(keyword) || keyword.includes(tag))) hits++;
          }
          interestScore = Math.min(35, hits * 12);
        } else {
          interestScore = 15; // neutral
        }

        // Time match (0–25): time string overlap
        let timeScore = 0;
        if (parsedTime && activity.time) {
          const timeLower = parsedTime.toLowerCase();
          const actTimeLower = activity.time.toLowerCase();
          if (actTimeLower.includes(timeLower) || timeLower.includes(actTimeLower)) {
            timeScore = 25;
          } else {
            timeScore = 8; // partial
          }
        } else {
          timeScore = 15; // neutral
        }

        // Popularity bonus (0–15): based on participant count (fetched later)
        const popularityScore = 0; // filled in after participant count fetch

        const rawTotal = vibeScore + interestScore + timeScore;
        return { vibeScore, interestScore, timeScore, popularityScore, rawTotal };
      };

      const scoredActivities = allActivities
        .map((activity) => ({ activity, scores: scoreActivity(activity) }))
        .filter(({ scores }) => scores.rawTotal > 10) // minimum threshold
        .sort((a, b) => b.scores.rawTotal - a.scores.rawTotal);

      // Attach participant counts + scores
      const withCounts = await Promise.all(
        scoredActivities.map(async ({ activity, scores }) => {
          const count = await db.getActivityParticipantCount(activity.id);
          // Popularity bonus: 0-15 based on participant count
          const popularityScore = Math.min(15, count * 3);
          const totalScore = Math.min(100, scores.rawTotal + popularityScore);
          return {
            ...activity,
            participantCount: count,
            matchScore: {
              vibe: scores.vibeScore,
              interest: scores.interestScore,
              time: scores.timeScore,
              popularity: popularityScore,
              total: totalScore,
            },
          };
        })
      );

      return {
        intentId: input.intentId,
        matchedActivities: withCounts,
        totalMatches: withCounts.length,
      };
    }),
});
