import { useEffect, useState } from "react";
import { billingApi, type PurchaseResponse } from "../services/endpoints";
import { Icon } from "../components/ui/Icon";

interface Pack {
  id: string;
  credits: number;
  price_cents: number;
  label: string;
}

export default function Billing() {
  const [balance, setBalance] = useState<number | null>(null);
  const [tier, setTier] = useState<string>("free");
  const [packs, setPacks] = useState<Pack[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    billingApi
      .status()
      .then((res) => {
        if (cancelled) return;
        setBalance(res.balance);
        setTier(res.tier);
      })
      .catch(() => { if (!cancelled) setError("Could not load billing status"); })
      .finally(() => { if (!cancelled) setLoading(false); });

    billingApi
      .packs()
      .then((rows) => { if (!cancelled) setPacks(rows); })
      .catch(() => {});

    return () => { cancelled = true; };
  }, []);

  const buy = async (pack: Pack) => {
    setPurchasing(pack.id);
    setMessage(null);
    setError(null);
    try {
      const res: PurchaseResponse = await billingApi.purchase(pack.id);

      if ("checkout_url" in res) {
        // Real Stripe flow — redirect the browser to Stripe Checkout.
        window.location.href = res.checkout_url;
        return; // browser is navigating away; leave `purchasing` set
      }

      // Mock fallback (no Stripe key configured) — credits were added.
      setBalance(res.new_balance);
      setMessage(`Added ${res.credits_added} credits. New balance: ${res.new_balance}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Purchase failed");
    } finally {
      setPurchasing(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-[30px] leading-none tracking-tight text-zinc-900 dark:text-zinc-100">
          Billing
        </h1>
        <p className="mt-1.5 text-[13px] text-zinc-400">
          Credits power AI topic studies. Buy a pack to top up.
        </p>
      </div>

      {/* Balance */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Current balance
        </div>
        <div className="flex items-baseline gap-3">
          <span className="font-serif text-[42px] leading-none tracking-tight text-zinc-900 dark:text-zinc-100">
            {loading ? "…" : balance ?? 0}
          </span>
          <span className="text-[13px] text-zinc-500 dark:text-zinc-400">
            credits · {tier} plan
          </span>
        </div>
      </div>

      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Packs */}
      <div>
        <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Credit packs
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {packs.map((pack) => (
            <div
              key={pack.id}
              className="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {pack.label}
              </div>
              <div className="mb-1 font-serif text-[28px] leading-none tracking-tight text-zinc-900 dark:text-zinc-100">
                {pack.credits}
              </div>
              <div className="mb-4 text-[12.5px] text-zinc-500 dark:text-zinc-400">
                credits
              </div>

              <button
                onClick={() => buy(pack)}
                disabled={purchasing !== null}
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-[13px] font-medium text-zinc-50 transition-opacity hover:opacity-90 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
              >
                {purchasing === pack.id ? (
                  "Processing…"
                ) : (
                  <>
                    ${(pack.price_cents / 100).toFixed(2)}
                    <Icon name="arrow-right" size={13} />
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}