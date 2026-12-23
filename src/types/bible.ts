export type TranslationId = "KJV" | "WEB" | "ASV" | "BSB";

export interface Translation {
  id: TranslationId;
  name: string;
  license: "public-domain";
}

export interface VerseRef {
  id: string;
  reference: string;      // "Psalm 46:10"
  text: string;
  translation: TranslationId;
  book: string;
  chapter: number;
  verse: number;
}

export interface BibleTopic {
  id: string;
  title: string;
  summary: string;
  aliases: string[];
  verseCount: number;
  relatedTopics: string[];
  verses: VerseRef[];
  gradientClass: string;
  icon: "flame" | "heart" | "shield" | "star" | "waves" | "crown";
}

export type StudyFocus = "context" | "connections" | "application" | "all";

export interface TopicStudyRequest {
  topicId: string;
  focus: StudyFocus;
  translation: TranslationId;
}

/**
 * Matches the backend's StudyResponse from POST /api/studies
 * and each item in GET /api/studies/history.
 */
export interface TopicStudyResult {
  id: string;
  topic: string;          // display title, e.g. "Peace"
  content: string;        // markdown — render with <Markdown source={content} />
  verseRefs: string[];    // ["Psalm 46:10", "John 14:27", ...]
  creditsSpent: number;
  fromCache: boolean;
  depth: "quick" | "balanced" | "deep" | string;
}