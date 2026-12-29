import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { bibleTopicService } from "../services/bibleTopicService";
import { Icon } from "../components/ui/Icon";
import type { BibleTopic } from "../types/bible";

export default function TopicDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [topic, setTopic] = useState<BibleTopic | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    bibleTopicService.search("").then((all) => {
      if (cancelled) return;
      const match = all.find((t) => t.id === slug);
      setTopic(match ?? null);
      setLoading(false);
    }).catch(() => { if (!cancelled) { setTopic(null); setLoading(false); } });
    return () => { cancelled = true; };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-paper dark:bg-zinc-950">
        <div className="mx-auto max-w-[720px] px-5 py-14">
          <div className="h-10 w-40 animate-pulse rounded bg-paper-2" />
          <div className="mt-6 h-64 animate-pulse rounded-[14px] bg-paper-2" />
        </div>
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="min-h-screen bg-paper dark:bg-zinc-950">
        <div className="mx-auto max-w-[720px] px-5 py-14 text-center">
          <p className="text-[14px] text-ink-3">Topic not found.</p>
          <Link to="/topics" className="mt-4 inline-block text-[13px] font-medium text-black underline">
            Browse all topics
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper dark:bg-zinc-950">
      <div className="mx-auto max-w-[720px] px-5 py-10 sm:py-14">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-[12px] text-ink-4" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-black">Home</Link>
          <span>/</span>
          <Link to="/topics" className="hover:text-black">Topics</Link>
          <span>/</span>
          <span className="text-ink-2">{topic.title}</span>
        </nav>

        <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-ink">
          <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
          Bible topic
        </div>
        <h1 className="font-serif text-[34px] leading-tight tracking-tight text-black dark:text-zinc-100">
          {topic.title}
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-2 dark:text-zinc-300">
          {topic.summary}
        </p>

        {topic.verses.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 inline-flex items-center gap-2 text-[13px] font-semibold tracking-tight text-black dark:text-zinc-100">
              <span aria-hidden className="h-3.5 w-1 rounded-sm bg-gold" />
              Key verses on {topic.title.toLowerCase()}
            </h2>
            <div className="flex flex-col gap-2.5">
              {topic.verses.map((v) => (
                <blockquote
                  key={v.id}
                  className="rounded-[14px] border border-line bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <p className="mb-2 font-serif text-[16px] italic leading-snug text-black dark:text-zinc-100">
                    "{v.text}"
                  </p>
                  <cite className="text-[12px] not-italic text-ink-3">
                    {v.reference} · {v.translation}
                  </cite>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <div className="mt-10 rounded-[14px] border border-line bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-2 font-serif text-[20px] leading-tight tracking-tight text-black dark:text-zinc-100">
            Go deeper on {topic.title.toLowerCase()}
          </h2>
          <p className="mb-4 text-[13.5px] leading-relaxed text-ink-2 dark:text-zinc-300">
            Sign up free to get a daily verse, AI-powered studies on this topic,
            and guided reading plans.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              to="/signup"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-[13.5px] font-medium text-black shadow-gold transition-opacity hover:opacity-90"
            >
              Create a free account
              <Icon name="arrow-right" size={14} />
            </Link>
            <Link
              to="/topics"
              className="inline-flex items-center justify-center rounded-lg border border-line bg-white px-5 py-2.5 text-[13.5px] font-medium text-ink-2 transition-colors hover:border-gold dark:bg-zinc-900"
            >
              Browse all topics
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-[12.5px] text-ink-4">
          <Link to="/" className="hover:text-black hover:underline">Home</Link>
          <Link to="/faq" className="hover:text-black hover:underline">FAQ</Link>
          <Link to="/terms" className="hover:text-black hover:underline">Terms</Link>
          <Link to="/privacy" className="hover:text-black hover:underline">Privacy</Link>
        </div>
      </div>
    </div>
  );
}