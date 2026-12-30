import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { useRequireAuth } from "../hooks/useRequireAuth";
import { Greeting } from "../components/feed/Greeting";
import { VerseCard } from "../components/feed/VerseCard";
import { WhyCard } from "../components/feed/WhyCard";
import { StoryGrid } from "../components/feed/StoryGrid";
import { AIChatPanel } from "../components/ai/AIChatPanel";
import { useVerse } from "../hooks/useVerse";
import { storiesApi, verseApi } from "../services/endpoints";
import { formatLongDate } from "../lib/date";
import { Icon } from "../components/ui/Icon";
import { Toast, type ToastData } from "../components/ui/Toast";
import { useTour } from "../hooks/useTour";
import { TourOverlay } from "../components/tour/TourOverlay";
import type { Story } from "../types";

function VerseSkeleton() {
  return (
    <div className="animate-pulse rounded-[24px] bg-black p-14 pb-8">
      <div className="mb-10 h-3 w-32 rounded bg-white/10" />
      <div className="mb-3 h-8 w-4/5 rounded bg-white/10" />
      <div className="mb-8 h-8 w-3/5 rounded bg-white/10" />
      <div className="mb-10 h-3 w-40 rounded bg-white/10" />
    </div>
  );
}

export default function DailyFeed() {
  const {
    user,
    preferences,
    isVerseSaved,
    saveVerse,
    unsaveVerse,
    recordActivity,
  } = useApp();
  const { isAuthenticated } = useAuth();
  const requireAuth = useRequireAuth();
  const { data, loading, error } = useVerse();
  const [amenActive, setAmenActive] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [markedRead, setMarkedRead] = useState(false);
  const tour = useTour();

  const saved = data ? isVerseSaved(data.verse.id) : false;
  const translation = preferences?.translation ?? "BSB";

  useEffect(() => {
    if (isAuthenticated && !loading && data) {
      recordActivity();
    }
  }, [isAuthenticated, loading, data, recordActivity]);

  // Stories — public now (the stories endpoint accepts optional auth).
  // Shown to both logged-in and logged-out users.
  useEffect(() => {
    let cancelled = false;
    storiesApi
      .list({ testament: "NT" })
      .then((rows) => {
        if (!cancelled) setStories(rows.slice(0, 3));
      })
      .catch(() => {
        if (!cancelled) setStories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // "Marked as read" state — only meaningful when signed in.
  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    verseApi
      .week(translation)
      .then((rows) => {
        if (cancelled) return;
        const today = new Date().toLocaleDateString("en-CA");
        const todayRow = rows.find((r) => r.day === today);
        if (todayRow) setMarkedRead(todayRow.completed);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, translation]);

  const handleSave = () => {
    if (!data) return;
    if (!requireAuth()) return;            // ← redirects to login if logged out
    if (saved) {
      unsaveVerse(data.verse.id);
      setToast({ id: `t_${Date.now()}`, title: "Removed", body: "Verse removed from your saved list." });
    } else {
      saveVerse(data.verse);
      setToast({ id: `t_${Date.now()}`, title: "Saved", body: "Verse added to your collection." });
    }
  };

  const handleAmen = () => {
    if (!requireAuth()) return;            // ← redirects to login if logged out
    setAmenActive((v) => !v);
  };

  const handleToggleRead = async () => {
    if (!requireAuth()) return;            // ← redirects to login if logged out
    const today = new Date().toLocaleDateString("en-CA");
    const next = !markedRead;
    setMarkedRead(next);
    try {
      if (next) await verseApi.markRead(translation, today);
      else await verseApi.unmarkRead(today);
    } catch {
      setMarkedRead(!next);
    }
  };

  const handleAskAI = () => {
    if (!requireAuth()) return;            // ← AI chat needs auth (uses credits/stream)
    setChatOpen(true);
  };

  const handleShare = (result: "shared" | "copied" | "failed") => {
    if (result === "shared") {
      setToast({ id: `t_${Date.now()}`, title: "Shared", body: "Verse shared." });
    } else if (result === "copied") {
      setToast({ id: `t_${Date.now()}`, title: "Copied", body: "Verse copied to clipboard." });
    } else {
      setToast({ id: `t_${Date.now()}`, title: "Couldn't share", body: "Copy failed. Try selecting the text manually." });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Greeting
        firstName={user.firstName}
        date={formatLongDate(new Date())}
        subtitle="Your verse, reflection, and stories for today"
      />

      {loading && <VerseSkeleton />}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-[13.5px] text-red-700">
          {error} — showing cached content.
        </div>
      )}

      {!loading && data && (
        <>
          <div data-tour="verse-card">
            <VerseCard
              verse={data.verse}
              amenActive={amenActive}
              savedActive={saved}
              onAmen={handleAmen}
              onSave={handleSave}
              onShare={handleShare}
            />
          </div>

          {isAuthenticated && (
            <div className="flex items-center justify-center">
              <button
                onClick={handleToggleRead}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[12.5px] font-medium transition-colors ${
                  markedRead
                    ? "border-gold bg-gold text-black hover:opacity-90"
                    : "border-line bg-white text-ink-2 hover:border-gold"
                }`}
              >
                {markedRead && <Icon name="check" size={13} />}
                {markedRead ? "Marked as read" : "Mark as read"}
              </button>
            </div>
          )}

          <button
            data-tour="ask-ai"
            onClick={handleAskAI}
            className="group flex items-center justify-between rounded-[14px] border border-line bg-white px-5 py-4 text-left shadow-sm transition-all hover:border-gold"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-black text-[11px] font-bold text-white">
                AI
              </span>
              <div>
                <div className="text-[13.5px] font-semibold text-black">
                  Ask about this verse
                </div>
                <div className="text-[12px] text-ink-3">
                  Context, meaning, application — on demand.
                </div>
              </div>
            </div>
            <Icon
              name="arrow-right"
              size={16}
              className="text-ink-4 transition-transform group-hover:translate-x-0.5"
            />
          </button>

          <div data-tour="why-card">
            <WhyCard reason={data.why} />
          </div>

          <AIChatPanel
            verse={data.verse}
            open={chatOpen}
            onClose={() => setChatOpen(false)}
          />
        </>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />

      {stories.length > 0 && <StoryGrid stories={stories} />}

      {isAuthenticated && tour.active && tour.currentStep && (
        <TourOverlay
          step={tour.currentStep}
          stepIndex={tour.stepIndex}
          totalSteps={tour.totalSteps}
          onNext={tour.next}
          onPrev={tour.prev}
          onSkip={tour.skip}
        />
      )}
    </div>
  );
}