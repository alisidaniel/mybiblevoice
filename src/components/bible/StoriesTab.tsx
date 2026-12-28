import { useEffect, useMemo, useState } from "react";
import { StoryCard } from "../stories/StoryCard";
import { Badge } from "../ui/Badge";
import { SemanticSearch } from "../search/SemanticSearch";
import { storiesApi } from "../../services/endpoints";
import type { Story, Testament } from "../../types";

export function StoriesTab() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [testament, setTestament] = useState<Testament | "all">("all");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    storiesApi
      .list()
      .then((rows) => { if (!cancelled) setStories(rows); })
      .catch(() => { if (!cancelled) setStories([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const allTags = useMemo(
    () => Array.from(new Set(stories.flatMap((s) => s.tags))).sort(),
    [stories]
  );

  const filtered = useMemo(
    () =>
      stories.filter((s) => {
        if (testament !== "all" && s.testament !== testament) return false;
        if (activeTag && !s.tags.includes(activeTag)) return false;
        return true;
      }),
    [stories, testament, activeTag]
  );

  return (
    <div className="flex flex-col gap-6">
      <SemanticSearch />

      {/* Testament filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-4">
          <span className="h-3.5 w-1 rounded-sm bg-gold" aria-hidden />
          Testament
        </span>
        <div className="flex gap-1.5">
          {(["all", "OT", "NT"] as const).map((t) => (
            <Badge key={t} active={testament === t} onClick={() => setTestament(t)}>
              {t === "all" ? "All" : t === "OT" ? "Old" : "New"}
            </Badge>
          ))}
        </div>
      </div>

      {/* Theme filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-4">
          <span className="h-3.5 w-1 rounded-sm bg-gold" aria-hidden />
          Theme
        </span>
        <div className="flex flex-wrap gap-1.5">
          <Badge active={activeTag === null} onClick={() => setActiveTag(null)}>
            All
          </Badge>
          {allTags.map((tag) => (
            <Badge key={tag} active={activeTag === tag} onClick={() => setActiveTag(tag)}>
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-[14px] bg-paper-2" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-line p-12 text-center">
          <p className="text-[13.5px] text-ink-4">No stories match these filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filtered.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      )}
    </div>
  );
}