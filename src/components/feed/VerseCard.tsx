import { useEffect, useRef, useState } from "react";
import { Icon } from "../ui/Icon";
import type { Verse } from "../../types";
import { renderVerseImage } from "../../lib/verseImage";

interface VerseCardProps {
  verse: Verse;
  amenActive?: boolean;
  savedActive?: boolean;
  publicMode?: boolean;
  onAmen?: () => void;
  onSave?: () => void;
  onShare?: (result: "shared" | "copied" | "failed") => void;
}


function shareText(verse: Verse): string {
  const text = typeof verse?.text === "string" ? verse.text.trim() : "";
  const ref = typeof verse?.reference === "string" ? verse.reference.trim() : "";
  const trans = typeof verse?.translation === "string" ? verse.translation.trim() : "";

  if (!text && !ref) {
    return "MyBibleVoice — verse of the day";
  }

  const quote = text ? `"${text}"` : "";
  const refPart = ref ? ` — ${ref}` : "";
  const transPart = trans ? ` (${trans})` : "";
  return `${quote}${refPart}${transPart}\n\n— MyBibleVoice`.trim();
}

function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

async function doShare(verse: Verse): Promise<"shared" | "copied" | "failed"> {
  const text = shareText(verse);
  const title = "MyBibleVoice";

  // ── MOBILE: share the IMAGE via the native share sheet ────────────────
  if (isMobileDevice() && typeof navigator !== "undefined" && "share" in navigator) {
    try {
      // Generate the branded verse image and share it as a file.
      const blob = await renderVerseImage(verse);
      const file = new File([blob], "verse.png", { type: "image/png" });

      if ("canShare" in navigator && navigator.canShare({ files: [file] })) {
        await navigator.share({ title, text, files: [file] });
        return "shared";
      }
      // Device can't share files — share the text instead.
      await navigator.share({ title, text });
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // user dismissed the share sheet — fall through to clipboard
      }
      // other error — fall through
    }
  }

  // ── DESKTOP (and mobile fallback): copy the TEXT to the clipboard ─────
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return "copied";
    } catch {
      /* fall through to legacy */
    }
  }

  // Legacy fallback for older browsers / non-secure contexts.
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok ? "copied" : "failed";
  } catch {
    return "failed";
  }
}

export function VerseCard({
  verse,
  amenActive,
  savedActive,
  publicMode,
  onAmen,
  onSave,
  onShare,
}: VerseCardProps) {
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, [verse.id]);

  const handleListen = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utter = new SpeechSynthesisUtterance(`${verse.text}. ${verse.reference}.`);
    utter.lang = "en-US";
    utter.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang === "en-US" && /google|samantha|alex/i.test(v.name)) ??
      voices.find((v) => v.lang.startsWith("en"));
    if (preferred) utter.voice = preferred;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    utteranceRef.current = utter;
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  const handleShare = async () => {
    const result = await doShare(verse);
    onShare?.(result);
  };

  return (
    <section className="relative w-full min-w-0 overflow-hidden rounded-[24px] bg-black p-8 pb-6 text-white shadow-2xl sm:p-14 sm:pb-8">
      {/* gold glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-1/5 -top-1/2 h-[160%] w-4/5 opacity-60"
        style={{ background: "radial-gradient(circle, rgba(229,185,79,0.08) 0%, transparent 60%)" }}
      />
      {/* dot grain */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.02) 1px, transparent 1px)", backgroundSize: "3px 3px" }}
      />

      <div className="relative mb-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-gold">
          <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
          Verse of the Day
        </span>
        <div className="flex gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              className={`h-[3px] w-4 rounded-sm ${
                i < verse.position ? "bg-gold shadow-gold-lg" : "bg-white/15"
              }`}
            />
          ))}
        </div>
      </div>

      <p className="relative mb-8 font-serif text-[26px] leading-tight tracking-tight text-white [overflow-wrap:anywhere] sm:text-[34px]">
        "{renderEmphasis(verse.text, verse.emphasis)}"
      </p>

      <div className="relative mb-8 flex flex-wrap items-center gap-2.5 text-[13px] text-white/55 [overflow-wrap:anywhere] sm:mb-10">
        <strong className="font-medium text-white">{verse.reference}</strong>
        <span className="h-[3px] w-[3px] rounded-full bg-gold" />
        <span>{verse.translation}</span>
      </div>

      <div className="relative flex flex-wrap gap-1.5 border-t border-white/[0.08] pt-6">
        <Reaction
          icon={speaking ? "pause" : "play"}
          label={speaking ? "Stop" : "Listen"}
          onClick={handleListen}
          active={speaking}
        />
        {!publicMode && <Reaction icon="heart" label="Amen" onClick={onAmen} active={amenActive} />}
        {!publicMode && (
          <Reaction
            icon="bookmark"
            label={savedActive ? "Saved" : "Save"}
            onClick={onSave}
            active={savedActive}
          />
        )}
        <Reaction icon="share" label="Share" onClick={handleShare} />
      </div>
    </section>
  );
}

function renderEmphasis(text: string, emphasis?: string) {
  if (!emphasis) return text;
  const parts = text.split(emphasis);
  if (parts.length < 2) return text;
  return (
    <>
      {parts[0]}
      <em className="italic text-gold">{emphasis}</em>
      {parts.slice(1).join(emphasis)}
    </>
  );
}

interface ReactionProps {
  icon: Parameters<typeof Icon>[0]["name"];
  label: string;
  active?: boolean;
  onClick?: () => void;
}

function Reaction({ icon, label, active, onClick }: ReactionProps) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-all ${
        active
          ? "border-gold bg-gold text-black shadow-gold-lg"
          : "border-white/[0.08] bg-white/5 text-white/65 hover:border-white/[0.18] hover:bg-white/10 hover:text-white"
      }`}
    >
      <Icon name={icon} size={13} />
      {label}
    </button>
  );
}