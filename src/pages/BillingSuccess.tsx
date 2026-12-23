import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { billingApi } from "../services/endpoints";
import { Icon } from "../components/ui/Icon";

export default function BillingSuccess() {
  const [balance, setBalance] = useState<number | null>(null);
  const [polled, setPolled] = useState(0);

  // The Stripe webhook adds credits asynchronously. Poll status a few times
  // so the user sees the new balance without refreshing.
  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 6;           // ~12s total
    const interval = 2000;

    const poll = async () => {
      try {
        const s = await billingApi.status();
        if (cancelled) return;
        setBalance(s.balance);
      } catch { /* ignore */ }
      attempts += 1;
      if (!cancelled) setPolled(attempts);
      if (attempts < maxAttempts) {
        setTimeout(poll, interval);
      }
    };
    poll();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
          <Icon name="check" size={18} />
        </span>
        <div>
          <h1 className="font-serif text-[30px] leading-none tracking-tight text-zinc-900 dark:text-zinc-100">
            Payment received
          </h1>
          <p className="mt-1.5 text-[13px] text-zinc-400">
            Your credits will appear momentarily.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Current balance
        </div>
        <div className="font-serif text-[42px] leading-none tracking-tight text-zinc-900 dark:text-zinc-100">
          {balance === null ? "…" : balance}
          <span className="ml-2 text-[13px] font-sans text-zinc-500 dark:text-zinc-400">
            credits
          </span>
        </div>
        {polled > 0 && polled < 6 && (
          <div className="mt-3 text-[12px] text-zinc-400">
            Still updating… refresh if the number looks off.
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/billing"
          className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-[13px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
        >
          Back to billing
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-[13px] font-medium text-zinc-50 transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Go to Today
          <Icon name="arrow-right" size={13} />
        </Link>
      </div>
    </div>
  );
}