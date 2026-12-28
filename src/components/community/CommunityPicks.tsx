import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { communityApi } from "../../services/endpoints";
import { useApp } from "../../context/AppContext";
import { Icon } from "../ui/Icon";
import type { CommunityPick } from "../../types";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

interface Props {
  limit?: number;
  showComposer?: boolean;
  onNavigate?: () => void;
}

export function CommunityPicks({
  limit = 4,
  showComposer = true,
  onNavigate,
}: Props) {
  const { userPicks } = useApp();
  const navigate = useNavigate();
  const [feed, setFeed] = useState<CommunityPick[]>([]);
  const [loading, setLoading] = useState(true);
  const [reacted, setReacted] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    communityApi
      .feed("popular")
      .then((rows) => { if (!cancelled) setFeed(rows); })
      .catch(() => { if (!cancelled) setFeed([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [userPicks.length]);

  const go = (path: string) => {
    onNavigate?.();
    navigate(path);
  };

  const allPicks = useMemo<CommunityPick[]>(() => {
    const byId = new Map<string, CommunityPick>();
    for (const p of feed) byId.set(p.id, p);
    for (const p of userPicks) byId.set(p.id, p);
    return [...byId.values()].sort((a, b) =>
      a.postedAt < b.postedAt ? 1 : -1
    );
  }, [feed, userPicks]);

  const visible = allPicks.slice(0, limit);

  return (
    <div className="flex flex-col gap-3">
      {showComposer && (
        <button
          onClick={() => go("/community/new")}
          className="flex w-full items-center gap-3 rounded-[14px] border border-line bg-white p-3 text-left transition-all hover:border-gold dark:border-zinc-800 dark:bg-zinc-900"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-black text-[11px] font-bold text-white">
            S
          </span>
          <span className="text-[12.5px] text-ink-4">
            Share what you're reading…
          </span>
          <Icon name="plus" size={13} className="ml-auto text-ink-4" />
        </button>
      )}

      <div className="rounded-[14px] border border-line bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-[10.5px] font-semibold uppercase tracking-widest text-ink-4">
            Community picks
          </div>
          <button
            onClick={() => go("/community")}
            className="text-[10.5px] font-medium text-ink-4 hover:text-black dark:hover:text-zinc-100"
          >
            See all →
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-lg bg-paper-2" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line p-6 text-center text-[12px] text-ink-4">
            Nothing in the community yet.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {visible.map((pick) => (
              <PickCard
                key={pick.id}
                pick={pick}
                reacted={!!reacted[pick.id]}
                onReact={() =>
                  setReacted((r) => ({ ...r, [pick.id]: !r[pick.id] }))
                }
                onOpen={() => go(`/community/${pick.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PickCard({
  pick,
  reacted,
  onReact,
  onOpen,
}: {
  pick: CommunityPick;
  reacted: boolean;
  onReact: () => void;
  onOpen: () => void;
}) {
  const reactions = pick.reactions + (reacted ? 1 : 0);

  return (
    <article
      onClick={onOpen}
      className="cursor-pointer border-b border-line pb-3 transition-colors last:border-none last:pb-0 hover:bg-paper/60"
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-paper-2 text-[10px] font-bold text-ink-2">
          {pick.user.initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11.5px]">
            <span className="font-medium text-black dark:text-zinc-100">
              {pick.user.name}
            </span>
            <span className="text-ink-4">·</span>
            <span className="text-ink-4">{timeAgo(pick.postedAt)}</span>
          </div>
        </div>
        <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-medium capitalize text-ink-3">
          {pick.topic}
        </span>
      </div>

      <p className="mb-2 text-[12.5px] leading-relaxed text-ink-2">
        {pick.content}
      </p>

      <div className="mb-2 flex items-center gap-2 text-[11px]">
        <span className="font-medium text-black dark:text-zinc-100">
          {pick.reference}
        </span>
      </div>

      <div className="flex items-center gap-3 text-[11px] text-ink-4">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onReact();
          }}
          className={`inline-flex items-center gap-1 transition-colors ${
            reacted ? "text-gold" : "hover:text-black dark:hover:text-zinc-100"
          }`}
        >
          <Icon name="heart" size={11} className={reacted ? "fill-current" : ""} />
          {reactions}
        </button>
        <span className="inline-flex items-center gap-1">
          <Icon name="journal" size={11} />
          {pick.comments}
        </span>
        <button
          onClick={(e) => e.stopPropagation()}
          className="ml-auto inline-flex items-center gap-1 transition-colors hover:text-black dark:hover:text-zinc-100"
        >
          <Icon name="share" size={11} />
        </button>
      </div>
    </article>
  );
}