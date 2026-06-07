# Project TODO

## Frontend (已完成)
- [x] Basic phone shell layout with bottom navigation
- [x] ShakeScreen (match page) with particle effects
- [x] ActivityScreen with plans and activity cards
- [x] ChatScreen with inbox, friends, groups tabs
- [x] ChatRoomScreen with Ask Lumi sheet
- [x] LumiWhisperScreen (private AI whisper overlay)
- [x] PixieScreen (standalone Lumi companion)
- [x] ProfileScreen with user profile display

## Backend — Database Schema
- [x] Users table with profiles extension
- [x] Activities table (title, time, location, tags, creator, status)
- [x] Activity participants table
- [x] Conversations table (DM, group, activity chats)
- [x] Conversation participants table
- [x] Messages table (text, image, audio, system, lumi_bubble)
- [x] Friendships table (user relationships)
- [x] Groups table (group metadata)
- [x] Group members table
- [x] Lumi conversations table (pixie, whisper, ask_lumi, match_analysis)
- [x] Lumi messages table (AI conversation messages)
- [x] Shake intents table (user match input parsing)
- [x] User profiles extension (bio, interests, avatar, MBTI, etc.)

## Backend — Query Helpers (db.ts)
- [x] User CRUD helpers (upsert, getByOpenId, getById)
- [x] Profile helpers (getOrCreate, update)
- [x] Activity CRUD helpers (create, list, getById, join, participants)
- [x] Conversation/message query helpers (create, list, getById, send, reactions)
- [x] Friendship query helpers (send, accept, list, pending)
- [x] Group query helpers (create, list, addMember, getMembers)
- [x] Lumi AI conversation helpers (create, get, messages)
- [x] Shake intent helpers (create, get, update)

## Backend — tRPC Routes
- [x] Profile router (me, update, getById)
- [x] Activity router (create, list, join, getById, mine)
- [x] Chat router (conversations, createConversation, messages, sendMessage, addReaction)
- [x] Friends router (list, sendRequest, acceptRequest, pendingRequests)
- [x] Groups router (create, list, addMember, members)
- [x] Lumi router — pixie (getConversation, messages, send)
- [x] Lumi router — whisper (getSession, messages, send with context)
- [x] Lumi router — askLumi (quick suggestion with chat context)
- [x] Lumi router — analyzeIntent (match analysis with LLM)

## Backend — Testing
- [x] Vitest tests for profile procedures (3 tests)
- [x] Vitest tests for activity procedures (5 tests)
- [x] Vitest tests for friend procedures (4 tests)
- [x] Vitest tests for group procedures (2 tests)
- [x] Vitest tests for chat procedures (4 tests)
- [x] Vitest tests for Lumi AI procedures (4 tests)

## Backend — Gaps Addressed
- [x] Add conversation membership authorization checks to chat queries/mutations
- [x] Wrap all invokeLLM() calls in try/catch with user-safe fallback responses
- [x] Add friendship remove/unfriend endpoint
- [x] Add activity.match procedure that returns matched activities from analyzed intent
- [x] Add activity update/delete helpers (update, delete, leave)

## Frontend — Connect to Backend API
- [x] ShakeScreen: connect to lumi.analyzeIntent and activity.match
- [x] ActivityScreen: connect to activity.list and activity.mine
- [x] ChatScreen: connect to chat.conversations
- [x] ChatRoomScreen: connect to chat.messages, sendMessage, lumi.askLumi
- [x] LumiWhisperScreen: connect to lumi.whisper endpoints
- [x] PixieScreen: connect to lumi.pixie endpoints
- [x] ProfileScreen: connect to profile.me and profile.update

## UI Improvements
- [x] ShakeScreen: "Pick a time" button shows time range picker (start time - end time)

## Pixie API Integration
- [x] Create server/pixieClient.ts with HTTP call wrapper and TypeScript types
- [x] Rewrite lumi.ts routes to call external Pixie API instead of invokeLLM
- [x] Add PIXIE_API_URL environment variable
- [x] Update tests for new Pixie API integration

## London Planner Design Upgrades
- [x] Shake 结果页加入 Compatibility Ring（56×56pt 圆形进度环，含 Vibe/Interest/Distance 三维，点击展开 Match Breakdown）
- [x] 双人颜色系统：ChatRoom 气泡改为紫色(自己)/青蓝色(对方)，Ask Lumi 面板 vibe 分析用双色标注
- [x] Shake 等待页叙事化：3 步错落出现的进度文字（Reading vibe → Finding match → Lumi is thinking），替换单纯 spinner

## Demo Data & Chat Room Fixes
- [x] Convert all Chinese text to English throughout the app
- [x] Demo data system: mockChats, mockFriends, mockGroups, mockChatRoomMessages
- [x] Chat list always uses mockChats (bypasses API for demo)
- [x] ChatRoom demo mode: conversationId === "demo" shows mock conversation
- [x] Fix TypeScript error: reactions type inference (cast as Array<{emoji, count}>)
- [x] Fix header avatar/name swap: Lucy (self, left) with AVATARS.jiayi, Pat (right) with AVATARS.ethan
- [x] Fix self-message avatar: use AVATARS.jiayi (Lucy) instead of AVATARS.ethan
- [x] Update chat list demo entry: name "Pat" with AVATARS.ethan
- [x] Rewrite mockChatRoomMessages to Pat/Lucy coffee date scenario
