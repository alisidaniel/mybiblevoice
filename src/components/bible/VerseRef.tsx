import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { bibleApi, BOOK_NAMES } from "../../services/endpoints";
import { Icon } from "../ui/Icon";

interface Props {
  reference: string;          // e.g. "Psalm 46:10", "1 Samuel 17", "John 3:16-18"
  translation?: string;       // default "BSB"
  className?: string;
}

// Full book name → book_id (derived from BOOK_NAMES + a couple of aliases)
const NAME_TO_ID: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  for (const [id, name] of Object.entries(BOOK_NAMES)) m[name.toLowerCase()] = id;
  m["psalm"] = "PSA";
  return m;
})();

interface Parsed {
  book: string;
  bookId: string;
  chapter: number;
  verse: number;
  verseEnd?: number;
}

function parseRef(ref: string): Parsed | null {
  // "Book Name 12:3" or "Book Name 12:3-5"
  const m = ref.trim().match(/^(.+?)\s+(\d+):(\d+)(?:\s*[-–]\s*(\d+))?$/);
  if (!m) return null;
  const book = m[1].trim();
  const bookId = NAME_TO_ID[book.toLowerCase()];
  if (!bookId) return null;
  return {
    book,
    bookId,
    chapter: Number(m[2]),
    verse: Number(m[3]),
    verseEnd: m[4] ? Number(m[4]) : undefined,
  };
}

export function VerseRef({ reference, translation = "BSB", className }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLSpanElement>(null);
  const navigate = useNavigate();

  const parsed = parseRef(reference);

  const load = async () => {
    if (!parsed || text !== null) return;
    setLoading(true);
    try {
      const v = await bibleApi.verse(parsed.bookId, parsed.chapter, parsed.verse, translation);
      setText(v.text);
    } catch {
      setText("");   // mark as attempted so we don't refetch
    }
    setLoading(false);
  };

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    load();
    setOpen(true);
  };
  const hide = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 180);
  };

  // Close on outside tap/click
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("touchstart", onDoc);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("touchstart", onDoc);
    };
  }, [open]);

  // Clean up the hide timer on unmount
  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  // Unparseable reference — render as plain text (no popover)
  if (!parsed) {
    return <span className={className}>{reference}</span>;
  }

  const goToBible = () => {
    setOpen(false);
    navigate(
      `/bible?book=${parsed.bookId}&chapter=${parsed.chapter}&verse=${parsed.verse}`
    );
  };

  return (
    <span ref={rootRef} className={`relative inline-block ${className ?? ""}`}>
      <button
        type="button"
        onClick={show}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className="inline font-medium text-black underline decoration-gold/70 underline-offset-2 transition-colors hover:decoration-gold dark:text-zinc-100"
      >
        {reference}
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-0 z-50 mb-2 block w-72 max-w-[85vw] rounded-xl border border-line bg-white p-3 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
          onMouseEnter={() => { if (closeTimer.current) clearTimeout(closeTimer.current); }}
          onMouseLeave={hide}
        >
          {loading && (
            <span className="block space-y-2">
              <span className="block h-3 w-5/6 animate-pulse rounded bg-paper-2" />
              <span className="block h-3 w-2/3 animate-pulse rounded bg-paper-2" />
            </span>
          )}
          {!loading && text && (
            <span className="block font-serif text-[14px] italic leading-snug text-black dark:text-zinc-100">
              "{text}"
            </span>
          )}
          {!loading && text === "" && (
            <span className="block text-[12px] text-ink-4">
              Couldn't load this verse.
            </span>
          )}
          <span className="mt-2 block text-[10.5px] text-ink-4">
            {reference} · {translation}
          </span>
          <span className="mt-2.5 block">
            <button
              type="button"
              onClick={goToBible}
              className="inline-flex items-center gap-1 rounded-md bg-gold px-2.5 py-1 text-[11.5px] font-semibold text-black shadow-gold"
            >
              <Icon name="book" size={11} />
              Read in Bible
            </button>
          </span>
        </span>
      )}
    </span>
  );
}