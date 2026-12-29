import { useEffect, useState } from "react";
import { plansApi } from "../../services/endpoints";
import { Icon } from "../ui/Icon";

interface Props {
  slug: string;
  planTitle: string;
  open: boolean;
  onClose: () => void;
}

export function InviteFriend({ slug, planTitle, open, onClose }: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    setCopied(false);
    plansApi.createInvite(slug)
      .then((res) => { setUrl(res.url); setCode(res.code); })
      .catch(() => setError("Could not create an invite link"))
      .finally(() => setLoading(false));
  }, [open, slug]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const copy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const nativeShare = async () => {
    if (!url) return;
    const text = `Read "${planTitle}" with me on MyBibleVoice — ${url}`;
    if ("share" in navigator) {
      try {
        await navigator.share({ title: planTitle, text, url });
        return;
      } catch { /* fall through */ }
    }
    copy();
  };

  const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 pb-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <div className="mb-1 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-widest text-gold-ink">
              <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
              Read together
            </div>
            <h2 className="font-serif text-[22px] leading-tight tracking-tight text-black dark:text-zinc-100">
              Invite a friend
            </h2>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-ink-4 hover:bg-paper-2 hover:text-black dark:hover:bg-zinc-800"
            aria-label="Close"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        <p className="mb-4 text-[13.5px] leading-relaxed text-ink-2 dark:text-zinc-300">
          Share this link. When your friend joins, you'll both see each other's
          progress on <strong className="text-black dark:text-zinc-100">{planTitle}</strong>.
        </p>

        {loading && (
          <div className="mb-4 h-12 animate-pulse rounded-lg bg-paper-2" />
        )}

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700">
            {error}
          </div>
        )}

        {url && (
          <>
            {/* Invite link box */}
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950">
              <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-2">
                {url}
              </span>
              <button
                onClick={copy}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-md bg-gold px-2.5 py-1.5 text-[11.5px] font-semibold text-black shadow-gold"
              >
                {copied ? (
                  <>
                    <Icon name="check" size={12} />
                    Copied
                  </>
                ) : (
                  "Copy"
                )}
              </button>
            </div>

            {code && (
              <div className="mb-4 text-center text-[11.5px] text-ink-4">
                Or share code: <span className="font-mono font-semibold tracking-wider text-ink-2">{code}</span>
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              {isMobile && "share" in navigator && (
                <button
                  onClick={nativeShare}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-[13px] font-medium text-black shadow-gold"
                >
                  <Icon name="share" size={14} />
                  Share
                </button>
              )}
              <button
                onClick={onClose}
                className="inline-flex flex-1 items-center justify-center rounded-lg border border-line bg-white px-4 py-2.5 text-[13px] font-medium text-ink-2 hover:border-gold dark:bg-zinc-900"
              >
                Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}