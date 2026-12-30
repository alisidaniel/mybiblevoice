// src/services/endpoints.ts
import { http } from "./api";
import type {
  CommunityPick,
  JournalEntry,
  OnboardingPreferences,
  PlanProgress,
  Story,
  StoryIcon,
  Testament,
  Topic,
  User,
  Verse,
} from "../types";


interface BackendUser {
  id: string;
  email: string;
  first_name: string;
  avatar_initials: string;
}

interface BackendVerse {
  number: number;
  text: string;
  book_id: string | null;
  chapter: number | null;
}

interface BackendStory {
  slug: string;
  title: string;
  reference: string;
  testament: "OT" | "NT";
  summary: string;
  topics: string;
  reading_minutes: number;
  difficulty: string;
}

interface BackendStoryDetail extends BackendStory {
  narrative: string;
  life_application: string;
  cross_references: string;
  key_characters: string;
}

interface BackendJournal {
  id: number;
  verse_ref: string | null;
  verse_text: string | null;
  note: string;
  mood: string | null;
  created_at: string;
}

interface BackendPlanDay {
  day_number: number;
  book_id: string;
  chapter: number;
  verse_start: number | null;
  verse_end: number | null;
  title: string;
  prompt: string;
  verse_text: string;
}

interface BackendPlan {
  slug: string;
  title: string;
  description: string;
  duration_days: number;
  topics: string;
}

interface BackendPlanDetail extends BackendPlan {
  days: BackendPlanDay[];
}

interface BackendUserPlan {
  id: number;
  plan_id: number;
  plan_slug: string;
  current_day: number;
  completed_days: number[];
  started_at: string;
  completed_at: string | null;
  status: "in_progress" | "completed"
}

interface BackendSavedVerse {
  id: string;
  translation: string;
  book_id: string;
  chapter: number;
  verse: number;
  text: string;
  reference: string;
  created_at: string;
}

interface BackendSavedStory {
  id: string;
  story_slug: string;
  created_at: string;
}

interface BackendTopic {
  id: string;
  topic_id: string;
  label: string;
  active: boolean;
}

interface BackendPreferences {
  frequency: string;
  time_of_day: string;
  format: string;
  content_types: string[];
  depth: number;
  translation: string;
  has_onboarded: boolean;
}

interface BackendStreak {
  current: number;
  longest: number;
  total_active_days: number;
  last_active_date: string | null;
}

interface BackendPost {
  id: string;
  user: { initials: string; name: string; handle: string };
  content: string;
  reference: string;
  topic: string;
  reactions: number;
  comments: number;
  posted_at: string;
}

// ─── Book code ↔ name map ────────────────────────────────────────────

export const BOOK_NAMES: Record<string, string> = {
  GEN: "Genesis", EXO: "Exodus", LEV: "Leviticus", NUM: "Numbers",
  DEU: "Deuteronomy", JOS: "Joshua", JDG: "Judges", RUT: "Ruth",
  "1SA": "1 Samuel", "2SA": "2 Samuel", "1KI": "1 Kings", "2KI": "2 Kings",
  "1CH": "1 Chronicles", "2CH": "2 Chronicles", EZR: "Ezra", NEH: "Nehemiah",
  EST: "Esther", JOB: "Job", PSA: "Psalms", PRO: "Proverbs",
  ECC: "Ecclesiastes", SNG: "Song of Solomon", ISA: "Isaiah", JER: "Jeremiah",
  LAM: "Lamentations", EZK: "Ezekiel", DAN: "Daniel", HOS: "Hosea",
  JOL: "Joel", AMO: "Amos", OBA: "Obadiah", JON: "Jonah",
  MIC: "Micah", NAM: "Nahum", HAB: "Habakkuk", ZEP: "Zephaniah",
  HAG: "Haggai", ZEC: "Zechariah", MAL: "Malachi",
  MAT: "Matthew", MRK: "Mark", LUK: "Luke", JHN: "John",
  ACT: "Acts", ROM: "Romans", "1CO": "1 Corinthians", "2CO": "2 Corinthians",
  GAL: "Galatians", EPH: "Ephesians", PHP: "Philippians", COL: "Colossians",
  "1TH": "1 Thessalonians", "2TH": "2 Thessalonians", "1TI": "1 Timothy",
  "2TI": "2 Timothy", TIT: "Titus", PHM: "Philemon", HEB: "Hebrews",
  JAS: "James", "1PE": "1 Peter", "2PE": "2 Peter", "1JN": "1 John",
  "2JN": "2 John", "3JN": "3 John", JUD: "Jude", REV: "Revelation",
};

