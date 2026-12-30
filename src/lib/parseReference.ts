import { BOOK_NAMES } from "../services/endpoints";

// Full book name → book_id (derived from BOOK_NAMES + a couple of aliases)
const NAME_TO_ID: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  for (const [id, name] of Object.entries(BOOK_NAMES)) m[name.toLowerCase()] = id;
  m["psalm"] = "PSA";
  return m;
})();

export interface ParsedReference {
  bookId: string;
  chapter: number;
  verse: number;
  verseEnd?: number;
  label: string; // readable form, with book codes expanded to names
}

/** Parses "John 3:16-18" or the backend's code form "JHN 3:16-18". */
export function parseReference(ref: string): ParsedReference | null {
  const m = ref.trim().match(/^(.+?)\s+(\d+):(\d+)(?:\s*[-–]\s*(\d+))?$/);
  if (!m) return null;
  const book = m[1].trim();
  const code = book.toUpperCase();
  const isCode = code in BOOK_NAMES;
  const bookId = isCode ? code : NAME_TO_ID[book.toLowerCase()];
  if (!bookId) return null;
  return {
    bookId,
    chapter: Number(m[2]),
    verse: Number(m[3]),
    verseEnd: m[4] ? Number(m[4]) : undefined,
    label: isCode ? ref.trim().replace(book, BOOK_NAMES[code]) : ref.trim(),
  };
}
