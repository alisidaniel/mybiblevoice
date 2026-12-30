import { useEffect, useRef, useState } from "react";
import { Icon } from "../ui/Icon";
import type { Chapter } from "../../types/bibleReader";

interface Props {
  verses: Chapter["verses"];
  bookName: string;
  chapter: number;
  translation: string;
  index: number;
  onIndexChange: (n: number) => void;
  onPrevChapter: () => void;
  onNextChapter: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

const SWIPE_THRESHOLD = 60;   // px

export function SwipeReader({
  verses,
  bookName,
  chapter,
  translation,
  index,
  onIndexChange,
  onPrevChapter,
  onNextChapter,
  hasPrev,
  hasNext,
}: Props) {
  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);
  const [dragX, setDragX] = useState(0);

  const total = verses.length;
  const verse = verses[index];

  const go = (delta: number) => {
    const next = index + delta;
    if (next < 0) {
      if (hasPrev) onPrevChapter();
      return;
    }
    if (next >= total) {
      if (hasNext) onNextChapter();
      return;
    }
    onIndexChange(next);
  };

  // Touch
  const onTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    startY.current = e.touches[0].clientY;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (startX.current === null) return;
    const dx = e.touches[0].clientX - startX.current;
    const dy = startY.current !== null ? e.touches[0].clientY - startY.current : 0;
    // Ignore mostly-vertical drags (let the page scroll)
    if (Math.abs(dy) > Math.abs(dx)) return;
    setDragX(dx);
  };
  const onTouchEnd = () => {
    if (startX.current === null) return;
    const dx = dragX;
    startX.current = null;
    startY.current = null;
    setDragX(0);
    if (Math.abs(dx) > SWIPE_THRESHOLD) go(dx < 0 ? 1 : -1);
  };

  // Keyboard (←/→) when the swipe reader is on screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, total, hasPrev, hasNext]);

  if (!verse) return null;

  const atStart = index === 0 && !hasPrev;
  const atEnd = index === total - 1 && !hasNext;

  return (
    <div className="flex flex-col gap-4">
      {/* Header: chapter + progress */}
      <div className="flex items-center justify-between text-[12px] text-ink-4">
        <span className="font-medium text-black dark:text-zinc-100">
          {bookName} {chapter} · {translation}
        </span>
        <span className="tabular-nums">
          {index + 1} / {total}
        </span>
      </div>

      {/* The swipe card */}
      <div
        className="relative touch-pan-y select-none overflow-hidden rounded-[20px] border border-line bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="min-h-[260px] p-8 transition-transform duration-200 ease-out"
          style={{ transform: `translateX(${dragX * 0.35}px)` }}
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gold text-[13px] font-semibold text-black shadow-gold">
              {verse.number}
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-4">
              Verse
            </span>
          </div>
          <p className="font-serif text-[22px] leading-relaxed tracking-tight text-black dark:text-zinc-100">
            {verse.text}
          </p>
        </div>
      </div>

      {/* Swipe hint (mobile only) */}
      <div className="text-center text-[11px] text-ink-4 sm:hidden">
        Swipe left or right to move between verses
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => go(-1)}
          disabled={atStart}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink-2 transition-colors hover:border-gold disabled:opacity-30 dark:bg-zinc-900"
        >
          <Icon name="arrow-left" size={14} />
          Previous
        </button>

        {/* Dots */}
        <div className="flex flex-1 justify-center gap-1 px-2">
          {verses.map((_, i) => (
            <button
              key={i}
              onClick={() => onIndexChange(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-5 bg-gold" : "w-1.5 bg-line-2 dark:bg-zinc-700"
              }`}
              aria-label={`Go to verse ${i + 1}`}
            />
          ))}
        </div>

        <button
          onClick={() => go(1)}
          disabled={atEnd}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] font-medium text-ink-2 transition-colors hover:border-gold disabled:opacity-30 dark:bg-zinc-900"
        >
          Next
          <Icon name="arrow-right" size={14} />
        </button>
      </div>
    </div>
  );
}