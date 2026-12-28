import { useEffect, useState } from "react";
import { verseApi } from "../services/endpoints";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import type { Verse, WhyReason } from "../types";

interface VerseOfDayResponse {
  verse: Verse;
  why: WhyReason;
}

export function useVerse() {
  const { preferences } = useApp();
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState<VerseOfDayResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const translation = preferences?.translation ?? "BSB";
    const call = isAuthenticated
      ? verseApi.daily(translation)
      : verseApi.publicDaily(translation);

    call
      .then((verse) => {
        if (cancelled) return;
        setData({
          verse,
          why: {
            summary:
              "Selected for today. Sign up to save verses, track your streak, and get personalized reflections.",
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
  }, [preferences?.translation, isAuthenticated]);

  return { data, loading, error };
}