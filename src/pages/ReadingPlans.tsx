import { useEffect, useState } from "react";
import { plansApi } from "../services/endpoints";
import { PlanCard } from "../components/plans/PlanCard";
import { useApp } from "../context/AppContext";
import type { ReadingPlan } from "../types/plans";

const GRADIENTS = [
  "from-[#2A2A2E] to-[#131316]",
  "from-[#3A3A3E] to-[#1C1C1F]",
  "from-[#404044] to-[#1F1F22]",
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

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-[30px] leading-none tracking-tight text-zinc-900 dark:text-zinc-100">
          Reading plans
        </h1>
        <p className="mt-1.5 text-[13px] text-zinc-400">
          {loading ? "Loading…" : `${plans.length} guided journeys`} · pick one and start today
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl bg-zinc-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              completedDays={getPlanProgress(plan.id)?.completedDays.length ?? 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}