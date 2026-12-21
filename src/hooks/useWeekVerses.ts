import { useCallback, useEffect, useState } from "react";
import { verseApi } from "../services/endpoints";
import { useApp } from "../context/AppContext";

export interface WeekVerse {
  id: string;
  day: string;
  text: string;
  reference: string;
  translation: string;
  completed: boolean;
}

export function useWeekVerses() {
  const { preferences } = useApp();
  const [data, setData] = useState<WeekVerse[]>([]);
  const [loading, setLoading] = useState(true);

  const translation = preferences?.translation ?? "BSB";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await verseApi.week(translation);
      setData(
        rows.map((r) => ({
          id: r.id,
          day: r.day,
          text: r.verse.text,
          reference: r.verse.reference,
          translation: r.verse.translation,
          completed: r.completed,
        }))
      );
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [translation]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleRead = useCallback(
    async (day: string, currentlyCompleted: boolean) => {
      // optimistic
      setData((prev) =>
        prev.map((v) => (v.day === day ? { ...v, completed: !currentlyCompleted } : v))
      );
      try {
        if (currentlyCompleted) {
          await verseApi.unmarkRead(day);
        } else {
          await verseApi.markRead(translation, day);
        }
      } catch {
        // revert on failure
        setData((prev) =>
          prev.map((v) =>
            v.day === day ? { ...v, completed: currentlyCompleted } : v
          )
        );
      }
    },
    [translation]
  );

  return { data, loading, toggleRead, refresh: load };
}