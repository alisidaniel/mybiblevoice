import { Link } from "react-router-dom";

export function GuestActions({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Link
        to="/login"
        onClick={onNavigate}
        className="whitespace-nowrap rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink-2 hover:text-black dark:text-zinc-300 dark:hover:text-zinc-100"
      >
        Sign in
      </Link>
      <Link
        to="/signup"
        onClick={onNavigate}
        className="whitespace-nowrap rounded-lg bg-black px-3 py-1.5 text-[13px] font-medium text-white hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
      >
        Get started
      </Link>
    </div>
  );
}
