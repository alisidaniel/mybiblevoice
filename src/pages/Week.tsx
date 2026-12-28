import { useWeekVerses } from "../hooks/useWeekVerses";
import { Icon } from "../components/ui/Icon";

function formatDay(iso: string) {
  const d = new Date(iso);
  return {
    weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
    day: d.getDate(),
    month: d.toLocaleDateString("en-US", { month: "short" }),
  };
}

export default function Week() {
  const { data, loading, toggleRead } = useWeekVerses();

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-20 animate-pulse rounded-[14px] bg-paper-2" />
        <div className="flex flex-col gap-2.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-[14px] border border-line bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  const completed = data.filter((v) => v.completed).length;
  const pct = data.length ? Math.round((completed / data.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Header with progress */}
      <div className="flex flex-col gap-3">
        <div>
          <h1 className="font-serif text-[30px] leading-none tracking-tight text-black dark:text-zinc-100">
            This Week
          </h1>
          <p className="mt-1.5 text-[13px] text-ink-4">
            {completed} of {data.length} verses completed · keep the streak alive
          </p>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-2">
            <div
              className="h-full rounded-full bg-gold transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[12px] font-semibold tabular-nums text-gold-ink">
            {pct}%
          </span>
        </div>
      </div>

      {/* Day cards */}
      <div className="flex flex-col gap-2.5">
        {data.map((v) => {
          const { weekday, day, month } = formatDay(v.day);
          const isToday =
            new Date(v.day).toDateString() === new Date().toDateString();
          return (
            <article
              key={v.id}
              className={`relative flex gap-4 overflow-hidden rounded-[14px] border bg-white p-5 transition-all hover:shadow-md dark:bg-zinc-900 ${
                isToday
                  ? "border-gold"
                  : v.completed
                    ? "border-line"
                    : "border-line"
              } ${v.completed ? "opacity-90" : ""}`}
            >
              {/* Today marker: gold left accent bar */}
              {isToday && (
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-gold to-gold-soft"
                />
              )}

              {/* Date column */}
              <div className="flex w-16 shrink-0 flex-col items-center justify-center border-r border-line pr-4">
                <span
                  className={`text-[10.5px] font-semibold uppercase tracking-wider ${
                    isToday ? "text-gold-ink" : "text-ink-4"
                  }`}
                >
                  {weekday}
                </span>
                <span
                  className={`mt-0.5 grid h-9 w-9 place-items-center rounded-full font-serif text-[20px] leading-none tracking-tight ${
                    isToday
                      ? "bg-gold text-black"
                      : v.completed
                        ? "bg-sage-soft text-sage"
                        : "bg-paper-2 text-black"
                  }`}
                >
                  {day}
                </span>
                <span className="mt-0.5 text-[10px] uppercase tracking-wider text-ink-4">
                  {month}
                </span>
              </div>

              {/* Verse + meta */}
              <div className="min-w-0 flex-1">
                {isToday && (
                  <span className="mb-1.5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-gold-ink">
                    <span className="h-1 w-1 rounded-full bg-gold" />
                    Today
                  </span>
                )}
                <p className="mb-2 font-serif text-[16px] leading-snug tracking-tight text-black dark:text-zinc-100">
                  "{v.text}"
                </p>
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-3">
                  <span className="font-medium text-black dark:text-zinc-100">
                    {v.reference}
                  </span>
                  <span className="h-[3px] w-[3px] rounded-full bg-gold" />
                  <span>{v.translation}</span>
                </div>
              </div>

              {/* Read toggle */}
              <button
                onClick={() => toggleRead(v.day, v.completed)}
                className={`self-center inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-all ${
                  v.completed
                    ? "border-gold bg-gold text-black hover:opacity-90"
                    : "border-line bg-white text-ink-2 hover:border-gold hover:text-black dark:bg-zinc-900"
                }`}
                aria-label={v.completed ? "Mark as unread" : "Mark as read"}
              >
                {v.completed ? (
                  <>
                    <Icon name="check" size={12} />
                    Read
                  </>
                ) : (
                  "Mark read"
                )}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}