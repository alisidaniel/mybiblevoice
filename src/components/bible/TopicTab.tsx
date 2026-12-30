// import { useEffect, useState } from "react";
import { TopicSearch } from "./TopicSearch";
import { TopicCard } from "./TopicCard";
import { VersePicker } from "./VersePicker";
import { DeepStudyPanel } from "./DeepStudyPanel";
import { useBibleTopic } from "../../hooks/useBibleTopic";
// import { studiesApi } from "../../services/endpoints";
import { useRequireAuth } from "../../hooks/useRequireAuth";
import { Icon } from "../ui/Icon";

export function TopicTab() {
  const {
    query,
    setQuery,
    results,
    loading,
    selected,
    selectTopic,
    translation,
    setTranslation,
    study,
    studyLoading,
    runStudy,
  } = useBibleTopic();
  const requireAuth = useRequireAuth();

  // Credits UI disabled for now — studies run without gating.
  // (State kept so re-enabling is just un-commenting the checks below.)
  // const [credits, setCredits] = useState<number | null>(null);

  // useEffect(() => {
  //   let cancelled = false;
  //   studiesApi
  //     .quota()
  //     .then((q) => { if (!cancelled) setCredits(q.balance); })
  //     .catch(() => { if (!cancelled) setCredits(0); });
  //   return () => { cancelled = true; };
  // }, []);

  const handleStudy = async (focus: "context" | "connections" | "application" | "all") => {

     if (!requireAuth()) return; 
    // ── Credit gating disabled ──────────────────────────────────────
    // if (credits === null || credits < 5) {
    //   alert("Not enough credits. Visit Billing to purchase more.");
    //   return;
    // }
    // setCredits((c) => (c === null ? null : c - 5));

    try {
      await runStudy(focus);
      // Re-fetch balance after the study to sync (in case it was cached/free)
      // studiesApi.quota().then((q) => setCredits(q.balance)).catch(() => {});
    } catch {
      // runStudy's own error handling shows the message
      // studiesApi.quota().then((q) => setCredits(q.balance)).catch(() => {});
    }
  };

  if (!selected) {
    return (
      <div className="flex flex-col gap-6">
        <TopicSearch value={query} onChange={setQuery} loading={loading} />

        {loading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-[14px] border border-line bg-white dark:border-zinc-800 dark:bg-zinc-900"
              />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-[14px] border border-dashed border-line p-12 text-center text-[13.5px] text-ink-4">
            No topics found for "{query}". Try "grace" or "Psalm 46".
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {results.map((topic) => (
              <TopicCard key={topic.id} topic={topic} onSelect={selectTopic} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <button
        onClick={() => selectTopic(null as never)}
        className="inline-flex items-center gap-1.5 self-start text-[12.5px] font-medium text-ink-3 transition-colors hover:text-black dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <Icon name="arrow-left" size={14} />
        All topics
      </button>

      {/* Topic header */}
      <div className="relative overflow-hidden rounded-[14px] border border-line bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-gold to-gold-soft"
        />
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-gold text-black shadow-gold">
            <Icon name={selected.icon} size={16} />
          </span>
          <div>
            <h2 className="font-serif text-[20px] leading-tight tracking-tight text-black dark:text-zinc-100">
              {selected.title}
            </h2>
            <div className="text-[11.5px] text-ink-4">
              {study ? `${study.verseRefs.length} verses` : "Tap a study below to explore"}
            </div>
          </div>
        </div>
        <p className="text-[14px] leading-relaxed text-ink-2 dark:text-zinc-300">
          {selected.summary}
        </p>
      </div>

      {/* Key verses — only if the topic has any (catalog returns [] until populated) */}
      {selected.verses.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-tight text-black dark:text-zinc-100">
              <span aria-hidden className="h-3.5 w-1 rounded-sm bg-gold" />
              Key verses
            </h3>
            <VersePicker value={translation} onChange={setTranslation} />
          </div>
          <div className="flex flex-col gap-2.5">
            {selected.verses.map((v) => (
              <div
                key={v.id}
                className="rounded-[14px] border border-line bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <p className="mb-2 font-serif text-[16px] leading-snug tracking-tight text-black dark:text-zinc-100">
                  "{v.text}"
                </p>
                <div className="flex items-center gap-2 text-[11.5px] text-ink-3 dark:text-zinc-400">
                  <span className="font-medium text-black dark:text-zinc-100">
                    {v.reference}
                  </span>
                  <span className="h-0.5 w-0.5 rounded-full bg-gold" />
                  <span>{translation}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <DeepStudyPanel
        subjectType="topic"
        subjectTitle={selected.title}
        study={study}
        loading={studyLoading}
        onGenerate={handleStudy}
      />
    </div>
  );
}