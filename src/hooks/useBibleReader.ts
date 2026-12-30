import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { bibleReaderService } from "../services/bibleReaderService";
import { http } from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { Book, Chapter, ReaderTranslation } from "../types/bibleReader";

const MODE_KEY = "mybiblevoice:reading-mode";

export function useBibleReader() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  const [books, setBooks] = useState<Book[]>([]);
  const [book, setBook] = useState<Book | null>(null);
  const [chapter, setChapter] = useState(1);
  const [translation, setTranslation] = useState<ReaderTranslation>("KJV");
  const [data, setData] = useState<Chapter | null>(null);
  const [loading, setLoading] = useState(false);

  // Reading mode: "scroll" (default) or "swipe" — persisted across sessions.
  const [readingMode, setReadingModeState] = useState<"scroll" | "swipe">(
    () => {
      const saved = localStorage.getItem(MODE_KEY);
      return saved === "swipe" ? "swipe" : "scroll";
    }
  );
  const setReadingMode = useCallback((m: "scroll" | "swipe") => {
    setReadingModeState(m);
    try { localStorage.setItem(MODE_KEY, m); } catch { /* ignore */ }
  }, []);

  // Which verse is showing in swipe mode.
  const [swipeIndex, setSwipeIndex] = useState(0);

  // Load books once
  useEffect(() => {
    bibleReaderService.getBooks().then(setBooks).catch(() => setBooks([]));
  }, []);

  // Pre-select book/chapter from URL params on mount (or when books arrive)
  const [urlApplied, setUrlApplied] = useState(false);
  useEffect(() => {
    if (urlApplied || books.length === 0) return;
    const bookId = searchParams.get("book");
    const chapParam = searchParams.get("chapter");
    const verseParam = searchParams.get("verse");
    if (!bookId) {
      setUrlApplied(true);
      return;
    }
    const found = books.find((b) => b.id === bookId);
    if (found) {
      setBook(found);
      const n = chapParam ? Number(chapParam) : 1;
      setChapter(Math.max(1, Math.min(found.chapters, n || 1)));
      // If a verse param is present, remember it for after the chapter loads
      if (verseParam) {
        const v = Number(verseParam);
        if (!Number.isNaN(v) && v > 0) setPendingVerse(v);
      }
    }
    setUrlApplied(true);
  }, [books, searchParams, urlApplied]);

  // A verse number to jump to after the chapter data loads (from ?verse=).
  const [pendingVerse, setPendingVerse] = useState<number | null>(null);

  // Fetch the chapter when book/chapter/translation changes
  useEffect(() => {
    if (!book) {
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    bibleReaderService
      .getChapter(book.id, chapter, translation)
      .then((c) => {
        if (!cancelled) {
          setData(c);
          setSwipeIndex(0);        // reset swipe to the first verse on chapter change
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setData(null);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [book, chapter, translation]);

  // After the chapter loads, if a ?verse= param was set, jump swipeIndex to it.
  useEffect(() => {
    if (!data || pendingVerse === null) return;
    const idx = data.verses.findIndex((v) => v.number === pendingVerse);
    if (idx >= 0) {
      setSwipeIndex(idx);
      setReadingMode("swipe");    // a deep-link to a verse opens in swipe mode
    }
    setPendingVerse(null);
  }, [data, pendingVerse, setReadingMode]);

  // Record reading progress when a chapter loads (only when authenticated)
  useEffect(() => {
    if (!data || !book || !isAuthenticated) return;
    http
      .post("/api/me/reading-progress", {
        translation,
        book_id: book.id,
        chapter: data.chapter,
      })
      .catch(() => { /* silent */ });
  }, [book, data, translation, isAuthenticated]);

  // Keep the URL in sync with the current book/chapter (and verse in swipe mode)
  useEffect(() => {
    if (!book) return;
    const currentBook = searchParams.get("book");
    const currentChap = searchParams.get("chapter");
    const currentVerse = searchParams.get("verse");
    const wantVerse = readingMode === "swipe" && data
      ? String(data.verses[swipeIndex]?.number ?? "")
      : "";
    if (
      currentBook === book.id &&
      currentChap === String(chapter) &&
      (currentVerse ?? "") === wantVerse
    ) return;
    const next = new URLSearchParams(searchParams);
    next.set("book", book.id);
    next.set("chapter", String(chapter));
    if (wantVerse) next.set("verse", wantVerse);
    else next.delete("verse");
    setSearchParams(next, { replace: true });
  }, [book, chapter, readingMode, swipeIndex, data, searchParams, setSearchParams]);

  const selectBook = useCallback((b: Book) => {
    setBook(b);
    setChapter(1);
    setSwipeIndex(0);
  }, []);

  const goToChapter = useCallback(
    (n: number) => {
      if (!book) return;
      setChapter(Math.max(1, Math.min(book.chapters, n)));
      setSwipeIndex(0);
    },
    [book]
  );

  const prevChapter = useCallback(() => {
    if (chapter > 1) setChapter(chapter - 1);
  }, [chapter]);

  const nextChapter = useCallback(() => {
    if (book && chapter < book.chapters) setChapter(chapter + 1);
  }, [book, chapter]);

  return {
    books,
    book,
    chapter,
    translation,
    setTranslation,
    data,
    loading,
    selectBook,
    goToChapter,
    prevChapter,
    nextChapter,
    // #3 additions
    readingMode,
    setReadingMode,
    swipeIndex,
    setSwipeIndex,
  };
}