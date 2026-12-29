import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { storiesApi } from "../services/endpoints";
import { Icon } from "../components/ui/Icon";
import type { Story } from "../types";

export default function StoriesPublic() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    storiesApi.list()
      .then((rows) => { if (!cancelled) setStories(rows); })
      .catch(() => { if (!cancelled) setStories([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="min-h-screen bg-paper dark:bg-zinc-950">
      <div className="mx-auto max-w-[720px] px-5 py-10 sm:py-14">
        <nav className="mb-6 flex items-center gap-2 text-[12px] text-ink-4" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <span className="text-ink-2">Stories</span>
        </nav>

        <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-ink">
          <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
          Bible stories
        </div>
        <h1 className="font-serif text-[34px] leading-tight tracking-tight text-black dark:text-zinc-100">
          Stories of Scripture
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-2 dark:text-zinc-300">
          The great stories of the Bible — creation, the exodus, David, the
          prophets, Jesus, and the early church — with summaries and context.
        </p>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-[14px] bg-paper-2" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {stories.map((s) => (
              <Link
                key={s.id}
                to={`/stories/${s.id}`}
                className="group overflow-hidden rounded-[14px] border border-line bg-white transition-all hover:-translate-y-px hover:border-gold hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-start gap-3 p-5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold text-black shadow-gold">
                    <Icon name="book" size={16} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-serif text-[17px] leading-tight tracking-tight text-black dark:text-zinc-100">
                      {s.title}
                    </h2>
                    <div className="mt-1 text-[11.5px] text-ink-4">
                      {s.reference} · {s.readTimeMinutes} min read
                    </div>
                    <p className="mt-2 text-[13px] leading-relaxed text-ink-2 dark:text-zinc-300">
                      {s.summary}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}