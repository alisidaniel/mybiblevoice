import { studiesApi } from "./endpoints";
import type {
  BibleTopic,
  TopicStudyResult,
  TranslationId,
} from "../types/bible";

const TOPIC_CATALOG: Array<{
  id: string;
  title: string;
  icon: BibleTopic["icon"];
  summary: string;
}> = [
  { id: "peace",       title: "Peace",       icon: "heart",   summary: "God's peace that guards the heart and quiets the mind." },
  { id: "anxiety",     title: "Anxiety",     icon: "shield",  summary: "What Scripture says about worry, fear, and rest." },
  { id: "grace",       title: "Grace",       icon: "star",    summary: "Unearned favor — the heart of the gospel." },
  { id: "faith",       title: "Faith",       icon: "shield",  summary: "Trusting God when you can't see the path." },
  { id: "hope",        title: "Hope",        icon: "star",    summary: "Anchored hope in a world that shifts." },
  { id: "love",        title: "Love",        icon: "heart",   summary: "God's love for us and the love we're called to show." },
  { id: "forgiveness", title: "Forgiveness", icon: "heart",   summary: "Receiving it, extending it." },
  { id: "healing",     title: "Healing",     icon: "shield",  summary: "God's restoration for body and soul." },
  { id: "grief",       title: "Grief",       icon: "heart",   summary: "Comfort for the mourning." },
  { id: "purpose",     title: "Purpose",     icon: "star",    summary: "Finding God's call in your life." },
  { id: "gratitude",   title: "Gratitude",   icon: "star",    summary: "Thankfulness as a way of seeing." },
  { id: "wisdom",      title: "Wisdom",      icon: "flame",   summary: "The fear of the Lord is the beginning of wisdom." },
  { id: "worship",     title: "Worship",     icon: "star",    summary: "What it means to honor God with your whole life." },
  { id: "identity",    title: "Identity",    icon: "shield",  summary: "Who you are in Christ." },
];

function toBibleTopic(t: (typeof TOPIC_CATALOG)[number]): BibleTopic {
  return {
    id: t.id,
    title: t.title,
    summary: t.summary,
    aliases: [],
    verseCount: 0,
    relatedTopics: [],
    verses: [],
    gradientClass: "from-[#2A2A2E] to-[#131316]",
    icon: t.icon,
  };
}

export const bibleTopicService = {
  async search(query: string): Promise<BibleTopic[]> {
    const q = query.trim().toLowerCase();
    const matches = !q
      ? TOPIC_CATALOG
      : TOPIC_CATALOG.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.summary.toLowerCase().includes(q)
        );
    return matches.map(toBibleTopic);
  },

  async generateStudy(input: {
    topicId: string;
    focus: "context" | "connections" | "application" | "all";
    translation: TranslationId;
  }): Promise<TopicStudyResult> {
    const topic = TOPIC_CATALOG.find((t) => t.id === input.topicId);
    if (!topic) throw new Error(`Unknown topic: ${input.topicId}`);

    const depth = input.focus === "all" ? "balanced" : "balanced";
    const res = await studiesApi.create(topic.title, input.translation, depth);

    return {
      id: res.id,
      topic: res.topic,
      content: res.content,
      verseRefs: res.verse_refs,
      creditsSpent: res.credits_spent,
      fromCache: res.from_cache,
      depth: res.depth,
    };
  },
};