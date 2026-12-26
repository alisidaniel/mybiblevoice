import { useEffect, useState } from "react";
import type { Book } from "../../types/bibleReader";

interface Props {
  books: Book[];
  selected: Book | null;
  chapter: number;
  onSelectBook: (b: Book) => void;
  onSelectChapter: (n: number) => void;
}

export function BookPicker({
  books,
  selected,
  chapter,
  onSelectBook,
  onSelectChapter,
}: Props) {
  const [testament, setTestament] = useState<"OT" | "NT">("OT");
  const [modalBook, setModalBook] = useState<Book | null>(null);

  const filtered = books.filter((b) => b.testament === testament);

  // Close on Escape
  useEffect(() => {
    if (!modalBook) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalBook(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalBook]);

  return (
    <div className="flex flex-col gap-4">
      {/* Testament toggle */}
      <div className="flex gap-1 border-b border-zinc-200 dark:border-zinc-800">
        {(["OT", "NT"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTestament(t)}
            className={`-mb-px border-b-2 px-4 py-2 text-[12.5px] font-medium transition-colors ${
              testament === t
                ? "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {t === "OT" ? "Old Testament" : "New Testament"}
          </button>
        ))}
      </div>

      {/* Book grid — clicking a book opens the chapter modal */}
      <div className="grid max-h-64 grid-cols-3 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-4">
        {filtered.map((b) => (
          <button
            key={b.id}
            onClick={() => {
              onSelectBook(b);
              setModalBook(b);
            }}
            className={`rounded-lg border px-2 py-2 text-[12px] font-medium transition-colors ${
              selected?.id === b.id
                ? "border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            }`}
          >
            {b.name}
          </button>
        ))}
      </div>

      {/* Chapter picker modal */}
      {modalBook && (
        <div
          className="fixed inset-0 z-[130] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6"
          onClick={() => setModalBook(null)}
        >
          <div
            className="flex max-h-[80vh] w-full max-w-md flex-col rounded-t-2xl bg-white shadow-2xl supports-[height:100dvh]:max-h-[80dvh] sm:rounded-2xl dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div>
                <div className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
                  {modalBook.name}
                </div>
                <div className="text-[11.5px] text-zinc-400">
                  {modalBook.chapters} chapter{modalBook.chapters === 1 ? "" : "s"}
                </div>
              </div>
              <button
                onClick={() => setModalBook(null)}
                className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="min-h-0 overflow-y-auto p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
                {Array.from({ length: modalBook.chapters }, (_, i) => i + 1).map(
                  (n) => (
                    <button
                      key={n}
                      onClick={() => {
                        onSelectChapter(n);
                        setModalBook(null);
                      }}
                      className={`grid aspect-square place-items-center rounded-lg text-[13px] font-medium transition-colors ${
                        chapter === n && selected?.id === modalBook.id
                          ? "bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                      }`}
                    >
                      {n}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}