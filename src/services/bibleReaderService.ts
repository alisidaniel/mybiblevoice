// src/services/bibleReaderService.ts
import { bibleApi } from "./endpoints";
import type { Book, Chapter, ReaderTranslation } from "../types/bibleReader";

interface BackendBook {
  book_id: string;
  name: string;
  testament: string;
  chapter_count: number;
  sort_order: number;
}

interface BackendChapter {
  book_id: string;
  book_name: string;
  chapter: number;
  translation: string;
  verses: Array<{ number: number; text: string; book_id: string | null; chapter: number | null }>;
}

export const bibleReaderService = {
  async getBooks(translation: ReaderTranslation = "KJV"): Promise<Book[]> {
    const rows = await bibleApi.books(translation);
    return rows.map((b: BackendBook) => ({
      id: b.book_id,
      name: b.name,
      testament: (b.testament === "OT" ? "OT" : "NT"),
      chapters: b.chapter_count,
      sortOrder: b.sort_order,
    }));
  },

  async getChapter(
    bookId: string,
    chapter: number,
    translation: ReaderTranslation
  ): Promise<Chapter> {
    const c: BackendChapter = await bibleApi.chapter(bookId, chapter, translation);
    return {
      bookId: c.book_id,
      bookName: c.book_name,
      chapter: c.chapter,
      translation: c.translation as ReaderTranslation,
      verses: c.verses.map((v) => ({
        number: v.number,
        text: v.text.replace(/^¶\s*/, ""),
      })),
    };
  },
};