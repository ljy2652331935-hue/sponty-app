/**
 * Pixie API Client
 * HTTP wrapper for calling the external Pixie API (tRPC over HTTP)
 * Base URL configured via PIXIE_API_URL environment variable
 */

import { ENV } from "./_core/env";

// ===== Configuration =====

const PIXIE_BASE_URL = (ENV as any).PIXIE_API_URL || process.env.PIXIE_API_URL || "https://pixie-api.manus.space";
const TIMEOUT_MS = 30_000;
const MAX_RETRIES = 2;

// ===== Generic tRPC HTTP caller =====

async function callPixie<T>(procedure: string, input: Record<string, unknown>): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${PIXIE_BASE_URL}/api/trpc/${procedure}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ json: input }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errorBody = await res.json().catch(() => ({}));
      const msg = (errorBody as any)?.error?.message ?? res.statusText;
      throw new Error(`Pixie API Error [${res.status}]: ${msg}`);
    }

    const data = await res.json();
    return (data as any).result.data.json as T;
  } finally {
    clearTimeout(timeout);
  }
}

async function callPixieWithRetry<T>(procedure: string, input: Record<string, unknown>): Promise<T> {
  let lastError: Error | null = null;
  for (let i = 0; i <= MAX_RETRIES; i++) {
    try {
      return await callPixie<T>(procedure, input);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (i < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
      }
    }
  }
  throw lastError!;
}

// ===== Shared Types =====

export interface ChatMessage {
  senderName: string;
  senderType: "human" | "pixie" | "system";
  content: string;
}

export interface TargetUser {
  name: string;
  relationshipStage?: "new_match" | "casual_chat" | "friend" | "dating_interest" | "unknown";
}

export interface ActivityIntent {
  activity: string;
  area: string;
  time: string;
}

export interface UserVoiceProfile {
  tone?: string[];
  messageLength?: "short" | "medium" | "long";
  formality?: "casual" | "semi_casual" | "formal";
  humorStyle?: string;
  commonPhrases?: string[];
  avoidPhrases?: string[];
  flirtingStyle?: string;
  conflictStyle?: string;
  socialWeaknesses?: string[];
}

export type PersonaId = "sassy_roast_bestie" | "smooth_witty_fox";

export interface BubbleItem {
  type: "reaction" | "roast" | "advice" | "warning" | "question" | "suggested_message" | "comfort" | "action";
  text: string;
  emotion: "neutral" | "playful" | "worried" | "smug" | "serious" | "excited" | "soft";
  delayMs: number;
}

// ===== pixie.liveChat =====

export interface LiveChatInput {
  persona?: PersonaId;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
}

export interface LiveChatResponse {
  type: "structured" | "text";
  content: string;
  bubbles: BubbleItem[];
  suggestedAction: string;
  quickReplies: string[];
}

export async function pixieLiveChat(input: LiveChatInput): Promise<LiveChatResponse> {
  return callPixieWithRetry<LiveChatResponse>("pixie.liveChat", input as unknown as Record<string, unknown>);
}

// ===== pixie.suggest =====

export interface SuggestInput {
  roomId: string;
  userId: string;
  pixieId?: string;
  persona?: PersonaId;
  rawMessage: string;
  hintMode?: "icebreaker" | "rewrite" | "boundary" | "plan" | "whisper" | "offline_profile";
  targetUser?: TargetUser;
  activityIntent?: ActivityIntent;
  chatContext?: ChatMessage[];
  userVoiceProfile?: UserVoiceProfile;
}

export interface SuggestResponse {
  detectedMode: string;
  detectedIntent: string;
  emotionDetected: string[];
  riskFlags: string[];
  rewriteStrategy: string;
  privateBubbles: BubbleItem[];
  suggestedPublicMessage: string;
  userVoiceMatch: number;
  riskLevel: "low" | "medium" | "high";
  confidence: number;
}

export async function pixieSuggest(input: SuggestInput): Promise<SuggestResponse> {
  return callPixieWithRetry<SuggestResponse>("pixie.suggest", input as unknown as Record<string, unknown>);
}

// ===== pixie.autoContext =====

export interface AutoContextInput {
  roomId: string;
  userId: string;
  pixieId?: string;
  persona?: PersonaId;
  chatContext?: ChatMessage[];
  activityIntent?: ActivityIntent;
  ownerMemory?: {
    publicAchievements?: string[];
    interests?: string[];
  };
}

export interface AutoContextResponse {
  shouldSpeak: boolean;
  visibility: "public_pixie" | "private_whisper" | "none";
  interventionType: string;
  reason: string;
  message: string | null;
  suggestedNextAction: string;
  planUpdate: {
    activity: string | null;
    time: string | null;
    place: string | null;
    notes: string | null;
  };
  cooldownTurns: number;
  riskLevel: "low" | "medium" | "high";
  confidence: number;
}

export async function pixieAutoContext(input: AutoContextInput): Promise<AutoContextResponse> {
  return callPixieWithRetry<AutoContextResponse>("pixie.autoContext", input as unknown as Record<string, unknown>);
}

// ===== pixie.chat (Whisper mode) =====

export interface PixieChatInput {
  roomId: string;
  userId: string;
  pixieId?: string;
  persona?: PersonaId;
  privateQuestion: string;
  chatContext?: ChatMessage[];
}

export interface PixieChatResponse {
  responseStyle: "single" | "multi" | "clarify" | "interrupt";
  visibility: "private" | "public_suggestion" | "public_pixie";
  bubbles: BubbleItem[];
  suggestedPublicMessage: string | null;
  quickReplies: string[];
  riskLevel: "low" | "medium" | "high";
  confidence: number;
}

export async function pixieChat(input: PixieChatInput): Promise<PixieChatResponse> {
  return callPixieWithRetry<PixieChatResponse>("pixie.chat", input as unknown as Record<string, unknown>);
}

// ===== pixie.publicSpeak =====

export interface PublicSpeakInput {
  persona?: PersonaId;
  pixieName?: string;
  ownerName?: string;
  otherName?: string;
  chatContext?: ChatMessage[];
  triggerMessage: string;
  triggerBy: "owner" | "other";
}

export async function pixiePublicSpeak(input: PublicSpeakInput): Promise<AutoContextResponse> {
  return callPixieWithRetry<AutoContextResponse>("pixie.publicSpeak", input as unknown as Record<string, unknown>);
}

// ===== askLumi.ask =====

export interface AskLumiInput {
  userMessage: string;
  chatContext?: Array<{ role: "user" | "other" | "assistant"; content: string; timestamp?: string }>;
  userStyle?: {
    tone?: "safe" | "warm" | "playful" | "direct";
    language?: "zh" | "en" | "mixed";
    avoid?: string[];
  };
}

export interface AskLumiAnalysis {
  scene: string;
  emotions: string[];
  intensity: number;
  risk_level: "low" | "medium" | "high";
  user_need: string;
  thinking_trap: string[];
  should_generate_reply: boolean;
  mode: "social_soothing" | "grounding" | "reality_check" | "crisis_redirect";
}

export interface AskLumiResponse {
  analysis: AskLumiAnalysis;
  response: Record<string, unknown>;
  safetyFlagged: boolean;
}

export async function askLumi(input: AskLumiInput): Promise<AskLumiResponse> {
  return callPixieWithRetry<AskLumiResponse>("askLumi.ask", input as unknown as Record<string, unknown>);
}
