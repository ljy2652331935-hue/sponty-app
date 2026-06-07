// Sponty App — Mock Data
// Design: Soft Lavender Dream

export const mockActivities = [
  {
    id: 1,
    title: "Coffee & Chill",
    time: "Tonight · 7:30 PM",
    location: "Soho",
    tags: ["cozy", "low-pressure"],
    interested: 3,
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200&h=160&fit=crop",
    hasJoin: true,
  },
  {
    id: 2,
    title: "Sunset Walk",
    time: "Tomorrow · 6:00 PM",
    location: "Southbank",
    tags: ["calm", "outdoors"],
    interested: 2,
    matched: true,
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&h=160&fit=crop",
    hasJoin: true,
  },
  {
    id: 3,
    title: "Movie Night",
    time: "Saturday · 8:00 PM",
    location: "Waterloo",
    tags: ["casual", "social"],
    interested: 4,
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=200&h=160&fit=crop",
    hasJoin: false,
  },
];

export const mockPlans = [
  {
    id: 1,
    title: "Coffee with Mia",
    time: "6:30 PM",
    location: "Soho",
    emoji: "☕",
    avatars: [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face",
    ],
  },
  {
    id: 2,
    title: "Study Session",
    time: "9:00 PM",
    location: "Library",
    emoji: "🌙",
    avatars: [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=40&h=40&fit=crop&crop=face",
    ],
  },
];

export const mockChats = [
  {
    id: 1,
    name: "JiaYi & Alice",
    preview: "The café sounds perfect ✨",
    time: "9:41 PM",
    unread: 2,
    isGroup: true,
    avatars: [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&h=60&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face",
    ],
  },
  {
    id: 2,
    name: "Alice & Sophie",
    preview: "Can't wait for playlist night 🎧",
    time: "8:23 PM",
    unread: 1,
    isGroup: true,
    avatars: [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&h=60&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=60&h=60&fit=crop&crop=face",
    ],
  },
  {
    id: 3,
    name: "Ethan",
    preview: "See you at the event!",
    time: "6:52 PM",
    unread: 0,
    isGroup: false,
    avatars: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face",
    ],
  },
  {
    id: 4,
    name: "Lucas",
    preview: "Let's game this weekend?",
    time: "3:08 PM",
    unread: 0,
    isGroup: false,
    avatars: [
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face",
    ],
  },
  {
    id: 5,
    name: "Mina",
    preview: "You've got this! 💜",
    time: "12:31 PM",
    unread: 3,
    isGroup: false,
    avatars: [
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=60&h=60&fit=crop&crop=face",
    ],
  },
];

export const mockStoryAvatars = [
  {
    id: "pixie",
    name: "My Pixie",
    avatar: null, // rendered as Lumi icon
    isPixie: true,
    hasActivity: false,
  },
  {
    id: "jiayi",
    name: "JiaYi",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&h=60&fit=crop&crop=face",
    hasActivity: true,
    activity: {
      title: "Coffee & Chill",
      emoji: "☕",
      time: "Tonight · 7:30 PM",
      location: "Soho Café",
      status: "planned",
      vibe: "Cozy, low-pressure",
    },
  },
  {
    id: "alice",
    name: "Alice",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face",
    hasActivity: true,
    activity: {
      title: "Sunset Walk",
      emoji: "🌅",
      time: "Now · Started 20 min ago",
      location: "Southbank",
      status: "active",
      vibe: "Calm, outdoors",
    },
  },
  {
    id: "ethan",
    name: "Ethan",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face",
    hasActivity: false,
  },
  {
    id: "sophie",
    name: "Sophie",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=60&h=60&fit=crop&crop=face",
    hasActivity: true,
    activity: {
      title: "Movie Night",
      emoji: "🎬",
      time: "Saturday · 8:00 PM",
      location: "Waterloo Cinema",
      status: "planned",
      vibe: "Casual, social",
    },
  },
];

