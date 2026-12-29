import { useEffect, useState } from "react";
import { plansApi } from "../services/endpoints";
import { PlanCard } from "../components/plans/PlanCard";
import { useApp } from "../context/AppContext";
import { Icon } from "../components/ui/Icon";
import type { ReadingPlan } from "../types/plans";

const GRADIENTS = [
  "from-[#1E1E1E] to-[#0A0A0A]",
  "from-[#2E2E2E] to-[#141414]",
  "from-[#3A3A3A] to-[#1A1A1A]",
];

export default function ReadingPlans() {
  const { getPlanProgress } = useApp();
  const [plans, setPlans] = useState<ReadingPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    plansApi
      .list()
      .then((rows) => {
        if (cancelled) return;
        const mapped: ReadingPlan[] = rows.map((r, i) => ({
          id: r.slug,
          title: r.title,
          subtitle: r.description,
          durationDays: r.duration_days,
          theme: (r.topics || "").split(",")[0] || "faith",
          gradientClass: GRADIENTS[i % GRADIENTS.length],
          days: [],
        }));
        setPlans(mapped);
      })
      .catch(() => { if (!cancelled) setPlans([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const inProgressCount = plans.filter(
    (p) => getPlanProgress(p.id)?.status === "in_progress"
  ).length;
  const completedCount = plans.filter(
    (p) => getPlanProgress(p.id)?.status === "completed"
  ).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-ink">
          <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
          Guided journeys
        </div>
        <h1 className="font-serif text-[30px] leading-none tracking-tight text-black dark:text-zinc-100">
          Reading plans
        </h1>
        <p className="mt-1.5 text-[13px] text-ink-4">
          {loading
            ? "Loading…"
            : `${plans.length} guided journeys${
                inProgressCount ? ` · ${inProgressCount} in progress` : ""
              }${completedCount ? ` · ${completedCount} completed` : ""} · pick one and start today`}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-[14px] bg-paper-2" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {plans.map((plan) => {
            const progress = getPlanProgress(plan.id);
            return (
              <PlanCard
                key={plan.id}
                plan={plan}
                completedDays={progress?.completedDays.length ?? 0}
                status={progress?.status}
              />
            );
          })}
        </div>
      )}

      {/* Empty state */}
      {!loading && plans.length === 0 && (
        <div className="rounded-[14px] border border-dashed border-line p-12 text-center">
          <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gold-ink">
            <Icon name="star" size={13} />
            Nothing here yet
          </div>
          <p className="text-[13.5px] text-ink-4">
            Reading plans will appear here once seeded.
          </p>
        </div>
      )}
    </div>
  );
}