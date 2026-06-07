# 替换为外部 AI API 的详细步骤

本文档说明如何将 Sponty App 中 5 个 Lumi AI 接口从内置的 Manus LLM 替换为你自己的外部 AI API（如 OpenAI、Claude、Gemini、DeepSeek 等）。

---

## 当前架构概览

```
前端页面 → tRPC mutation → server/routers/lumi.ts → invokeLLM() → Manus Forge API
```

所有 5 个 AI 接口都在 `server/routers/lumi.ts` 中，统一调用 `server/_core/llm.ts` 中的 `invokeLLM()` 函数。该函数兼容 **OpenAI Chat Completions API** 格式。

---

## 方案一：最简替换（改环境变量）

如果你的外部 API 兼容 OpenAI 格式（如 OpenAI、Azure OpenAI、DeepSeek、Groq、Together AI 等），只需修改两个环境变量：

### 步骤

1. 在 Manus 管理面板的 **Settings → Secrets** 中添加/修改：

| 环境变量 | 说明 | 示例值 |
|---------|------|--------|
| `BUILT_IN_FORGE_API_URL` | 你的 API Base URL | `https://api.openai.com` |
| `BUILT_IN_FORGE_API_KEY` | 你的 API Key | `sk-xxxxxxxxxxxx` |

2. 如果需要指定模型，在 `server/routers/lumi.ts` 的每个 `invokeLLM()` 调用中添加 `model` 参数：

```ts
const response = await invokeLLM({
  model: "gpt-4o",  // 或 "deepseek-chat", "claude-sonnet-4-20250514" 等
  messages: llmMessages,
});
```

**就这样！** 因为 `invokeLLM()` 底层就是标准的 OpenAI Chat Completions 格式。

---

## 方案二：完全自定义（替换 invokeLLM）

如果你的 API 不兼容 OpenAI 格式，或者你想用自己的 SDK：

### 步骤 1：添加环境变量

在 `server/_core/env.ts` 中添加你的自定义环境变量：

```ts
export const ENV = {
  // ... 现有变量
  customAiApiUrl: process.env.CUSTOM_AI_API_URL ?? "",
  customAiApiKey: process.env.CUSTOM_AI_API_KEY ?? "",
  customAiModel: process.env.CUSTOM_AI_MODEL ?? "gpt-4o",
};
```

### 步骤 2：创建自定义 AI 调用函数

创建 `server/ai.ts`：

```ts
import { ENV } from "./_core/env";

export type AiMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type AiOptions = {
  messages: AiMessage[];
  jsonMode?: boolean;  // 是否要求返回 JSON
  model?: string;
};

export async function callAi(options: AiOptions): Promise<string> {
  const { messages, jsonMode, model } = options;

  // ═══ 在这里替换为你的 API 调用逻辑 ═══
  const response = await fetch(`${ENV.customAiApiUrl}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${ENV.customAiApiKey}`,
    },
    body: JSON.stringify({
      model: model ?? ENV.customAiModel,
      messages,
      ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`AI API error: ${response.status} - ${err}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}
```

### 步骤 3：修改 `server/routers/lumi.ts`

将所有 `invokeLLM()` 调用替换为 `callAi()`：

```ts
// 旧代码
import { invokeLLM } from "../_core/llm";

