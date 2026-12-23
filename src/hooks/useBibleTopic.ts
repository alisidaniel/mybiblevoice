import { useCallback, useEffect, useState } from "react";
import { bibleTopicService } from "../services/bibleTopicService";
import { studiesApi } from "../services/endpoints";
import type {
  BibleTopic,
  TopicStudyResult,
  TranslationId,
} from "../types/bible";

export function useBibleTopic() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BibleTopic[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<BibleTopic | null>(null);
  const [translation, setTranslation] = useState<TranslationId>("KJV");
  const [study, setStudy] = useState<TopicStudyResult | null>(null);
  const [studyLoading, setStudyLoading] = useState(false);

  // Live search as the user types
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    bibleTopicService.search(query).then((r) => {
      if (!cancelled) {
        setResults(r);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [query]);

  // On mount: restore the most recent study so reload lands where you left off
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const history = await studiesApi.history();
        if (cancelled || history.length === 0) return;

        const latest = history[0];
        const catalog = await bibleTopicService.search(latest.topic);
        const match = catalog.find(
          (t) => t.title.toLowerCase() === latest.topic.toLowerCase()
        );
        if (match) {
          setSelected(match);
          setStudy({
            id: latest.id,
            topic: latest.topic,
            content: latest.content,
            verseRefs: latest.verse_refs,
            creditsSpent: latest.credits_spent,
            fromCache: latest.from_cache,
            depth: latest.depth,
          });
        }
      } catch {
        // No history or endpoint failed — leave the tab in its default state
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const selectTopic = useCallback((topic: BibleTopic | null) => {
    setSelected(topic);
    setStudy(null);
  }, []);

  const runStudy = useCallback(
    async (focus: "context" | "connections" | "application" | "all" = "all") => {
      if (!selected) return;
      setStudyLoading(true);
      try {
        const result = await bibleTopicService.generateStudy({
          topicId: selected.id,
          focus,
          translation,
        });
        setStudy(result);
      } finally {
        setStudyLoading(false);
      }
    },
    [selected, translation]
  );

  return {
    query,
    setQuery,
    results,
    loading,
    selected,
    selectTopic,
    translation,
    setTranslation,
    study,
    studyLoading,
    runStudy,
  };
}