export type Testament = "OT" | "NT";
export type StoryIcon = "waves" | "star" | "shield" | "crown" | "flame" | "heart";

export type NavItemId =
  | "today"
  | "week"
  | "saved"
  | "stories"
  | "journal"
  | "topics";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  avatarInitials: string;
  email: string;
  streak: number;
}

export interface Verse {
  id: string;
  text: string;
  emphasis?: string;
  reference: string;
  translation: string;
  position: number; // 1-5
}

export interface WhyReason {
  summary: string;
  emphasisWords: string[];
  linkLabel: string;
  linkHref: string;
}

export interface Story {
  id: string;
  title: string;
  reference: string;
  summary: string;
  body: string[];
  readTimeMinutes: number;
  testament: Testament;
  gradientClass: string;
  icon: StoryIcon;
  tags: string[];
}

export interface Topic {
  id: string;
  label: string;
  active: boolean;
}

export interface ReadingItem {
  id: string;
  book: string;
  current: number;
  total: number;
  done: boolean;
}

export interface PrayerPrompt {
  text: string;
}

export interface JournalEntry {
  id: string;
  date: string; // ISO
  verseReference: string;
  verseText: string;
  note: string;
  mood: "grateful" | "peaceful" | "seeking" | "heavy" | "hopeful";
}

export interface PlanProgress {
  planId: string;
  completedDays: number[];
  startedAt: string; // ISO
  lastReadAt: string; // ISO
  status: "in_progress" | "completed";
}

export interface OnboardingPreferences {
  frequency: "daily" | "three-per-week" | "weekly";
  timeOfDay: "morning" | "midday" | "evening";
  format: "verse" | "verse-reflection" | "full-story";
  contentTypes: string[];
  topics: string[];
  depth: number; // 0-100
  translation: string;
}

export interface StreakState {
  count: number;
  longestStreak: number;
  totalActiveDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
}

export interface StreakState {
  count: number;
  longestStreak: number;
  totalActiveDays: number;
  lastActiveDate: string | null;
  freezesAvailable: number;
  freezesUsed: number;
  lastFreezeEarnedAt: string | null;
}


export interface CommunityPick {
  id: string;
  user: { initials: string; name: string; handle: string };
  type: "verse" | "story" | "note";
  content: string;
  reference: string;
  reactions: number;
  comments: number;
  postedAt: string;
  topic: string;
}