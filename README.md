# Sponty App

AI-powered social activity matching mobile web app with a companion AI character "Lumi/Pixie". Users shake their phone or input their mood and intent to get AI-powered activity matches, chat with friends/groups, and interact with an AI pixie companion.

## Features

- **Shake to Match** — Input your mood, time, and intent; AI analyzes and finds matching activities
- **Activity Feed** — Browse and join activities created by friends and community
- **Chat** — DM and group conversations with real-time messaging
- **Lumi Whisper** — Private AI coaching during conversations (social cues, tone analysis)
- **Pixie Companion** — Standalone AI chat companion with personality
- **Profile** — User profile with interests, MBTI, bio, and avatar

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Tailwind CSS 4, Wouter (routing) |
| Backend | Express 4, tRPC 11, Drizzle ORM |
| Database | MySQL / TiDB |
| AI | External Pixie API (OpenAI-compatible) |
| Auth | OAuth 2.0 (Manus OAuth) |
| Testing | Vitest (35 tests) |
| Build | Vite 7, esbuild, TypeScript 5.9 |

## Design

"Soft Lavender Dream" theme — soft purple/lavender palette rendered inside an iPhone-style phone shell (390px × 844px), DM Sans font, oklch color system with sparkle particle effects.

## Project Structure

```
client/
  src/
    pages/           ← 7 screen components (Shake, Activity, Chat, ChatRoom, Whisper, Pixie, Profile)
    components/      ← AppShell (phone frame), UI primitives (shadcn/ui)
    lib/             ← tRPC client, utilities
    _core/hooks/     ← useAuth hook
    index.css        ← Global theme (oklch tokens, animations)
server/
  _core/             ← Framework plumbing (OAuth, context, tRPC setup, LLM helpers)
  routers/           ← 6 tRPC router modules (profile, activity, chat, friends, groups, lumi)
  db.ts              ← Database query helpers
  routers.ts         ← Main router registration
  pixieClient.ts     ← External Pixie API HTTP client
  storage.ts         ← S3 storage helpers
  routers.test.ts    ← 35 Vitest tests
drizzle/
  schema.ts          ← 13 database tables
  relations.ts       ← Table relations
docs/
  EXTERNAL_AI_API_GUIDE.md  ← Guide for connecting your own AI API
```

## Database Schema (13 tables)

| Table | Purpose |
|-------|---------|
| users | User accounts (OAuth) |
| userProfiles | Extended profile (bio, interests, MBTI, avatar) |
| activities | Activities with time, location, tags |
| activityParticipants | Activity membership |
| conversations | DM and group chat containers |
| conversationParticipants | Chat membership |
| messages | Chat messages (text, image, audio, system, lumi_bubble) |
| messageReactions | Emoji reactions on messages |
| friendships | Friend relationships |
| groups | Group metadata |
| groupMembers | Group membership |
| lumiConversations | AI conversation sessions |
| lumiMessages | AI conversation messages |

## Getting Started

### Prerequisites

- Node.js 22+
- pnpm 9+
- MySQL 8+ or TiDB database

### Installation

```bash
git clone <your-repo-url>
cd sponty-app
pnpm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
# Database
DATABASE_URL=mysql://user:password@host:port/database?ssl={"rejectUnauthorized":true}

# Auth
JWT_SECRET=your-jwt-secret
VITE_APP_ID=your-oauth-app-id
OAUTH_SERVER_URL=https://your-oauth-server
VITE_OAUTH_PORTAL_URL=https://your-oauth-portal

# AI (External Pixie API)
PIXIE_API_URL=https://your-pixie-api-url

# Owner info
OWNER_OPEN_ID=your-open-id
OWNER_NAME=your-name
```

### Database Setup

```bash
pnpm db:push
```

This generates and runs migrations to create all 13 tables.

### Development

```bash
pnpm dev
```

The app runs at `http://localhost:3000`.

### Testing

```bash
pnpm test
```

35 Vitest tests covering all 6 router modules.

### Build

```bash
pnpm build
pnpm start
```

## AI API Integration

The app connects to an external AI API via 5 endpoints:

1. **analyzeIntent** — Parse user mood/intent for activity matching
2. **askLumi** — Quick reply suggestions in chat context
3. **whisper** — Private real-time conversation coaching
4. **pixie.chat** — Standalone AI companion conversation
5. **autoContext** — Automatic context analysis

See `docs/EXTERNAL_AI_API_GUIDE.md` for detailed instructions on connecting your own AI backend (OpenAI, Claude, DeepSeek, etc.).

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm start` | Run production server |
| `pnpm test` | Run Vitest tests |
| `pnpm check` | TypeScript type check |
| `pnpm format` | Format code with Prettier |
| `pnpm db:push` | Generate and run DB migrations |

## License

MIT
