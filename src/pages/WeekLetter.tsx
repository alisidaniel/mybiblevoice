import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { studiesApi } from "../services/endpoints";

interface WeeklyLetter {
  title: string;
  body: string;
  weekStart: string;
  weekEnd: string;
  verses: Array<{ reference: string; text: string }>;
  moods: string[];
  savedCount: number;
}

function mapResponse(r: {
  title: string; body: string; week_start: string; week_end: string;
  verses: Array<{ reference: string; text: string }>;
  moods: string[]; saved_count: number;
}): WeeklyLetter {
  return {
    title: r.title,
    body: r.body,
    weekStart: r.week_start,
    weekEnd: r.week_end,
    verses: r.verses,
    moods: r.moods,
    savedCount: r.saved_count,
  };
}

export default function WeekLetter() {
  const [letter, setLetter] = useState<WeeklyLetter | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    studiesApi
      .weeklyLetter()
      .then((r) => { if (!cancelled) setLetter(mapResponse(r)); })
      .catch(() => { if (!cancelled) setLetter(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const regenerate = async () => {
    setGenerating(true);
    try {
      const r = await studiesApi.weeklyLetter();
      setLetter(mapResponse(r));
    } finally {
      setGenerating(false);
    }
  };

  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-10 w-64 animate-pulse rounded bg-zinc-100" />
        <div className="h-64 animate-pulse rounded-xl bg-zinc-100" />
      </div>
    );
  }

  if (!letter) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="font-serif text-[30px] leading-tight tracking-tight text-zinc-900 dark:text-zinc-100">
          Weekly letter
        </h1>
        <div className="rounded-xl border border-dashed border-zinc-300 p-12 text-center text-[13.5px] text-zinc-400">
          Could not load your weekly letter. Try again later.
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-zinc-400">
            Weekly letter · {fmt(letter.weekStart)} – {fmt(letter.weekEnd)}
          </div>
          <h1 className="font-serif text-[30px] leading-tight tracking-tight text-zinc-900 dark:text-zinc-100">
            {letter.title}
          </h1>
        </div>
        <button
          onClick={regenerate}
          disabled={generating}
          className="shrink-0 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-[12.5px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
        >
          {generating ? "Writing…" : "Regenerate"}
        </button>
      </div>

      <article className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="whitespace-pre-line font-serif text-[17px] leading-loose tracking-tight text-zinc-800 dark:text-zinc-200">
          {letter.body}
        </p>

        {letter.verses.length > 0 && (
          <div className="mt-8 border-t border-zinc-100 pt-6 dark:border-zinc-800">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Verses this week
            </div>
            <ul className="space-y-3">
              {letter.verses.map((v) => (
                <li key={v.reference} className="flex gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-900 dark:bg-zinc-100" />
                  <div>
                    <div className="text-[13px] font-medium text-zinc-900 dark:text-zinc-100">
                      {v.reference}
                    </div>
                    <div className="mt-0.5 font-serif text-[14.5px] italic text-zinc-500 dark:text-zinc-400">
                      "{v.text}"
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-6 dark:border-zinc-800">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Moods
          </span>
          {letter.moods.length === 0 ? (
            <span className="text-[12px] text-zinc-400">No moods recorded</span>
          ) : (
            letter.moods.map((m) => (
              <span
                key={m}
                className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11.5px] font-medium capitalize text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
              >
                {m}
              </span>
            ))
          )}
          <span className="ml-auto inline-flex items-center gap-1.5 text-[11.5px] text-zinc-400">
            <Icon name="bookmark" size={12} />
            {letter.savedCount} saved
          </span>
        </div>
      </article>

      <div className="rounded-xl border border-dashed border-zinc-300 p-5 text-[12.5px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        This letter was composed from your activity in the last 7 days. It uses
        your saved verses, journal moods, and topic choices to shape the tone.
      </div>
    </div>
  );
}