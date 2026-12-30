import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { plansApi, bookName } from "../services/endpoints";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { useRequireAuth } from "../hooks/useRequireAuth";
import { SpeakButton } from "../components/audio/SpeakButton";
import { Icon } from "../components/ui/Icon";
import NotFound from "./NotFound";
import type { ReadingPlan } from "../types/plans";
import { InviteFriend } from "../components/plans/InviteFriend";
import { VerseRef } from "../components/bible/VerseRef";

const GRADIENTS = [
  "from-[#1E1E1E] to-[#0A0A0A]",
  "from-[#2E2E2E] to-[#141414]",
  "from-[#3A3A3A] to-[#1A1A1A]",
];

interface Partner {
  user_id: string;
  first_name: string;
  avatar_initials: string;
  completed_days: number[];
  current_day: number;
  status: "in_progress" | "completed";
}

export default function PlanDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inviteCode = searchParams.get("invite");
  const { getPlanProgress, startPlan, completePlanDay, resetPlan } = useApp();
  const { isAuthenticated } = useAuth();
  const requireAuth = useRequireAuth();

  const [plan, setPlan] = useState<ReadingPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [partners, setPartners] = useState<Partner[]>([]);

  // Load the plan detail
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    plansApi
      .detail(id)
      .then((detail) => {
        if (cancelled) return;
        setPlan({
          id: detail.slug,
          title: detail.title,
          subtitle: detail.description,
          durationDays: detail.duration_days,
          theme: (detail.topics || "").split(",")[0] || "faith",
          gradientClass: GRADIENTS[Math.abs(detail.slug.length) % GRADIENTS.length],
          days: detail.days.map((d) => ({
            day: d.day_number,
            title: d.title,
            reference: `${bookName(d.book_id)} ${d.chapter}:${d.verse_start ?? 1}`,
            verse: d.verse_text,
            reflection: d.prompt,
          })),
        });
      })
      .catch(() => { if (!cancelled) setNotFound(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  // Load partners — only when authenticated (the endpoint is optional-auth;
  // logged-out users get an empty list).
  useEffect(() => {
    if (!id || !isAuthenticated) {
      setPartners([]);
      return;
    }
    let cancelled = false;
    plansApi
      .partners(id)
      .then((rows) => { if (!cancelled) setPartners(rows); })
      .catch(() => { if (!cancelled) setPartners([]); });
    return () => { cancelled = true; };
  }, [id, isAuthenticated]);

  // Auto-join when a friend opens a shared invite link (?invite=CODE).
  // Only fires when authenticated — a logged-out visitor with the link is
  // sent to /login (with the full path+search preserved by RequireAuth),
  // lands back here, and the join runs then.
  useEffect(() => {
    if (!inviteCode || !id || !isAuthenticated) return;
    let cancelled = false;
    plansApi
      .joinInvite(inviteCode)
      .then(() => {
        if (cancelled) return;
        plansApi
          .partners(id)
          .then((rows) => { if (!cancelled) setPartners(rows); })
          .catch(() => {});
        const next = new URLSearchParams(searchParams);
        next.delete("invite");
        const qs = next.toString();
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${qs ? `?${qs}` : ""}`
        );
      })
      .catch(() => { /* invalid/expired code — ignore */ });
    return () => { cancelled = true; };
  }, [inviteCode, id, isAuthenticated, searchParams]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-64 animate-pulse rounded-[24px] bg-paper-2" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-[14px] bg-paper-2" />
        ))}
      </div>
    );
  }

  if (notFound || !plan) return <NotFound />;

  const progress = getPlanProgress(plan.id);
  const completed = progress?.completedDays ?? [];
  const status = progress?.status ?? null;
  const allDone = status === "completed" || completed.length >= plan.durationDays;
  const inProgress = status === "in_progress" && !allDone;
  const nextDay = allDone
    ? null
    : Array.from({ length: plan.durationDays }, (_, i) => i + 1).find(
        (d) => !completed.includes(d)
      ) ?? null;
  const pct = Math.round((completed.length / plan.durationDays) * 100);

  // Auth-gated handlers — redirect to login if not signed in.
  const onStart = () => {
    if (!requireAuth()) return;
    startPlan(plan.id);
  };
  const onCompleteDay = (day: number) => {
    if (!requireAuth()) return;
    completePlanDay(plan.id, day);
  };
  const onInvite = () => {
    if (!requireAuth()) return;
    setInviteOpen(true);
  };
  const onReset = () => {
    if (!requireAuth()) return;
    if (window.confirm("Reset progress for this plan?")) {
      resetPlan(plan.id);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-3 transition-colors hover:text-black dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <Icon name="arrow-left" size={14} />
          Back
        </button>
        <div className="flex items-center gap-3">
          {progress && (
            <button
              onClick={onInvite}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold bg-white px-3 py-1.5 text-[12px] font-medium text-gold-ink transition-colors hover:bg-gold hover:text-black dark:bg-zinc-900"
            >
              <Icon name="share" size={13} />
              Invite a friend
            </button>
          )}
          {inProgress && (
            <button
              onClick={onReset}
              className="text-[12.5px] font-medium text-ink-4 transition-colors hover:text-red-600"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Hero */}
      <div
        className={`relative overflow-hidden rounded-[24px] bg-gradient-to-br ${plan.gradientClass} p-8 text-white sm:p-10`}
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
          <span className="mb-3 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-gold">
            <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
            {plan.durationDays}-day plan · {plan.theme}
          </span>
          <h1 className="mb-3 font-serif text-[32px] leading-tight tracking-tight sm:text-[36px]">
            {plan.title}
          </h1>
          <p className="max-w-2xl text-[14.5px] leading-relaxed text-white/70">
            {plan.subtitle}
          </p>

          {!progress ? (
            <button
              onClick={onStart}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-[13.5px] font-medium text-black shadow-gold transition-opacity hover:opacity-90"
            >
              Start this plan
              <Icon name="arrow-right" size={14} />
            </button>
          ) : allDone ? (
            <div className="mt-6">
              <div className="mb-2 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-white">
                  <Icon name="check" size={11} />
                  Completed
                </span>
                <span className="text-[12px] text-white/60">
                  {plan.durationDays} of {plan.durationDays} days
                </span>
              </div>
              <div className="mb-3 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-white/15">
                <div className="h-full w-full rounded-full bg-sage" />
              </div>
              <button
                onClick={onStart}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-white/10"
              >
                Start again
              </button>
            </div>
          ) : (
            <div className="mt-6">
              <div className="mb-2 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-black">
                  In progress
                </span>
              </div>
              <div className="mb-2 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gold shadow-gold-lg transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="text-[12px] text-white/60">
                {completed.length} of {plan.durationDays} days completed · {pct}%
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Partners widget */}
      {partners.length > 0 && (
        <div className="rounded-[14px] border border-line bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-3 text-[10.5px] font-semibold uppercase tracking-widest text-ink-4">
            Reading with you
          </div>
          <div className="flex flex-col gap-2">
            {partners.map((p) => (
              <div key={p.user_id} className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-black text-[11px] font-bold text-white">
                  {p.avatar_initials}
                </span>
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-black dark:text-zinc-100">
                  {p.first_name}
                </span>
                {p.status === "completed" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2 py-0.5 text-[10.5px] font-semibold text-sage">
                    <Icon name="check" size={10} />
                    Completed
                  </span>
                ) : (
                  <span className="text-[11.5px] tabular-nums text-ink-4">
                    {p.completed_days.length}/{plan.durationDays} days
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Days */}
      <div className="flex flex-col gap-2.5">
        {plan.days.map((d) => {
          const done = completed.includes(d.day);
          const isNext = nextDay === d.day;
          return (
            <article
              key={d.day}
              className={`relative overflow-hidden rounded-[14px] border bg-white p-5 transition-all dark:bg-zinc-900 ${
                done
                  ? "border-line opacity-80"
                  : isNext
                    ? "border-gold shadow-gold"
                    : "border-line"
              }`}
            >
              {isNext && (
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-gold to-gold-soft"
                />
              )}

              <div className="mb-3 flex items-start gap-4">
                <div
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-semibold ${
                    done
                      ? "bg-sage-soft text-sage"
                      : isNext
                        ? "bg-gold text-black shadow-gold"
                        : "bg-paper-2 text-ink-3"
                  }`}
                >
                  {done ? <Icon name="check" size={14} /> : d.day}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-0.5 flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-semibold text-black dark:text-zinc-100">
                      {d.title}
                    </span>
                    {isNext && (
                      <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-black">
                        Up next
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] text-ink-3 dark:text-zinc-400">
                    <VerseRef reference={d.reference} />
                  </div>
                </div>
              </div>

              {d.verse && (
                <p className="mb-3 border-l-2 border-gold pl-3 font-serif text-[15px] italic leading-snug text-ink-2 dark:text-zinc-300">
                  "{d.verse}"
                </p>
              )}

              <p className="mb-4 text-[13px] leading-relaxed text-ink-2 dark:text-zinc-400">
                {d.reflection}
              </p>

              <div className="flex items-center gap-2">
                {d.verse && (
                  <SpeakButton
                    text={d.verse}
                    reference={d.reference}
                    variant="light"
                  />
                )}
                {!done && inProgress && (
                  <button
                    onClick={() => onCompleteDay(d.day)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink-2 transition-colors hover:border-gold hover:text-black dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    <Icon name="check" size={12} />
                    Mark complete
                  </button>
                )}
                {!done && !progress && (
                  <button
                    onClick={onStart}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gold bg-gold px-3 py-1.5 text-[12.5px] font-medium text-black shadow-gold"
                  >
                    Start plan
                  </button>
                )}
                {done && (
                  <button
                    onClick={() => inProgress && onCompleteDay(d.day)}
                    disabled={!inProgress}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gold bg-gold px-3 py-1.5 text-[12px] font-medium text-black"
                  >
                    <Icon name="check" size={12} />
                    Completed
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Invite modal */}
      <InviteFriend
        slug={plan.id}
        planTitle={plan.title}
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
      />
    </div>
  );
}