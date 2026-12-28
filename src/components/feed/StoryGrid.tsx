import { useNavigate } from "react-router-dom";
import { StoryIllustration } from "../stories/StoryIllustration";
import type { Story } from "../../types";

interface StoryGridProps {
  stories: Story[];
  title?: string;
  onSeeAll?: () => void;
}

export function StoryGrid({
  stories,
  title = "Related stories",
  onSeeAll,
}: StoryGridProps) {
  const navigate = useNavigate();

  return (
    <section>
      <div className="mb-3 flex items-center justify-between px-0.5">
        <h2 className="inline-flex items-center gap-2 text-[14px] font-semibold tracking-tight text-black dark:text-zinc-100">
          <span aria-hidden className="h-3.5 w-1 rounded-sm bg-gold" />
          {title}
        </h2>
        <button
          onClick={onSeeAll ?? (() => navigate("/stories"))}
          className="text-[12.5px] font-medium text-ink-4 transition-colors hover:text-black dark:hover:text-zinc-100"
        >
          See all →
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {stories.map((story, index) => (
          <article
            key={story.id}
            onClick={() => navigate(`/stories/${story.id}`)}
            className="group relative cursor-pointer overflow-hidden rounded-[14px] border border-line bg-white transition-all hover:-translate-y-px hover:border-gold hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="relative h-20 overflow-hidden">
              <StoryIllustration
                id={story.id}
                icon={story.icon}
                className="absolute inset-0 h-full w-full"
              />
              {index === 0 && (
                <span className="absolute right-2 top-2 rounded-[4px] bg-gold px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-black">
                  New
                </span>
              )}
            </div>
            <div className="p-3">
              <h3 className="mb-1.5 text-[13px] font-semibold leading-snug tracking-tight text-black dark:text-zinc-100">
                {story.title}
              </h3>
              <div className="flex items-center gap-1.5 text-[11.5px] text-ink-4">
                <span>{story.reference}</span>
                <span className="h-0.5 w-0.5 rounded-full bg-gold" />
                <span>{story.readTimeMinutes} min</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}