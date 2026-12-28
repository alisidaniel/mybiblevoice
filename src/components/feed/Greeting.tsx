interface GreetingProps {
  firstName: string;
  date: string;
  subtitle?: string;
}

export function Greeting({ firstName, date, subtitle }: GreetingProps) {
  return (
    <div className="flex flex-col gap-1 px-0.5 pb-1 pt-2 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
      <div>
        <h1 className="font-serif text-[30px] font-normal leading-[1.1] tracking-tight text-black dark:text-zinc-100">
          {firstName ? `Good morning, ${firstName}` : "Good morning"}
        </h1>
        {subtitle && (
          <p className="mt-1 text-[12.5px] text-ink-4">{subtitle}</p>
        )}
      </div>
      <div className="text-[12.5px] font-medium text-ink-4">{date}</div>
    </div>
  );
}