export function bookName(bookId: string | null): string {
  if (!bookId) return "";
  return BOOK_NAMES[bookId] ?? bookId;
}

export function verseRef(
  bookId: string | null,
  chapter: number | null,
  verse: number,
  endVerse?: number
): string {
  const name = bookName(bookId);
  const ch = chapter ?? 1;
  return endVerse && endVerse > verse
    ? `${name} ${ch}:${verse}-${endVerse}`
    : `${name} ${ch}:${verse}`;
}

// ─── Mappers (backend → frontend types) ──────────────────────────────

function toUser(u: BackendUser, streakCurrent = 0): User {
  return {
    id: u.id,
    firstName: u.first_name,
    lastName: "",
    avatarInitials: u.avatar_initials || u.first_name?.[0]?.toUpperCase() || "?",
    email: u.email,
    streak: streakCurrent,
  };
}

function toVerse(v: BackendVerse, translation = "BSB", position = 2): Verse {
  return {
    id: `${v.book_id ?? "UNK"}-${v.chapter ?? 1}-${v.number}`,
    text: v.text.replace(/^¶\s*/, ""),
    reference: verseRef(v.book_id, v.chapter, v.number),
    translation,
    position,
  };
}

const STORY_ICONS: StoryIcon[] = ["crown", "star", "shield", "heart", "flame", "waves"];
const GRADIENTS = [
  "from-[#2A2A2E] to-[#131316]",
  "from-[#3A3A3E] to-[#1C1C1F]",
  "from-[#404044] to-[#1F1F22]",
  "from-[#343438] to-[#17171A]",
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function toStory(s: BackendStory): Story {
  const h = hash(s.slug);
  return {
    id: s.slug,
    title: s.title,
    reference: s.reference,
    summary: s.summary,
    body: [], // list view doesn't need body
    readTimeMinutes: s.reading_minutes,
    testament: s.testament,
    gradientClass: GRADIENTS[h % GRADIENTS.length],
    icon: STORY_ICONS[h % STORY_ICONS.length],
    tags: s.topics ? s.topics.split(",").map((t) => t.trim()).filter(Boolean) : [],
  };
}

function toStoryDetail(s: BackendStoryDetail): Story {
  const base = toStory(s);
  return {
    ...base,
    body: s.narrative
      .split(/\n\n+/)
      .map((p) => p.trim())
      .filter(Boolean),
  };
}

function toJournal(j: BackendJournal): JournalEntry {
  const validMoods = ["grateful", "peaceful", "seeking", "heavy", "hopeful"] as const;
  const mood = validMoods.includes((j.mood ?? "") as (typeof validMoods)[number])
    ? (j.mood as JournalEntry["mood"])
    : "peaceful";
  return {
    id: String(j.id),
    date: j.created_at.slice(0, 10),
    verseReference: j.verse_ref ?? "",
    verseText: j.verse_text ?? "",
    note: j.note,
    mood,
  };
}

function toTopic(t: BackendTopic): Topic {
  return { id: t.topic_id, label: t.label, active: t.active };
}

function toPreferences(p: BackendPreferences): OnboardingPreferences {
  const freq = ["daily", "three-per-week", "weekly"].includes(p.frequency)
    ? (p.frequency as OnboardingPreferences["frequency"])
    : "daily";
  const tod = ["morning", "midday", "evening"].includes(p.time_of_day)
    ? (p.time_of_day as OnboardingPreferences["timeOfDay"])
    : "morning";
  const fmt = ["verse", "verse-reflection", "full-story"].includes(p.format)
    ? (p.format as OnboardingPreferences["format"])
    : "verse-reflection";
  return {
    frequency: freq,
    timeOfDay: tod,
    format: fmt,
    contentTypes: p.content_types,
    topics: [],
    depth: p.depth,
    translation: p.translation,
  };
}

function toPlanProgress(
  up: BackendUserPlan,
  fallbackSlug: string
): PlanProgress {
  return {
    planId: up.plan_slug || fallbackSlug,
    completedDays: up.completed_days ?? [],
    startedAt: up.started_at,
    lastReadAt: up.started_at,
    status: up.status ?? (up.completed_at ? "completed" : "in_progress"),
  };
}

function toPost(p: BackendPost): CommunityPick {
  return {
    id: p.id,
    user: p.user,
    type: "note",
    content: p.content,
    reference: p.reference,
    reactions: p.reactions,
    comments: p.comments,
    postedAt: p.posted_at,
    topic: p.topic,
  };
}

// ─── Endpoint groups ─────────────────────────────────────────────────

interface AuthResponse {
  access_token: string;
  token_type: string;
  refresh_token: string;
  user: BackendUser;
}

export const authApi = {
  async signup(email: string, password: string, firstName: string) {
    const res = await http.post<AuthResponse>("/api/auth/signup", {
      email, password, first_name: firstName,
    });
    return {
      token: res.access_token,
      user: toUser(res.user),
      refresh_token: res.refresh_token,
    };
  },
  async login(email: string, password: string) {
    const res = await http.post<AuthResponse>("/api/auth/login", {
      email, password,
    });
    return {
      token: res.access_token,
      user: toUser(res.user),
      refresh_token: res.refresh_token,
    };
  },
  async me(): Promise<User> {
    const u = await http.get<BackendUser>("/api/auth/me");
    return toUser(u);
  },
};



export const bibleApi = {
  books: (translation: string) =>
    http.get<Array<{ book_id: string; name: string; testament: string; chapter_count: number; sort_order: number }>>(
      `/api/bible/books?translation=${translation}`
    ),
  chapter: (book: string, chapter: number, translation: string) =>
    http.get<{ book_id: string; book_name: string; chapter: number; translation: string; verses: BackendVerse[] }>(
      `/api/bible/${book}/${chapter}?translation=${translation}`
    ),
  verse: (book: string, chapter: number, verse: number, translation: string) =>
    http.get<BackendVerse>(
      `/api/bible/${book}/${chapter}/${verse}?translation=${translation}`
    ),
};

export const storiesApi = {
  async list(params?: { topic?: string; testament?: Testament }): Promise<Story[]> {
    const q = new URLSearchParams();
    if (params?.topic) q.set("topic", params.topic);
    if (params?.testament) q.set("testament", params.testament);
    const qs = q.toString();
    const rows = await http.get<BackendStory[]>(`/api/stories${qs ? `?${qs}` : ""}`);
    return rows.map(toStory);
  },
  async detail(slug: string): Promise<Story> {
    const s = await http.get<BackendStoryDetail>(`/api/stories/${slug}`);
    return toStoryDetail(s);
  },
};

export const plansApi = {
  async list(): Promise<Array<{ slug: string; title: string; description: string; duration_days: number; topics: string }>> {
    return http.get("/api/plans");
  },
  async detail(slug: string): Promise<BackendPlanDetail> {
    return http.get(`/api/plans/${slug}`);
  },
  async start(slug: string): Promise<PlanProgress> {
    const up = await http.post<BackendUserPlan>(`/api/plans/${slug}/start`);
    return toPlanProgress(up, slug);
  },
  async completeDay(slug: string, day: number): Promise<PlanProgress> {
    const up = await http.post<BackendUserPlan>(`/api/plans/${slug}/days/${day}/complete`);
    return toPlanProgress(up, slug);
  },
  async advance(slug: string): Promise<PlanProgress> {
    const up = await http.post<BackendUserPlan>(`/api/plans/${slug}/advance`);
    return toPlanProgress(up, slug);
  },
  async progress(slug: string): Promise<PlanProgress | null> {
    const up = await http.get<BackendUserPlan | null>(`/api/plans/progress/${slug}`);
    return up ? toPlanProgress(up, slug) : null;
  },
  async myPlans(): Promise<BackendUserPlan[]> {
    return http.get("/api/plans/me/all");
  },
  async reset(slug: string): Promise<void> {
    return http.post(`/api/plans/${slug}/reset`);
  },


  async createInvite(slug: string): Promise<{ code: string; url: string; plan_slug: string }> {
    return http.post(`/api/plans/${slug}/invite`);
  },
  async joinInvite(code: string): Promise<PlanProgress> {
    const up = await http.post<BackendUserPlan>(`/api/plans/join/${encodeURIComponent(code)}`);
    return toPlanProgress(up, up.plan_slug);
  },
  async partners(slug: string): Promise<Array<{
    user_id: string;
    first_name: string;
    avatar_initials: string;
    completed_days: number[];
    current_day: number;
    status: "in_progress" | "completed";
  }>> {
    return http.get(`/api/plans/${slug}/partners`);
  },
};

export const journalApi = {
  async list(): Promise<JournalEntry[]> {
    const rows = await http.get<BackendJournal[]>("/api/journal/entries");
    return rows.map(toJournal);
  },
  async create(entry: Omit<JournalEntry, "id">): Promise<JournalEntry> {
    const row = await http.post<BackendJournal>("/api/journal/entries", {
      verse_ref: entry.verseReference,
      verse_text: entry.verseText,
      note: entry.note,
      mood: entry.mood,
    });
    return toJournal(row);
  },
  async remove(id: string): Promise<void> {
    return http.del(`/api/journal/entries/${id}`);
  },
};

export const meApi = {
  async savedVerses(): Promise<Verse[]> {
    const rows = await http.get<BackendSavedVerse[]>("/api/me/saved-verses");
    return rows.map((r) => ({
      id: `${r.book_id}-${r.chapter}-${r.verse}`,
      text: r.text,
      reference: r.reference,
      translation: r.translation,
      position: 2,
    }));
  },
  async saveVerse(v: Verse): Promise<void> {
    const parts = v.reference.match(/(.+)\s(\d+):(\d+)/);
    if (!parts) throw new Error("Cannot parse reference: " + v.reference);
    const [, , chap, verse] = parts;
    const code = Object.entries(BOOK_NAMES).find(([, n]) => n === parts[1])?.[0] ?? "UNK";
    await http.post("/api/me/saved-verses", {
      translation: v.translation,
      book_id: code,
      chapter: Number(chap),
      verse: Number(verse),
      text: v.text,
      reference: v.reference,
    });
  },
  async unsaveVerse(verseId: string): Promise<void> {
    const rows = await http.get<BackendSavedVerse[]>("/api/me/saved-verses");
    const match = rows.find((r) => `${r.book_id}-${r.chapter}-${r.verse}` === verseId);
    if (match) await http.del(`/api/me/saved-verses/${match.id}`);
  },

  async savedStories(): Promise<string[]> {
    const rows = await http.get<BackendSavedStory[]>("/api/me/saved-stories");
    return rows.map((r) => r.story_slug);
  },
  async saveStory(slug: string): Promise<void> {
    await http.post("/api/me/saved-stories", { story_slug: slug });
  },
  async unsaveStory(slug: string): Promise<void> {
    const rows = await http.get<BackendSavedStory[]>("/api/me/saved-stories");
    const match = rows.find((r) => r.story_slug === slug);
    if (match) await http.del(`/api/me/saved-stories/${match.id}`);
  },

  async topics(): Promise<Topic[]> {
    const rows = await http.get<BackendTopic[]>("/api/me/topics");
    return rows.map(toTopic);
  },
  async addTopic(label: string): Promise<Topic> {
    const id = label.toLowerCase().replace(/\s+/g, "-");
    const row = await http.post<BackendTopic>("/api/me/topics", { topic_id: id, label });
    return toTopic(row);
  },
  async toggleTopic(topicId: string): Promise<Topic> {
    const row = await http.post<BackendTopic>(`/api/me/topics/${topicId}/toggle`);
    return toTopic(row);
  },

  async getPreferences(): Promise<OnboardingPreferences | null> {
    const p = await http.get<BackendPreferences | null>("/api/me/preferences");
    return p ? toPreferences(p) : null;
  },
  async setPreferences(p: OnboardingPreferences): Promise<OnboardingPreferences> {
    const res = await http.put<BackendPreferences>("/api/me/preferences", {
      frequency: p.frequency,
      time_of_day: p.timeOfDay,
      format: p.format,
      content_types: p.contentTypes,
      depth: p.depth,
      translation: p.translation,
      has_onboarded: true,
    });
    return toPreferences(res);
  },

  async getStreak(): Promise<{ current: number; longest: number; total_active_days: number; last_active_date: string | null }> {
    return http.get("/api/me/streak");
  },
  async recordActivity() {
    return http.post<BackendStreak>("/api/me/streak/activity");
  },
  async resetStreak() {
    return http.post<BackendStreak>("/api/me/streak/reset");
  },
};

export interface StudyResponse {
  id: string;
  topic: string;
  content: string;
  verse_refs: string[];
  credits_spent: number;
  from_cache: boolean;
  depth: string;
}

export const studiesApi = {
  quota: () =>
    http.get<{ balance: number; costs: Record<string, number> }>("/api/studies/quota"),

  create: (topic: string, translation = "BSB", depth = "balanced") =>
    http.post<StudyResponse>("/api/studies", { topic, translation, depth }),

  history: () => http.get<StudyResponse[]>("/api/studies/history"),

  weeklyLetter: () =>
    http.post<{
      title: string; body: string; week_start: string; week_end: string;
      verses: Array<{ reference: string; text: string }>;
      moods: string[]; saved_count: number;
    }>("/api/studies/weekly-letter"),
};

export interface CheckoutSessionResponse {
  checkout_url: string;
  session_id: string;
  pack_id: string;
}

export interface MockPurchaseResponse {
  ok: boolean;
  credits_added: number;
  new_balance: number;
  bonus?: number;
  mock?: boolean;
  note?: string;
}

export type PurchaseResponse = CheckoutSessionResponse | MockPurchaseResponse;

export const billingApi = {
  status: () =>
    http.get<{ tier: string; balance: number; packs: any[] }>("/api/billing/status"),

  packs: () =>
    http.get<Array<{ id: string; credits: number; price_cents: number; label: string }>>(
      "/api/billing/packs"
    ),

  tiers: () => http.get<Record<string, any>>("/api/billing/tiers"),

  purchase: (pack_id: string) =>
    http.post<PurchaseResponse>("/api/billing/credits/purchase", { pack_id }),

  ledger: () =>
    http.get<
      Array<{
        delta: number;
        reason: string;
        reference_id: string | null;
        created_at: string;
      }>
    >("/api/billing/credits/ledger"),
};

export const communityApi = {
  async feed(tab: "all" | "yours" | "popular" = "all"): Promise<CommunityPick[]> {
    const rows = await http.get<BackendPost[]>(`/api/community/feed?tab=${tab}`);
    return rows.map(toPost);
  },
  async create(content: string, reference: string, topic: string): Promise<CommunityPick> {
    const row = await http.post<BackendPost>("/api/community/posts", { content, reference, topic });
    return toPost(row);
  },
  async get(id: string): Promise<CommunityPick> {
    const row = await http.get<BackendPost>(`/api/community/posts/${id}`);
    return toPost(row);
  },
  async remove(id: string): Promise<void> {
    return http.del(`/api/community/posts/${id}`);
  },
  async react(id: string): Promise<CommunityPick> {
    const row = await http.post<BackendPost>(`/api/community/posts/${id}/react`);
    return toPost(row);
  },
  async comments(id: string) {
    return http.get<Array<{
      id: string; pick_id: string; parent_id: string | null;
      author: { initials: string; name: string; handle: string };
      body: string; posted_at: string; likes: number;
    }>>(`/api/community/posts/${id}/comments`);
  },
  async addComment(id: string, body: string, parentId?: string | null) {
    return http.post(`/api/community/posts/${id}/comments`, { body, parent_id: parentId ?? null });
  },
};


export const verseApi = {
  async daily(translation = "BSB"): Promise<Verse> {
    const v = await http.get<BackendVerse>(
      `/api/verse/daily?translation=${translation}`
    );
    return toVerse(v, translation);
  },

  async random(translation = "BSB"): Promise<Verse> {
    const v = await http.get<BackendVerse>(
      `/api/verse/random?translation=${translation}`
    );
    return toVerse(v, translation);
  },

  async week(translation = "BSB"): Promise<
    Array<{ id: string; day: string; verse: Verse; completed: boolean }>
  > {
    const rows = await http.get<any[]>(`/api/verse/week?translation=${translation}`);
    return rows.map((r) => ({
      id: r.id,
      day: r.day,
      completed: !!r.completed,
      verse: {
        id: r.id,
        text: (r.text ?? "").replace(/^¶\s*/, ""),
        reference: verseRef(r.book_id, r.chapter, r.verse),
        translation: r.translation ?? translation,
        position: 2,
      },
    }));
  },

  async markRead(translation = "BSB", day?: string): Promise<void> {
    const q = new URLSearchParams({ translation });
    if (day) q.set("day", day);
    await http.post(`/api/verse/read?${q.toString()}`);
  },

  async unmarkRead(day?: string): Promise<void> {
    const q = new URLSearchParams();
    if (day) q.set("day", day);
    const qs = q.toString();
    await http.del(`/api/verse/read${qs ? `?${qs}` : ""}`);
  },

  async publicDaily(translation = "KJV"): Promise<Verse> {
    const v = await http.get<BackendVerse>(
      `/api/verse/public-daily?translation=${translation}`
    );
    return toVerse(v, translation);
  },
};


