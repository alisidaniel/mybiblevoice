import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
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
    <div className="animate-pulse rounded-[20px] bg-gradient-to-br from-[#1A1A1D] to-[#050505] p-14 pb-8">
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

  useEffect(() => {
    if (!isAuthenticated) return;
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
  }, [isAuthenticated]);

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
    if (!data || !isAuthenticated) return;
    if (saved) {
      unsaveVerse(data.verse.id);
      setToast({
        id: `t_${Date.now()}`,
        title: "Removed",
        body: "Verse removed from your saved list.",
      });
    } else {
      saveVerse(data.verse);
      setToast({
        id: `t_${Date.now()}`,
        title: "Saved",
        body: "Verse added to your collection.",
      });
    }
  };

  const handleToggleRead = async () => {
    if (!isAuthenticated) return;
    const today = new Date().toLocaleDateString("en-CA");
    const next = !markedRead;
    setMarkedRead(next);
    try {
      if (next) {
        await verseApi.markRead(translation, today);
      } else {
        await verseApi.unmarkRead(today);
      }
    } catch {
      setMarkedRead(!next);
    }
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

  // ─── Public landing (logged-out visitors) ───────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-zinc-950">
        <div className="mx-auto max-w-[640px] px-5 py-10 sm:py-16">
          <div className="mb-10 flex items-center gap-2.5">
            <div className="grid h-7 w-7 place-items-center rounded-[7px] bg-zinc-900 text-[13px] font-bold text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900">
              M
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              MyBibleVoice
            </span>
            <div className="ml-auto flex gap-2">
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-zinc-900 px-3 py-1.5 text-[13px] font-medium text-zinc-50 hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
              >
                Get started
              </Link>
            </div>
          </div>

          <div className="mb-8">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
              Verse of the day · {formatLongDate(new Date())}
            </div>
            {loading && <VerseSkeleton />}
            {!loading && data && (
              <VerseCard
                verse={data.verse}
                publicMode
                onShare={handleShare}
              />
            )}
            {!loading && error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-[13.5px] text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="mb-2 font-serif text-[22px] leading-tight tracking-tight text-zinc-900 dark:text-zinc-100">
              Make this a daily habit
            </h2>
            <p className="mb-5 text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-400">
              Create a free account to save verses, track your streak, get AI-powered
              studies on any topic, and walk through guided reading plans.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-[13.5px] font-medium text-zinc-50 transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
              >
                Create a free account
                <Icon name="arrow-right" size={14} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white px-5 py-2.5 text-[13.5px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                I already have an account
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { title: "Daily verse", body: "A fresh verse each day, drawn from a curated pool." },
              { title: "AI topic studies", body: "Explore any theme through Scripture — context, cross-references, application." },
              { title: "Reading plans", body: "Guided journeys through the Psalms, peace, grace, and more." },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="mb-1 text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                  {f.title}
                </div>
                <div className="text-[12.5px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {f.body}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    );
  }

  // ─── Authenticated feed ─────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">
      <Greeting
        firstName={user.firstName}
        date={formatLongDate(new Date())}
        subtitle="Your verse, reflection, and stories for today"
      />

      {loading && <VerseSkeleton />}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-[13.5px] text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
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
              onAmen={() => setAmenActive((v) => !v)}
              onSave={handleSave}
              onShare={handleShare}
            />
          </div>

          <div className="flex items-center justify-center">
            <button
              onClick={handleToggleRead}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[12.5px] font-medium transition-colors ${
                markedRead
                  ? "border-zinc-900 bg-zinc-900 text-zinc-50 hover:opacity-80"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {markedRead && <Icon name="check" size={13} />}
              {markedRead ? "Marked as read" : "Mark as read"}
            </button>
          </div>

          <button
            data-tour="ask-ai"
            onClick={() => setChatOpen(true)}
            className="group flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-5 py-4 text-left shadow-sm transition-all hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-zinc-900 text-[11px] font-bold text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900">
                AI
              </span>
              <div>
                <div className="text-[13.5px] font-semibold text-zinc-900 dark:text-zinc-100">
                  Ask about this verse
                </div>
                <div className="text-[12px] text-zinc-500 dark:text-zinc-400">
                  Context, meaning, application — on demand.
                </div>
              </div>
            </div>
            <Icon
              name="arrow-right"
              size={16}
              className="text-zinc-400 transition-transform group-hover:translate-x-0.5"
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

      {tour.active && tour.currentStep && (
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