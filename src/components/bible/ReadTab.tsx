import { useState } from "react";
import { BookPicker } from "./BookPicker";
import { ChapterReader } from "./ChapterReader";
import { SwipeReader } from "./SwipeReader";
import { TranslationBar } from "./TranslationBar";
import { useBibleReader } from "../../hooks/useBibleReader";

export function ReadTab() {
  const {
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
    readingMode,
    setReadingMode,
    swipeIndex,
    setSwipeIndex,
  } = useBibleReader();

  const [pickerOpen, setPickerOpen] = useState(true);

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar: translation + reading mode */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TranslationBar value={translation} onChange={setTranslation} />

        <div className="flex items-center gap-1 rounded-lg border border-line bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
          <button
            onClick={() => setReadingMode("scroll")}
            className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
              readingMode === "scroll"
                ? "bg-gold text-black shadow-gold"
                : "text-ink-3 hover:text-black dark:hover:text-zinc-100"
            }`}
          >
            Scroll
          </button>
          <button
            onClick={() => setReadingMode("swipe")}
            className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
              readingMode === "swipe"
                ? "bg-gold text-black shadow-gold"
                : "text-ink-3 hover:text-black dark:hover:text-zinc-100"
            }`}
          >
            Swipe
          </button>
        </div>
      </div>

      {/* Book/chapter picker toggle */}
      <button
        onClick={() => setPickerOpen((v) => !v)}
        className="inline-flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3 text-left transition-colors hover:border-gold dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div>
          <div className="text-[13.5px] font-semibold text-black dark:text-zinc-100">
            {book ? `${book.name} ${chapter}` : "Choose a book"}
          </div>
          <div className="text-[11.5px] text-ink-4">
            {book ? `${book.chapters} chapters · ${translation}` : "Old & New Testament"}
          </div>
        </div>
        <span className="text-[11px] font-medium text-ink-4">
          {pickerOpen ? "Hide" : "Change"}
        </span>
      </button>

      {pickerOpen && (
        <BookPicker
          books={books}
          selected={book}
          chapter={chapter}
          onSelectBook={selectBook}
          onSelectChapter={(n) => {
            goToChapter(n);
            setPickerOpen(false);
          }}
        />
      )}

      {/* Reader — scroll or swipe */}
      {readingMode === "swipe" && data && !loading ? (
        <SwipeReader
          verses={data.verses}
          bookName={data.bookName}
          chapter={data.chapter}
          translation={translation}
          index={swipeIndex}
          onIndexChange={setSwipeIndex}
          onPrevChapter={prevChapter}
          onNextChapter={nextChapter}
          hasPrev={chapter > 1}
          hasNext={!!book && chapter < book.chapters}
        />
      ) : (
        <ChapterReader
          data={data}
          loading={loading}
          translation={translation}
          onPrev={prevChapter}
          onNext={nextChapter}
          hasPrev={chapter > 1}
          hasNext={!!book && chapter < book.chapters}
        />
      )}
    </div>
  );
}