// 新代码
import { callAi } from "../ai";
```

---

## 5 个接口的具体修改位置

### 接口 1：`analyzeIntent`（Match 页面意图分析）

**文件：** `server/routers/lumi.ts` 第 279-346 行

**功能：** 解析用户输入（文字/语音转文字），提取时间、活动类型、心情

**输入：**
```ts
{
  inputText?: string,        // 用户输入的文字
  selectedTime?: string,     // 选择的时间（Now/Tonight/Tomorrow...）
  selectedActivities?: string[]  // 选择的活动类型
}
```

**期望 AI 返回（JSON）：**
```json
{
  "parsedTime": "Tonight",
  "parsedActivity": "Coffee / Chat",
  "parsedVibe": "Quiet, low-pressure",
  "lumiMessage": "Got it — you want something relaxed tonight."
}
```

**替换方式：**
```ts
// 第 309-313 行，替换为：
const response = await callAi({
  messages: llmMessages.map(m => ({ role: m.role, content: m.content as string })),
  jsonMode: true,
});
const rawContent = response;
```

---

### 接口 2：`askLumi`（聊天中的快速建议）

**文件：** `server/routers/lumi.ts` 第 235-274 行

**功能：** 分析当前聊天上下文，给用户一个回复建议

**输入：**
```ts
{
  conversationId: number,
  chatContext: [{ sender: "Pat", text: "Hey want to grab coffee?" }, ...],
  userIntent?: string  // 可选，用户想表达什么
}
```

**期望 AI 返回（JSON）：**
```json
{
  "suggestion": "Sounds great! How about that new place on 5th?",
  "coaching": ["Show enthusiasm", "Suggest a specific place to show initiative"],
  "tone": "warm"
}
```

**替换方式：**
```ts
// 第 254-258 行，替换为：
const response = await callAi({
  messages: llmMessages.map(m => ({ role: m.role, content: m.content as string })),
  jsonMode: true,
});
const rawContent = response;
```

---

### 接口 3：`whisper.send`（悄悄话 — 实时对话教练）

**文件：** `server/routers/lumi.ts` 第 163-229 行

**功能：** 在用户与他人聊天时，私密地分析对话并给出建议

**输入：**
```ts
{
  sessionId: number,
  content: string,  // 用户的问题，如 "他是不是在暗示什么？"
  chatContext?: [{ sender: "Pat", text: "..." }, ...]
}
```

**期望 AI 返回（JSON）：**
```json
{
  "messages": ["他在试探你的兴趣", "可以适当回应表示你也有兴趣"],
  "vibes": ["flirty", "interested"],
  "watchOuts": ["不要太急"],
  "interpretation": "对方在用轻松的方式表达好感",
  "suggestion": "可以说：'哈哈 sounds fun, 你平时都去哪？'",
  "metrics": { "risk": "low", "confidence": 78, "voiceMatch": 85 }
}
```

**替换方式：**
```ts
// 第 197-201 行，替换为：
const response = await callAi({
  messages: llmMessages.map(m => ({ role: m.role, content: m.content as string })),
  jsonMode: true,
});
const rawContent = response;
```

---

### 接口 4：`pixie.send`（独立对话框 — Lumi 伙伴聊天）

**文件：** `server/routers/lumi.ts` 第 89-130 行

**功能：** 用户和 Lumi 的独立对话，像和朋友聊天一样

**输入：**
```ts
{
  conversationId: number,
  content: string  // 用户说的话
}
```

**期望 AI 返回（纯文本）：**
```
"哈哈我懂你！社交焦虑很正常的，要不我们先从小事开始？比如明天试试跟同事说个早安？"
```

**替换方式：**
```ts
// 第 114 行，替换为：
const response = await callAi({
  messages: llmMessages.map(m => ({ role: m.role, content: m.content as string })),
  jsonMode: false,  // 纯文本回复
});
lumiReply = response;
```

---

### 接口 5：实时参与对话（Ask Lumi 的变体）

这个功能目前复用的是 **接口 2（askLumi）**。如果你想让 Lumi 在聊天中自动插入建议气泡（而不是用户手动点击），需要额外添加一个触发机制：

**方案 A：前端轮询** — 每收到 N 条新消息后自动调用 `lumi.askLumi`

**方案 B：后端触发** — 在 `chat.sendMessage` 中检测消息数量，自动调用 AI 并插入 `lumi_bubble` 类型消息

如需实现方案 B，在 `server/routers/chat.ts` 的 `sendMessage` mutation 末尾添加：

```ts
// 每 5 条消息自动触发 Lumi 建议
const messageCount = await db.getConversationMessageCount(input.conversationId);
if (messageCount % 5 === 0) {
  const recentMessages = await db.getConversationMessages(input.conversationId, 10);
  const context = recentMessages.map(m => ({
    sender: m.sender?.name ?? "Unknown",
    text: m.content,
  }));
  
  const lumiSuggestion = await callAi({
    messages: [
      { role: "system", content: LUMI_ASK_SYSTEM },
      { role: "user", content: `Chat context:\n${context.map(c => `${c.sender}: ${c.text}`).join("\n")}` },
    ],
    jsonMode: true,
  });
  
  // 插入 Lumi 气泡消息
  await db.sendMessage({
    conversationId: input.conversationId,
    senderId: 0,  // system/lumi
    content: lumiSuggestion,
    messageType: "lumi_bubble",
  });
}
```

---

## System Prompts 参考

所有 system prompts 定义在 `server/routers/lumi.ts` 文件顶部（第 9-59 行）：

| 变量名 | 用途 | 行号 |
|--------|------|------|
| `LUMI_PIXIE_SYSTEM` | 独立对话的人设 | 9-17 |
| `LUMI_WHISPER_SYSTEM` | 悄悄话教练的人设 + JSON 格式要求 | 19-35 |
| `LUMI_ASK_SYSTEM` | 快速建议的人设 + JSON 格式要求 | 37-46 |
| `LUMI_MATCH_SYSTEM` | 意图分析的人设 + JSON 格式要求 | 48-59 |

你可以根据需要修改这些 prompts 来调整 Lumi 的性格和回复风格。

---

## 快速检查清单

- [ ] 选择方案一或方案二
- [ ] 配置环境变量（API URL + API Key）
- [ ] 如果用方案二，创建 `server/ai.ts` 并替换 import
- [ ] 测试每个接口的 AI 回复是否正常
- [ ] 确认 JSON 格式的接口（analyzeIntent、askLumi、whisper）返回的是合法 JSON
- [ ] 确认 pixie 接口返回的是自然语言文本
- [ ] 如需接口 5 的自动触发，在 chat.sendMessage 中添加逻辑

---

## 常见问题

**Q: 如果我的 API 不支持 `response_format: { type: "json_object" }` 怎么办？**

A: 在 system prompt 末尾加上 "You MUST respond with valid JSON only, no other text."，然后在代码中用 `try/catch` 包裹 `JSON.parse()`，fallback 到默认值。

**Q: 如何测试单个接口？**

A: 登录后在浏览器控制台运行：
```js
// 测试 analyzeIntent
fetch('/api/trpc/lumi.analyzeIntent', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ json: { inputText: "想喝咖啡", selectedTime: "Now" }})
}).then(r => r.json()).then(console.log)
```

**Q: 如何降低 API 成本？**

A: 
- `analyzeIntent` 和 `askLumi` 可以用较便宜的模型（如 GPT-4o-mini）
- `pixie.send` 需要较好的对话能力，建议用 GPT-4o 或 Claude
- `whisper.send` 需要快速响应，可以用 GPT-4o-mini + 较短的上下文窗口
