import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { bibleTopicService } from "../services/bibleTopicService";
import { Icon } from "../components/ui/Icon";
import type { BibleTopic } from "../types/bible";

export default function TopicsPublic() {
  const [topics, setTopics] = useState<BibleTopic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    bibleTopicService.search("")
      .then((all) => { if (!cancelled) setTopics(all); })
      .catch(() => { if (!cancelled) setTopics([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="min-h-screen bg-paper dark:bg-zinc-950">
      <div className="mx-auto max-w-[720px] px-5 py-10 sm:py-14">
        <nav className="mb-6 flex items-center gap-2 text-[12px] text-ink-4" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <span className="text-ink-2">Topics</span>
        </nav>

        <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-ink">
          <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
          Bible topics
        </div>
        <h1 className="font-serif text-[34px] leading-tight tracking-tight text-black dark:text-zinc-100">
          Explore Scripture by topic
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-2 dark:text-zinc-300">
          What does the Bible say about anxiety, grace, purpose, grief? Pick a
          topic to see key verses and go deeper with an AI-powered study.
        </p>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-[14px] bg-paper-2" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {topics.map((t) => (
              <Link
                key={t.id}
                to={`/topics/${t.id}`}
                className="group rounded-[14px] border border-line bg-white p-5 transition-all hover:-translate-y-px hover:border-gold hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="mb-2 flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-gold text-black shadow-gold">
                    <Icon name={t.icon} size={16} />
                  </span>
                  <h2 className="font-serif text-[17px] leading-tight tracking-tight text-black dark:text-zinc-100">
                    {t.title}
                  </h2>
                </div>
                <p className="text-[13px] leading-relaxed text-ink-2 dark:text-zinc-300">
                  {t.summary}
                </p>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-10 rounded-[14px] border border-line bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-2 font-serif text-[20px] leading-tight tracking-tight text-black dark:text-zinc-100">
            Want a study on any topic?
          </h2>
          <p className="mb-4 text-[13.5px] leading-relaxed text-ink-2 dark:text-zinc-300">
            Sign up free to generate AI-powered studies on any theme you're
            facing — grounded in Scripture.
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-[13.5px] font-medium text-black shadow-gold transition-opacity hover:opacity-90"
          >
            Create a free account
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}