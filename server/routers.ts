import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { activityRouter } from "./routers/activity";
import { chatRouter } from "./routers/chat";
import { friendsRouter } from "./routers/friends";
import { groupsRouter } from "./routers/groups";
import { lumiRouter } from "./routers/lumi";
import { profileRouter } from "./routers/profile";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Feature routers
  profile: profileRouter,
  activity: activityRouter,
  chat: chatRouter,
  friends: friendsRouter,
  groups: groupsRouter,
  lumi: lumiRouter,
});

export type AppRouter = typeof appRouter;