export const mockChatRoomMessages = [
  {
    id: 1,
    sender: "JiaYi",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop&crop=face",
    text: "刚从那家咖啡店出来，氛围绝了 ☕\n下次一起去？",
    time: "8:47 PM",
    isSelf: false,
    reactions: [],
  },
  {
    id: 2,
    sender: "Jay",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
    text: "我也超喜欢那片小巷子，安静又好拍",
    time: "8:48 PM",
    isSelf: false,
    reactions: [{ emoji: "❤️", count: 2 }],
  },
  {
    id: 3,
    sender: "Mina",
    avatar: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=40&h=40&fit=crop&crop=face",
    text: "周末天气好，去散散步也很chill 🌿",
    time: "8:49 PM",
    isSelf: false,
    reactions: [],
  },
];

export const mockWhisperMessages = [
  {
    id: 1,
    sender: "user",
    text: "Do you think she's interested?",
    time: "9:28 PM",
  },
  {
    id: 2,
    sender: "lumi",
    text: "嗯，有点信号。",
    time: "9:28 PM",
  },
  {
    id: 3,
    sender: "lumi",
    text: "她回得挺快，还主动接了你的话题。",
    time: "9:28 PM",
  },
  {
    id: 4,
    sender: "lumi",
    text: "别急着开大，轻轻往下推就行。",
    time: "9:28 PM",
  },
  {
    id: 5,
    sender: "user",
    text: "How should I ask without making it awkward?",
    time: "9:29 PM",
  },
  {
    id: 6,
    sender: "lumi",
    text: "别整成正式邀请函。",
    time: "9:29 PM",
  },
  {
    id: 7,
    sender: "lumi",
    text: "低压力一点，给她一个轻松出口。",
    time: "9:29 PM",
  },
];

export const mockFriends = [
  {
    id: 1,
    name: "JiaYi",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&h=60&fit=crop&crop=face",
    status: "online",
    bio: "Coffee lover ☕ | Always exploring",
  },
  {
    id: 2,
    name: "Alice",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face",
    status: "online",
    bio: "Sunset chaser 🌅",
  },
  {
    id: 3,
    name: "Ethan",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face",
    status: "offline",
    bio: "Music & gaming 🎮",
  },
  {
    id: 4,
    name: "Sophie",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=60&h=60&fit=crop&crop=face",
    status: "online",
    bio: "Film nerd 🎬 | Night owl",
  },
  {
    id: 5,
    name: "Lucas",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face",
    status: "offline",
    bio: "Basketball & chill 🏀",
  },
  {
    id: 6,
    name: "Mina",
    avatar: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=60&h=60&fit=crop&crop=face",
    status: "online",
    bio: "Positive vibes only 💜",
  },
  {
    id: 7,
    name: "Leo",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face",
    status: "offline",
    bio: "Foodie & traveler 🍜",
  },
];

export const mockGroups = [
  {
    id: 1,
    name: "Coffee Squad ☕",
    members: 4,
    avatars: [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=40&h=40&fit=crop&crop=face",
    ],
    lastMessage: "明天老地方见！",
    time: "9:41 PM",
    unread: 3,
  },
  {
    id: 2,
    name: "Movie Night 🎬",
    members: 5,
    avatars: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=40&h=40&fit=crop&crop=face",
    ],
    lastMessage: "这周看什么？",
    time: "8:15 PM",
    unread: 0,
  },
  {
    id: 3,
    name: "Study Buddies 📖",
    members: 3,
    avatars: [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=40&h=40&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face",
    ],
    lastMessage: "图书馆三楼有位子",
    time: "5:30 PM",
    unread: 1,
  },
  {
    id: 4,
    name: "Weekend Vibes 🌴",
    members: 6,
    avatars: [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=40&h=40&fit=crop&crop=face",
    ],
    lastMessage: "有人想去海边吗？",
    time: "Yesterday",
    unread: 0,
  },
];

export const mockLumiMessages = [
  {
    id: 1,
    sender: "user",
    text: "我好担心别人不喜欢我。",
    time: "9:30 PM",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
  },
  {
    id: 2,
    sender: "lumi",
    text: "哎，先别急。",
    time: "9:30 PM",
  },
  {
    id: 3,
    sender: "lumi",
    text: "你现在不是没人喜欢你，是大脑又开始开恐怖片频道了。",
    time: "9:30 PM",
  },
];
