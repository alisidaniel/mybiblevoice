import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Icon } from "../components/ui/Icon";
import { storiesApi } from "../services/endpoints";
import NotFound from "./NotFound";
import type { Story } from "../types";

export default function StoryDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    storiesApi
      .detail(id)
      .then((s) => { if (!cancelled) setStory(s); })
      .catch(() => { if (!cancelled) setNotFound(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-64 animate-pulse rounded-[24px] bg-paper-2" />
        <div className="h-96 animate-pulse rounded-[14px] bg-paper-2" />
      </div>
    );
  }

  if (notFound || !story) return <NotFound />;

  return (
    <div className="flex min-w-0 flex-col gap-6 [overflow-wrap:anywhere]">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-3 transition-colors hover:text-black"
      >
        <Icon name="arrow-left" size={14} />
        Back
      </button>

      {/* Hero */}
      <div
        className={`relative overflow-hidden rounded-[24px] bg-gradient-to-br ${story.gradientClass} p-6 text-white sm:p-10`}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -left-1/5 -top-1/2 h-[160%] w-4/5 opacity-60"
          style={{ background: "radial-gradient(circle, rgba(229,185,79,0.08) 0%, transparent 60%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.02) 1px, transparent 1px)",
            backgroundSize: "3px 3px",
          }}
        />
        <div className="relative">
          <span className="mb-4 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-gold">
            <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
            {story.testament === "OT" ? "Old Testament" : "New Testament"} · {story.reference}
          </span>
          <h1 className="mb-4 font-serif text-[28px] sm:text-[36px] leading-tight tracking-tight text-white">
            {story.title}
          </h1>
          <p className="max-w-2xl text-[15px] leading-relaxed text-white/70">
            {story.summary}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {story.tags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/70"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Body card */}
      <div className="rounded-[14px] border border-line bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-6 flex items-center gap-3 text-[12px] text-ink-4">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="book" size={13} />
            {story.readTimeMinutes} min read
          </span>
        </div>

        <div className="space-y-5">
          {story.body.map((para, i) => (
            <p
              key={i}
              className={`text-[15px] leading-relaxed ${
                i === 0
                  ? "border-l-2 border-gold pl-4 font-serif text-[17px] italic leading-loose text-ink-2"
                  : "text-ink-2 dark:text-zinc-300"
              }`}
            >
              {para}
            </p>
          ))}
        </div>

        <div className="mt-10 border-t border-line pt-6">
          <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gold-ink">
            <Icon name="star" size={13} />
            Reflection
          </div>
          <p className="text-[14.5px] leading-relaxed text-ink-2">
            What is this story stirring in you? Consider what it reveals about
            God's character — and what it invites you to trust Him for today.
          </p>
        </div>
      </div>
    </div>
  );
}