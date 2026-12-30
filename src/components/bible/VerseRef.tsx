import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { parseReference } from "../../lib/parseReference";
import { bibleApi } from "../../services/endpoints";
import { Icon } from "../ui/Icon";

interface Props {
  reference: string;          // e.g. "Psalm 46:10", "1 Samuel 17", "John 3:16-18"
  translation?: string;       // default "BSB"
  className?: string;
}

export function VerseRef({ reference, translation = "BSB", className }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLSpanElement>(null);
  const pointerType = useRef("");
  const navigate = useNavigate();

  const parsed = parseReference(reference);
  const label = parsed?.label ?? reference;

  const load = async () => {
    if (!parsed || text !== null) return;
    setLoading(true);
    try {
      const v = await bibleApi.verse(parsed.bookId, parsed.chapter, parsed.verse, translation);
      setText(v.text);
    } catch {
      setText("");   // mark as attempted so we don't refetch
    }
    setLoading(false);
  };

  const cancelHide = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const show = () => {
    cancelHide();
    load();
    setOpen(true);
  };
  const hide = () => {
    cancelHide();
    closeTimer.current = setTimeout(() => setOpen(false), 180);
  };

  // Close on outside tap/click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!rootRef.current?.contains(target) && !popRef.current?.contains(target)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The popover is portalled to <body> so cards with overflow-hidden can't clip
  // it. Place it next to the reference, kept inside the viewport.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const anchor = rootRef.current?.getBoundingClientRect();
      const pop = popRef.current;
      if (!anchor || !pop) return;
      const margin = 12;
      const navHeight = 64;
      const maxLeft = document.documentElement.clientWidth - pop.offsetWidth - margin;
      const above = anchor.top - pop.offsetHeight - 8;
      pop.style.left = `${Math.max(margin, Math.min(anchor.left, maxLeft))}px`;
      pop.style.top = `${above >= navHeight ? above : anchor.bottom + 8}px`;
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, loading, text]);

  // Clean up the hide timer on unmount
  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  // Unparseable reference — render as plain text (no popover)
  if (!parsed) {
    return <span className={className}>{reference}</span>;
  }

  const goToBible = () => {
    setOpen(false);
    navigate(
      `/bible?book=${parsed.bookId}&chapter=${parsed.chapter}&verse=${parsed.verse}`
    );
    window.scrollTo(0, 0);
  };

  return (
    <span ref={rootRef} className={`relative inline-block ${className ?? ""}`}>
      <button
        type="button"
        aria-expanded={open}
        onPointerDown={(e) => { pointerType.current = e.pointerType; }}
        // Touch screens emulate hover, so hover only applies to a real mouse.
        onPointerEnter={(e) => { if (e.pointerType === "mouse") show(); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") hide(); }}
        onClick={(e) => {
          const tapped = e.detail > 0 && pointerType.current !== "mouse";
          if (tapped && open) setOpen(false);
          else show();
          // Keyboard users: move into the popover, which lives at the end of <body>.
          if (e.detail === 0) {
            requestAnimationFrame(() => popRef.current?.querySelector("button")?.focus());
          }
        }}
        className="inline font-medium text-black underline decoration-gold/70 underline-offset-2 transition-colors hover:decoration-gold dark:text-zinc-100"
      >
        {label}
      </button>

      {open && createPortal(
        <span
          ref={popRef}
          role="dialog"
          aria-label={label}
          className="fixed z-[120] block w-72 max-w-[calc(100vw-24px)] rounded-xl border border-line bg-white p-3 text-left shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
          onPointerEnter={cancelHide}
          onPointerLeave={(e) => { if (e.pointerType === "mouse") hide(); }}
        >
          {loading && (
            <span className="block space-y-2">
              <span className="block h-3 w-5/6 animate-pulse rounded bg-paper-2" />
              <span className="block h-3 w-2/3 animate-pulse rounded bg-paper-2" />
            </span>
          )}
          {!loading && text && (
            <span className="block font-serif text-[14px] italic leading-snug text-black dark:text-zinc-100">
              "{text}"
            </span>
          )}
          {!loading && text === "" && (
            <span className="block text-[12px] text-ink-4">
              Couldn't load this verse.
            </span>
          )}
          <span className="mt-2 block text-[10.5px] text-ink-4">
            {label} · {translation}
          </span>
          <span className="mt-2.5 block">
            <button
              type="button"
              onClick={goToBible}
              className="inline-flex items-center gap-1 rounded-md bg-gold px-2.5 py-1 text-[11.5px] font-semibold text-black shadow-gold"
            >
              <Icon name="book" size={11} />
              Read in Bible
            </button>
          </span>
        </span>,
        document.body
      )}
    </span>
  );
}