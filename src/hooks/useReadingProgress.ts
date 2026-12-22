import { useEffect, useState } from "react";
import { http } from "../services/api";

export interface ReadingProgressItem {
  translation: string;
  book_id: string;
  chapter: number;
  book_name: string;
  last_read_at: string;
}

export function useReadingProgress() {
  const [items, setItems] = useState<ReadingProgressItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    http.get<ReadingProgressItem[]>("/api/me/reading-progress")
      .then((rows) => { if (!cancelled) setItems(rows); })
      .catch(() => { if (!cancelled) setItems([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return { items, loading };
}