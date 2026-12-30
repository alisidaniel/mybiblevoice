import { useEffect, useState } from "react";
import { Icon } from "../ui/Icon";
import { useApp } from "../../context/AppContext";
import { useAuth } from "../../context/AuthContext";
import { GuestActions } from "./GuestActions";
import { CommunityPicks } from "../community/CommunityPicks";
import { useStreak } from "../../hooks/useStreak";
import { useT } from "../../i18n/I18nContext";
import { useReadingProgress } from "../../hooks/useReadingProgress";
import { bibleApi } from "../../services/endpoints";

/** Book chapter-count lookup: "ROM" -> 16, "JAS" -> 5, etc. */
function useBookChapterCounts() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    let cancelled = false;
    bibleApi
      .books("BSB")
      .then((rows) => {
        if (cancelled) return;
        const map: Record<string, number> = {};
        for (const b of rows) map[b.book_id] = b.chapter_count;
        setCounts(map);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  return counts;
}

export function StreakCard() {
  const streak = useStreak();
  const t = useT();

  return (
    <div
      data-tour="streak-card"
      className="relative overflow-hidden rounded-[14px] border-2 border-gold bg-white p-4"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full"
        style={{ background: "radial-gradient(circle, #F4E4B8 0%, transparent 70%)" }}
      />

      <div className="relative mb-3 flex items-center justify-between">
        <span className="text-[10.5px] font-semibold uppercase tracking-widest text-gold-ink">
          {t("rail.streak")}
        </span>
        <Icon name="flame" size={14} className="text-gold" />
      </div>

      <div className="relative font-serif text-[38px] leading-none tracking-tight text-black">
        {streak.count}
      </div>

      <div
        className={`relative mt-1 text-[11.5px] ${
          streak.status === "active"
            ? "text-sage"
            : streak.status === "at-risk"
              ? "text-amber-600"
              : streak.status === "frozen"
                ? "text-sky-600"
                : streak.status === "broken"
                  ? "text-rose-600"
                  : "text-ink-3"
        }`}
      >
        {streak.label}
      </div>

      {streak.status === "active" && (
        <div className="relative mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2 py-1 text-[10.5px] font-semibold text-sage">
          <span className="h-[5px] w-[5px] rounded-full bg-sage" />
          Active today
        </div>
      )}

      {streak.longestStreak > 0 && (
        <div className="relative mt-3 border-t border-line pt-2.5 text-[10.5px] text-ink-4">
          Longest: {streak.longestStreak} · Total: {streak.totalActiveDays}
        </div>
      )}
    </div>
  );
}

export function RightRailContent({ onNavigate }: { onNavigate?: () => void } = {}) {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex flex-col gap-3">
      {isAuthenticated && <MemberCards />}
      <CommunityPicks onNavigate={onNavigate} showComposer={isAuthenticated} />
    </div>
  );
}

/** Streak, topics and reading history — only meaningful with an account. */
function MemberCards() {
  const { topics } = useApp();
  const { items } = useReadingProgress();
  const chapterCounts = useBookChapterCounts();

  // Collapse reading_progress rows into one entry per book:
  //   { book_id, book_name, read, total, last_read_at }
  const bookProgress = (() => {
    const byBook = new Map<string, { book_id: string; book_name: string; read: number; total: number; last_read_at: string }>();
    for (const it of items) {
      const existing = byBook.get(it.book_id);
      if (existing) {
        existing.read += 1;
        if (it.last_read_at > existing.last_read_at) existing.last_read_at = it.last_read_at;
      } else {
        byBook.set(it.book_id, {
          book_id: it.book_id,
          book_name: it.book_name,
          read: 1,
          total: chapterCounts[it.book_id] ?? 0,
          last_read_at: it.last_read_at,
        });
      }
    }
    return [...byBook.values()].sort((a, b) =>
      a.last_read_at < b.last_read_at ? 1 : -1
    );
  })();

  return (
    <>
      <StreakCard />

      <div className="rounded-[14px] border border-line bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-3 text-[10.5px] font-semibold uppercase tracking-widest text-ink-4">
          Your topics
        </div>
        {topics.length === 0 ? (
          <div className="text-[12px] text-ink-4">No topics yet.</div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {topics.map((t) => (
              <span
                key={t.id}
                className={`rounded-full px-2.5 py-1 text-[11.5px] transition-colors ${
                  t.active
                    ? "bg-gold font-semibold text-black"
                    : "bg-paper-2 text-ink-2 hover:border hover:border-gold"
                }`}
              >
                {t.label}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-[14px] border border-line bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-3 text-[10.5px] font-semibold uppercase tracking-widest text-ink-4">
          Continue reading
        </div>
        {bookProgress.length === 0 ? (
          <div className="text-[12px] text-ink-4">No reading history yet.</div>
        ) : (
          bookProgress.slice(0, 3).map((item, i, arr) => {
            const done = item.total > 0 && item.read >= item.total;
            const pct = item.total > 0 ? Math.round((item.read / item.total) * 100) : 0;
            return (
              <a
                key={item.book_id}
                href={`/bible?book=${item.book_id}&chapter=${item.read + 1}`}
                className={`relative block cursor-pointer py-2 text-[13px] text-ink-2 transition-colors hover:text-black ${
                  i < arr.length - 1 ? "border-b border-line" : ""
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-medium text-black">{item.book_name}</span>
                  {done ? (
                    <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-sage">
                      <Icon name="check" size={10} />
                      Done
                    </span>
                  ) : (
                    <span className="ml-auto text-[11px] tabular-nums text-ink-4">
                      {item.read} / {item.total || "?"}
                    </span>
                  )}
                </div>
                {/* gold progress bar */}
                {!done && item.total > 0 && (
                  <div className="mt-1.5 h-[2px] w-full overflow-hidden rounded-full bg-paper-2">
                    <div
                      className="h-full rounded-full bg-gold shadow-gold"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}
              </a>
            );
          })
        )}
      </div>
    </>
  );
}

export function RightRail() {
  const { isAuthenticated } = useAuth();

  return (
    <aside className="sticky top-[92px] hidden flex-col gap-3 lg:flex">
      {!isAuthenticated && (
        <div className="rounded-[14px] border-2 border-gold bg-white p-4 dark:bg-zinc-900">
          <p className="mb-3 text-[12.5px] leading-relaxed text-ink-2 dark:text-zinc-300">
            Create a free account to save verses, track your streak and follow reading plans.
          </p>
          <GuestActions />
        </div>
      )}
      <RightRailContent />
    </aside>
  );
}