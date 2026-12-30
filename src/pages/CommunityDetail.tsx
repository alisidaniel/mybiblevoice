import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { communityApi } from "../services/endpoints";
import { CommentList } from "../components/community/CommentList";
import { Icon } from "../components/ui/Icon";
import { useApp } from "../context/AppContext";
import NotFound from "./NotFound";
import type { CommunityPick } from "../types";
import { useRequireAuth } from "../hooks/useRequireAuth";

interface ApiComment {
  id: string;
  pick_id: string;
  parent_id: string | null;
  author: { initials: string; name: string; handle: string };
  body: string;
  posted_at: string;
  likes: number;
}

export default function CommunityDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { deletePick, user } = useApp();
  const requireAuth = useRequireAuth();

  const [pick, setPick] = useState<CommunityPick | null>(null);
  const [thread, setThread] = useState<ApiComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [reacted, setReacted] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    Promise.all([communityApi.get(id), communityApi.comments(id)])
      .then(([p, c]) => {
        if (cancelled) return;
        setPick(p);
        setThread(c as ApiComment[]);
      })
      .catch(() => { if (!cancelled) setNotFound(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const isUserPick = useMemo(
    () => pick ? pick.user.handle === `@${user.email.split("@")[0]}` : false,
    [pick, user.email]
  );

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-64 animate-pulse rounded-xl bg-zinc-100" />
        <div className="h-32 animate-pulse rounded-xl bg-zinc-100" />
      </div>
    );
  }

  if (notFound || !pick) return <NotFound />;

  const handleReact = async () => {
    if (!requireAuth()) return;
    try {
      const updated = await communityApi.react(pick.id);
      setPick(updated);
      setReacted((v) => !v);
    } catch { /* ignore */ }
  };

  const handleAdd = async (body: string, parentId: string | null) => {
    if (!requireAuth()) return;
    const c = await communityApi.addComment(pick.id, body, parentId);
    setThread((prev) => [...prev, c as ApiComment]);
  };

  const handleShare = () => {
    setShared(true);
    setTimeout(() => setShared(false), 1500);
  };

  const mappedComments = thread.map((c) => ({
    id: c.id,
    pickId: c.pick_id,
    parentId: c.parent_id,
    author: c.author,
    body: c.body,
    postedAt: c.posted_at,
    likes: c.likes,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <Icon name="arrow-left" size={14} />
          Back
        </button>
        {isUserPick && (
          <button
            onClick={() => {
              if (window.confirm("Delete this pick?")) {
                deletePick(pick.id);
                navigate("/community");
              }
            }}
            className="text-[12.5px] font-medium text-zinc-400 transition-colors hover:text-red-600"
          >
            Delete
          </button>
        )}
      </div>

      <article className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-zinc-200 text-[13px] font-bold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
            {pick.user.initials}
          </span>
          <div>
            <div className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
              {pick.user.name}
            </div>
            <div className="text-[12px] text-zinc-400">
              {pick.user.handle} ·{" "}
              {new Date(pick.postedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </div>
          </div>
          <span className="ml-auto rounded-full border border-zinc-200 px-2.5 py-1 text-[10.5px] font-medium capitalize text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            {pick.topic}
          </span>
        </div>

        <p className="mb-5 text-[15.5px] leading-relaxed text-zinc-800 dark:text-zinc-200">
          {pick.content}
        </p>

        {pick.reference && (
          <div className="mb-5 rounded-lg border-l-2 border-zinc-300 bg-zinc-50 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-950">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {pick.reference}
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 border-t border-zinc-100 pt-4 text-[13px] dark:border-zinc-800">
          <button
            onClick={handleReact}
            className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
              reacted
                ? "text-zinc-900 dark:text-zinc-100"
                : "text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            <Icon name="heart" size={14} className={reacted ? "fill-current" : ""} />
            {pick.reactions}
          </button>
          <span className="inline-flex items-center gap-1.5 text-zinc-400">
            <Icon name="journal" size={14} />
            {thread.length}
          </span>
          <button
            onClick={handleShare}
            className="ml-auto inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <Icon name={shared ? "check" : "share"} size={13} />
            {shared ? "Copied" : "Share"}
          </button>
        </div>
      </article>

      <CommentList comments={mappedComments} onAdd={(body, parentId) => handleAdd(body, parentId)} />
    </div>
  );
}