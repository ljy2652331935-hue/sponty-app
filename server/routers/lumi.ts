import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";
import {
  pixieLiveChat,
  pixieSuggest,
  pixieAutoContext,
  pixieChat,
  askLumi as askLumiApi,
  type ChatMessage,
  type BubbleItem,
  type LiveChatResponse,
  type SuggestResponse,
  type AutoContextResponse,
  type PixieChatResponse,
  type AskLumiResponse,
} from "../pixieClient";

export const lumiRouter = router({
  // ─────────────────────────────────────────────
  // PIXIE: Standalone Lumi companion chat
  // Uses pixie.liveChat — multi-turn conversation
  // ─────────────────────────────────────────────
  pixie: router({
    /** Get or create the active pixie conversation */
    getConversation: protectedProcedure.query(async ({ ctx }) => {
      let conv = await db.getLumiConversation(ctx.user.id, "pixie");
      if (!conv) {
        const id = await db.createLumiConversation({
          userId: ctx.user.id,
          type: "pixie",
          title: "My Pixie",
        });
        conv = await db.getLumiConversationById(id);
      }
      return conv;
    }),

    /** Get messages in the pixie conversation */
    messages: protectedProcedure
      .input(z.object({ conversationId: z.number(), limit: z.number().default(50) }))
      .query(async ({ input }) => {
        const messages = await db.getLumiMessages(input.conversationId, input.limit);
        return messages.reverse(); // oldest first for display
      }),

    /** Send a message to Lumi and get a response via Pixie API */
    send: protectedProcedure
      .input(z.object({ conversationId: z.number(), content: z.string().min(1) }))
      .mutation(async ({ ctx, input }) => {
        // Save user message
        await db.addLumiMessage({
          lumiConversationId: input.conversationId,
          role: "user",
          content: input.content,
          createdAt: Date.now(),
        });

        // Get recent history for context
        const history = await db.getLumiMessages(input.conversationId, 20);
        const messages = history.map((m) => ({
          role: (m.role === "user" ? "user" : "assistant") as "user" | "assistant",
          content: m.content,
        }));
        // Add current message
        messages.push({ role: "user", content: input.content });

        // Call Pixie API: pixie.liveChat
        let lumiReply: string;
        let bubbles: BubbleItem[] = [];
        let quickReplies: string[] = [];
        let suggestedAction: string = "";

        try {
          const response: LiveChatResponse = await pixieLiveChat({
            persona: "sassy_roast_bestie",
            messages,
          });

          // Extract text from bubbles for storage
          bubbles = response.bubbles || [];
          quickReplies = response.quickReplies || [];
          suggestedAction = response.suggestedAction || "";
          lumiReply = bubbles.map((b) => b.text).join("\n") || response.content || "嗯…让我想想。";
        } catch (err) {
          console.error("[Lumi Pixie] Pixie API call failed:", err);
          lumiReply = "哎呀，我的小脑袋卡了一下… 再说一遍好吗？ 🙏";
          bubbles = [{ type: "comfort", text: lumiReply, emotion: "soft", delayMs: 0 }];
        }

        // Save Lumi response
        const messageId = await db.addLumiMessage({
          lumiConversationId: input.conversationId,
          role: "lumi",
          content: lumiReply,
          metadata: { bubbles, quickReplies, suggestedAction },
          createdAt: Date.now(),
        });

        return { id: messageId, content: lumiReply, bubbles, quickReplies, suggestedAction };
      }),
  }),

  // ─────────────────────────────────────────────
  // WHISPER: Private AI coaching during live chat
  // Uses pixie.chat — single-turn whisper mode
  // ─────────────────────────────────────────────
  whisper: router({
    /** Get or create a whisper session for a conversation */
    getSession: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .query(async ({ ctx, input }) => {
        let conv = await db.getLumiConversation(ctx.user.id, "whisper", input.conversationId);
        if (!conv) {
          const id = await db.createLumiConversation({
            userId: ctx.user.id,
            type: "whisper",
            contextConversationId: input.conversationId,
            title: "Whisper",
          });
          conv = await db.getLumiConversationById(id);
        }
        return conv;
      }),

    /** Get whisper messages */
    messages: protectedProcedure
      .input(z.object({ sessionId: z.number(), limit: z.number().default(30) }))
      .query(async ({ input }) => {
        const messages = await db.getLumiMessages(input.sessionId, input.limit);
        return messages.reverse();
      }),

    /** Send a whisper question and get coaching via Pixie API */
    send: protectedProcedure
      .input(
        z.object({
          sessionId: z.number(),
          content: z.string().min(1),
          chatContext: z.array(z.object({ sender: z.string(), text: z.string() })).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Save user message
        await db.addLumiMessage({
          lumiConversationId: input.sessionId,
          role: "user",
          content: input.content,
          createdAt: Date.now(),
        });

        // Build chat context for Pixie API
        const chatContext: ChatMessage[] = (input.chatContext || []).map((m) => ({
          senderName: m.sender,
          senderType: "human" as const,
          content: m.text,
        }));

        // Call Pixie API: pixie.chat (whisper mode)
        let result: PixieChatResponse;
        try {
          result = await pixieChat({
            roomId: `whisper-${input.sessionId}`,
            userId: String(ctx.user.id),
            persona: "sassy_roast_bestie",
            privateQuestion: input.content,
            chatContext,
          });
        } catch (err) {
          console.error("[Lumi Whisper] Pixie API call failed:", err);
          result = {
            responseStyle: "single",
            visibility: "private",
            bubbles: [{ type: "comfort", text: "我正在思考中… 你可以先继续聊，我马上回来！", emotion: "soft", delayMs: 0 }],
            suggestedPublicMessage: null,
            quickReplies: [],
            riskLevel: "low",
            confidence: 0,
          };
        }

        // Extract text from bubbles for storage
        const lumiContent = result.bubbles.map((b) => b.text).join("\n");
        const messageId = await db.addLumiMessage({
          lumiConversationId: input.sessionId,
          role: "lumi",
          content: lumiContent,
          metadata: {
            bubbles: result.bubbles,
            suggestedPublicMessage: result.suggestedPublicMessage,
            quickReplies: result.quickReplies,
            riskLevel: result.riskLevel,
            confidence: result.confidence,
            responseStyle: result.responseStyle,
            visibility: result.visibility,
          },
          createdAt: Date.now(),
        });

        return {
          id: messageId,
          messages: result.bubbles.map((b) => b.text),
          bubbles: result.bubbles,
          vibes: [],
          watchOuts: [],
          suggestion: result.suggestedPublicMessage || "",
          quickReplies: result.quickReplies,
          metrics: { risk: result.riskLevel, confidence: Math.round(result.confidence * 100), voiceMatch: 0 },
        };
      }),
  }),

  // ─────────────────────────────────────────────
  // ASK LUMI: Quick suggestion in chat room
  // Uses pixie.suggest — intelligent suggestion
  // ─────────────────────────────────────────────
  askLumi: protectedProcedure
    .input(
      z.object({
        conversationId: z.number(),
        chatContext: z.array(z.object({ sender: z.string(), text: z.string() })),
        userIntent: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Build chat context for Pixie API
      const chatContext: ChatMessage[] = input.chatContext.map((m) => ({
        senderName: m.sender,
        senderType: "human" as const,
        content: m.text,
      }));

      // Call Pixie API: pixie.suggest
      let result: SuggestResponse;
      try {
        result = await pixieSuggest({
          roomId: `conv-${input.conversationId}`,
          userId: String(ctx.user.id),
          persona: "sassy_roast_bestie",
          rawMessage: input.userIntent || "Help me reply to this conversation",
          chatContext,
        });
      } catch (err) {
        console.error("[Lumi AskLumi] Pixie API call failed:", err);
        return {
          suggestion: "我现在想不出来… 你可以试试自然地回复！",
          coaching: ["保持自然就好"],
          tone: "supportive",
          privateBubbles: [],
          suggestedPublicMessage: "",
          detectedMode: "unknown",
        };
      }

      return {
        suggestion: result.suggestedPublicMessage || "",
        coaching: result.privateBubbles.map((b) => b.text),
        tone: result.detectedMode || "casual",
        privateBubbles: result.privateBubbles,
        suggestedPublicMessage: result.suggestedPublicMessage,
        detectedMode: result.detectedMode,
        detectedIntent: result.detectedIntent,
        emotionDetected: result.emotionDetected,
        riskLevel: result.riskLevel,
        confidence: result.confidence,
      };
    }),

  // ─────────────────────────────────────────────
  // AUTO CONTEXT: Pixie auto-intervenes in chat
  // Uses pixie.autoContext — automatic analysis
  // ─────────────────────────────────────────────
  autoContext: protectedProcedure
    .input(
      z.object({
        conversationId: z.number(),
        chatContext: z.array(z.object({ sender: z.string(), text: z.string() })),
        activityIntent: z.object({ activity: z.string(), area: z.string(), time: z.string() }).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const chatContext: ChatMessage[] = input.chatContext.map((m) => ({
        senderName: m.sender,
        senderType: "human" as const,
        content: m.text,
      }));

      // Get user profile for ownerMemory
      const profile = await db.getOrCreateProfile(ctx.user.id);

      let result: AutoContextResponse;
      try {
        result = await pixieAutoContext({
          roomId: `conv-${input.conversationId}`,
          userId: String(ctx.user.id),
          persona: "sassy_roast_bestie",
          chatContext,
          activityIntent: input.activityIntent,
          ownerMemory: profile
            ? {
                publicAchievements: [],
                interests: profile.interests ? String(profile.interests).split(",") : [],
              }
            : undefined,
        });
      } catch (err) {
        console.error("[Lumi AutoContext] Pixie API call failed:", err);
        result = {
          shouldSpeak: false,
          visibility: "none",
          interventionType: "stay_silent",
          reason: "API unavailable",
          message: null,
          suggestedNextAction: "none",
          planUpdate: { activity: null, time: null, place: null, notes: null },
          cooldownTurns: 5,
          riskLevel: "low",
          confidence: 0,
        };
      }

      return result;
    }),

  // ─────────────────────────────────────────────
  // ASK LUMI DEEP: Three-layer safety architecture
  // Uses askLumi.ask — emotional support with safety
  // ─────────────────────────────────────────────
  askLumiDeep: protectedProcedure
    .input(
      z.object({
        message: z.string().min(1),
        chatContext: z.array(z.object({ role: z.string(), content: z.string() })).optional(),
        userStyle: z
          .object({
            tone: z.enum(["safe", "warm", "playful", "direct"]).optional(),
            language: z.enum(["zh", "en", "mixed"]).optional(),
            avoid: z.array(z.string()).optional(),
          })
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      let result: AskLumiResponse;
      try {
        result = await askLumiApi({
          userMessage: input.message,
          chatContext: input.chatContext?.map((m) => ({
            role: m.role as "user" | "other" | "assistant",
            content: m.content,
          })),
          userStyle: input.userStyle,
        });
      } catch (err) {
        console.error("[Lumi AskLumiDeep] Pixie API call failed:", err);
        result = {
          analysis: {
            scene: "unknown",
            emotions: [],
            intensity: 0,
            risk_level: "low",
            user_need: "emotional_support",
            thinking_trap: [],
            should_generate_reply: false,
            mode: "social_soothing",
          },
          response: {
            mode: "social_soothing",
            your_vibe_right_now: "我暂时无法连接，但你的感受是真实的。",
            tiny_next_move: "深呼吸，给自己一点时间。",
          },
          safetyFlagged: false,
        };
      }

      return result;
    }),

  // ─────────────────────────────────────────────
  // MATCH ANALYSIS: Parse user intent for matching
  // Still uses local logic (no Pixie API needed)
  // Falls back to simple parsing when LLM unavailable
  // ─────────────────────────────────────────────
  analyzeIntent: protectedProcedure
    .input(
      z.object({
        inputText: z.string().optional(),
        selectedTime: z.string().optional(),
        selectedActivities: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Save the shake intent
      const intentId = await db.createShakeIntent({
        userId: ctx.user.id,
        inputText: input.inputText,
        selectedTime: input.selectedTime,
        selectedActivities: input.selectedActivities,
      });

      // Simple local parsing (no LLM needed for structured input)
      const parsed = {
        parsedTime: input.selectedTime ?? "Now",
        parsedActivity: input.selectedActivities?.join(", ") ?? input.inputText ?? "Anything",
        parsedVibe: "Open to anything",
        lumiMessage: "收到了！让我帮你找找看~ ✨",
      };

      // If there's free-form text, try to extract more info
      if (input.inputText) {
        const text = input.inputText.toLowerCase();
        // Simple keyword matching for vibe
        if (text.includes("累") || text.includes("tired") || text.includes("quiet")) {
          parsed.parsedVibe = "Quiet, low-pressure";
        } else if (text.includes("嗨") || text.includes("party") || text.includes("energetic") || text.includes("high")) {
          parsed.parsedVibe = "Energetic, social";
        } else if (text.includes("聊") || text.includes("chat") || text.includes("talk")) {
          parsed.parsedVibe = "Chatty, casual";
        }

        // Extract activity from text if not selected
        if (!input.selectedActivities?.length) {
          if (text.includes("咖啡") || text.includes("coffee")) parsed.parsedActivity = "Coffee / Chat";
          else if (text.includes("散步") || text.includes("walk")) parsed.parsedActivity = "Walk";
          else if (text.includes("电影") || text.includes("movie")) parsed.parsedActivity = "Movie";
          else if (text.includes("吃") || text.includes("eat") || text.includes("food")) parsed.parsedActivity = "Food / Dinner";
          else if (text.includes("运动") || text.includes("sport") || text.includes("gym")) parsed.parsedActivity = "Sports / Exercise";
        }

        parsed.lumiMessage = `明白了！你想${parsed.parsedActivity}，${parsed.parsedVibe}的感觉对吧？让我看看有没有合适的~ ✨`;
      }

      // Update the shake intent with parsed results
      await db.updateShakeIntent(intentId, {
        parsedTime: parsed.parsedTime,
        parsedActivity: parsed.parsedActivity,
        parsedVibe: parsed.parsedVibe,
        status: "analyzed",
      });

      return {
        intentId,
        ...parsed,
      };
    }),
});
