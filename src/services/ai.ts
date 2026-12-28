// src/services/ai.ts
import type { Story, Verse, WhyReason } from "../types";
import { getToken } from "./api";
import { storiesApi, studiesApi, verseApi } from "./endpoints";

const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";

// ────────────────────────────────────────────────────────────────────
// Types (unchanged — exported so existing imports keep working)
// ────────────────────────────────────────────────────────────────────

export interface RecommendVerseInput {
  preferences: { translation: string } | null;
  topics: string[];
  recentMoods: string[];
}

export interface RecommendVerseOutput {
  verse: Verse;
  why: WhyReason;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

// ────────────────────────────────────────────────────────────────────
// Public API — all backend-backed
// ────────────────────────────────────────────────────────────────────

export const ai = {
  /**
   * Returns a daily verse + a "why this verse" explanation.
   * Uses the deterministic /api/verse/daily endpoint.
   */
  async recommendVerse(
    input: RecommendVerseInput
  ): Promise<RecommendVerseOutput> {
    const translation = input.preferences?.translation ?? "BSB";
    const verse = await verseApi.daily(translation);

    const topicString = input.topics.length
      ? input.topics.join(", ").toLowerCase()
      : "rest and trust";

    const why: WhyReason = {
      summary: `Today's verse is drawn from the ${translation} reading for today. You've been engaging with ${topicString} — let this verse meet you there.`,
      emphasisWords: [topicString.split(",")[0]?.trim() ?? "rest"],
      linkLabel: "Read the reasoning",
      linkHref: "#",
    };

    return { verse, why };
  },

  /**
   * Returns stories ranked by how many of the user's topics they match.
   * Uses /api/stories and ranks client-side by tag overlap.
   */
  async recommendStories(topics: string[], limit = 3): Promise<Story[]> {
    const stories = await storiesApi.list();
    if (!topics.length) return stories.slice(0, limit);

    const normalized = topics.map((t) => t.toLowerCase());
    const scored = stories.map((s) => ({
      story: s,
      score: s.tags.filter((t) => normalized.includes(t.toLowerCase())).length,
    }));

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((s) => s.story);
  },

  /**
   * Generates a short reflection on a verse.
   * Calls the backend AI stream endpoint and collects the full response.
   */
  async reflectOnVerse(verse: Verse, userNote?: string): Promise<string> {
    const prompt = userNote
      ? `Reflect briefly on this verse: "${verse.text}" (${verse.reference}). The reader noted: "${userNote}". Keep it under 80 words.`
      : `Reflect briefly on this verse: "${verse.text}" (${verse.reference}). Keep it under 80 words.`;

    const chunks: string[] = [];
    for await (const token of streamReflection(
      [{ role: "user", content: prompt }],
      verse.reference
    )) {
      chunks.push(token);
    }
    return chunks.join("").trim();
  },

  /**
   * Generates the weekly reflection letter.
   * Calls /api/studies/weekly-letter — the backend reads the user's saved
   * verses and journal moods itself, so the args are ignored.
   */
  async writeWeeklyLetter(_verses: Verse[], _moods: string[]): Promise<string> {
    const res = await studiesApi.weeklyLetter();
    return res.body;
  },
};

// ────────────────────────────────────────────────────────────────────
// Streaming reflection — SSE from /api/ai/stream
// ────────────────────────────────────────────────────────────────────
export async function* streamReflection(
  messages: ChatMessage[],
  verseReference?: string
): AsyncGenerator<string> {
  const token = getToken();
  const res = await fetch(`${BASE}/api/ai/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      verse_reference: verseReference ?? null,
    }),
  });

  if (!res.ok || !res.body) throw new Error(`AI stream failed: ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";

      for (const frame of frames) {
        const line = frame.trimEnd();              // only trim the trailing \r
        if (!line.startsWith("data:")) continue;
        // Strip exactly "data:" and one optional leading space — DO NOT trim the rest.
        let payload = line.slice(5);
        if (payload.startsWith(" ")) payload = payload.slice(1);
        if (payload === "[DONE]") return;
        if (payload.length === 0) continue;
        yield payload;
      }
    }
  } finally {
    reader.releaseLock();
  }
}