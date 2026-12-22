import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { bibleReaderService } from "../services/bibleReaderService";
import { http } from "../services/api";
import type { Book, Chapter, ReaderTranslation } from "../types/bibleReader";

export function useBibleReader() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [books, setBooks] = useState<Book[]>([]);
  const [book, setBook] = useState<Book | null>(null);
  const [chapter, setChapter] = useState(1);
  const [translation, setTranslation] = useState<ReaderTranslation>("KJV");
  const [data, setData] = useState<Chapter | null>(null);
  const [loading, setLoading] = useState(false);

  // Load books once
  useEffect(() => {
    bibleReaderService.getBooks().then(setBooks).catch(() => setBooks([]));
  }, []);

  // Pre-select book/chapter from URL params on mount (or when books arrive)
  // Runs once per books load — handles deep links like /bible?book=GEN&chapter=1
  const [urlApplied, setUrlApplied] = useState(false);
  useEffect(() => {
    if (urlApplied || books.length === 0) return;
    const bookId = searchParams.get("book");
    const chapParam = searchParams.get("chapter");
    if (!bookId) {
      setUrlApplied(true);
      return;
    }
    const found = books.find((b) => b.id === bookId);
    if (found) {
      setBook(found);
      const n = chapParam ? Number(chapParam) : 1;
      setChapter(Math.max(1, Math.min(found.chapters, n || 1)));
    }
    setUrlApplied(true);
  }, [books, searchParams, urlApplied]);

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

  // Record reading progress when a chapter loads
  useEffect(() => {
    if (!data || !book) return;
    http
      .post("/api/me/reading-progress", {
        translation,
        book_id: book.id,
        chapter: data.chapter,
      })
      .catch(() => {
        // Silent — progress tracking shouldn't block reading
      });
  }, [book, data, translation]);

  // Keep the URL in sync with the current book/chapter (so refresh / share links work)
  useEffect(() => {
    if (!book) return;
    const currentBook = searchParams.get("book");
    const currentChap = searchParams.get("chapter");
    if (currentBook === book.id && currentChap === String(chapter)) return;
    const next = new URLSearchParams(searchParams);
    next.set("book", book.id);
    next.set("chapter", String(chapter));
    setSearchParams(next, { replace: true });
  }, [book, chapter, searchParams, setSearchParams]);

  const selectBook = useCallback((b: Book) => {
    setBook(b);
    setChapter(1);
  }, []);

  const goToChapter = useCallback(
    (n: number) => {
      if (!book) return;
      setChapter(Math.max(1, Math.min(book.chapters, n)));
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
  };
}