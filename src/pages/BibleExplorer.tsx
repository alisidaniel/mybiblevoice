import { 
  // useEffect, 
  useState } from "react";
import { useLocation } from "react-router-dom";
// import { useNavigate } from "react-router-dom";
import { BibleTabs, type BibleTab } from "../components/bible/BibleTabs";
import { TopicTab } from "../components/bible/TopicTab";
import { StoriesTab } from "../components/bible/StoriesTab";
import { ReadTab } from "../components/bible/ReadTab";
// import { Icon } from "../components/ui/Icon";
// import { studiesApi } from "../services/endpoints";

export default function BibleExplorer() {
  // const navigate = useNavigate();
  const [tab, setTab] = useState<BibleTab>("read");

  // "Read in Bible" from another tab only changes the URL, so follow it here.
  const location = useLocation();
  const [seenKey, setSeenKey] = useState(location.key);
  if (seenKey !== location.key) {
    setSeenKey(location.key);
    if (new URLSearchParams(location.search).has("book")) setTab("read");
  }
  // const [credits, setCredits] = useState<number | null>(null);

  // useEffect(() => {
  //   let cancelled = false;
  //   studiesApi
  //     .quota()
  //     .then((q) => { 
  //       // if (!cancelled) setCredits(q.balance); 
  //     })
  //     .catch(() => { /* if (!cancelled) setCredits(0); */ });
  //   return () => { cancelled = true; };
  // }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-[30px] leading-none tracking-tight text-zinc-900 dark:text-zinc-100">
            Bible Explorer
          </h1>
          <p className="mt-1.5 text-[13px] text-zinc-400">
            Search any topic or story · free summaries · AI deep studies
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-[12px] font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
          {/* <button
            onClick={() => navigate("/billing")}
            className="flex items-center gap-1.5"
            >
              <Icon name="star" size={12} className="text-amber-500" />
              {credits === null ? "…" : `${credits} credits`}
          </button> */}
        </div>
      </div>

      <BibleTabs active={tab} onChange={setTab} />

      {tab === "read" && <ReadTab />}
      {tab === "topics" && <TopicTab />}
      {tab === "stories" && <StoriesTab />}
    </div>
  );
}