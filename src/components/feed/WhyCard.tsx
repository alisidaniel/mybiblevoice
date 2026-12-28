import { Icon } from "../ui/Icon";
import type { WhyReason } from "../../types";

interface WhyCardProps {
  reason: WhyReason;
}

export function WhyCard({ reason }: WhyCardProps) {
  return (
    <section className="relative overflow-hidden rounded-[14px] border border-line bg-white px-5 py-5 pl-6 shadow-sm">
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-gold to-gold-soft"
      />
      <div className="mb-2.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gold-ink">
        <Icon name="star" size={13} />
        Why this verse today
      </div>
      <p className="mb-3.5 text-[14.5px] leading-relaxed text-ink-2">
        {highlightEmphasis(reason.summary, reason.emphasisWords)}
      </p>
      <a
        href={reason.linkHref}
        className="inline-flex items-center gap-1 border-b border-gold pb-px text-[13px] font-medium text-black transition-colors hover:border-black"
      >
        {reason.linkLabel} →
      </a>
    </section>
  );
}

function highlightEmphasis(text: string, words: string[]) {
  if (!words.length) return text;
  const pattern = new RegExp(`(${words.map(escape).join("|")})`, "gi");
  const parts = text.split(pattern);
  return parts.map((part, i) =>
    words.some((w) => w.toLowerCase() === part.toLowerCase()) ? (
      <strong key={i} className="font-semibold text-black">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}