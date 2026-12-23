import { Link } from "react-router-dom";
import { Icon } from "../components/ui/Icon";

export default function BillingCancel() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          <Icon name="x" size={18} />
        </span>
        <div>
          <h1 className="font-serif text-[30px] leading-none tracking-tight text-zinc-900 dark:text-zinc-100">
            Checkout cancelled
          </h1>
          <p className="mt-1.5 text-[13px] text-zinc-400">
            No charge was made.
          </p>
        </div>
      </div>

      <Link
        to="/billing"
        className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-[13px] font-medium text-zinc-50 transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
      >
        Back to billing
        <Icon name="arrow-right" size={13} />
      </Link>
    </div>
  );
}