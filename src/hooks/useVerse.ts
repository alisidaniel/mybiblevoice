import { useEffect, useState } from "react";
import { verseApi } from "../services/endpoints";
import { useApp } from "../context/AppContext";
import type { Verse, WhyReason } from "../types";

interface VerseOfDayResponse {
  verse: Verse;
  why: WhyReason;
}

export function useVerse() {
  const { preferences } = useApp();
  const [data, setData] = useState<VerseOfDayResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const translation = preferences?.translation ?? "BSB";
    verseApi.daily(translation)
      .then((verse) => {
        if (cancelled) return;
        setData({
          verse,
          why: {
            summary:
              "Selected for today from your daily reading. Return tomorrow for the next verse.",
            emphasisWords: [],
            linkLabel: "Read the reasoning",
            linkHref: "#",
          },
        });
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load verse");
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [preferences?.translation]);

  return { data, loading, error };
}