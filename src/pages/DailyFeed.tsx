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
      setToast({ id: `t_${Date.now()}`, title: "Removed", body: "Verse removed from your saved list." });
    } else {
      saveVerse(data.verse);
      setToast({ id: `t_${Date.now()}`, title: "Saved", body: "Verse added to your collection." });
    }
  };

  const handleToggleRead = async () => {
    if (!isAuthenticated) return;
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

  const handleShare = (result: "shared" | "copied" | "failed") => {
    if (result === "shared") {
      setToast({ id: `t_${Date.now()}`, title: "Shared", body: "Verse shared." });
    } else if (result === "copied") {
      setToast({ id: `t_${Date.now()}`, title: "Copied", body: "Verse copied to clipboard." });
    } else {
      setToast({ id: `t_${Date.now()}`, title: "Couldn't share", body: "Copy failed. Try selecting the text manually." });
    }
  };

  // ─── Public landing ─────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-paper dark:bg-zinc-950">
        <div className="mx-auto max-w-[640px] px-5 py-10 sm:py-16">
          <div className="mb-10 flex items-center gap-2.5">
            <div className="grid h-7 w-7 place-items-center rounded-[7px] bg-gold text-[13px] font-bold text-black">
              M
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-black dark:text-zinc-100">
              MyBibleVoice
            </span>
            <div className="ml-auto flex gap-2">
              <Link to="/login" className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-ink-2 hover:text-black">
                Sign in
              </Link>
              <Link to="/signup" className="rounded-lg bg-black px-3 py-1.5 text-[13px] font-medium text-white hover:opacity-90">
                Get started
              </Link>
            </div>
          </div>

          <div className="mb-8">
            <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-ink">
              <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
              Verse of the day · {formatLongDate(new Date())}
            </div>
            {loading && <VerseSkeleton />}
            {!loading && data && (
              <VerseCard verse={data.verse} publicMode onShare={handleShare} />
            )}
            {!loading && error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-[13.5px] text-red-700">
                {error}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
            <h2 className="mb-2 font-serif text-[22px] leading-tight tracking-tight text-black">
              Make this a daily habit
            </h2>
            <p className="mb-5 text-[14px] leading-relaxed text-ink-2">
              Create a free account to save verses, track your streak, get studies
              on any topic, and walk through guided reading plans.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-2.5 text-[13.5px] font-medium text-white transition-opacity hover:opacity-90"
              >
                Create a free account
                <Icon name="arrow-right" size={14} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-lg border border-line bg-white px-5 py-2.5 text-[13.5px] font-medium text-ink-2 transition-colors hover:border-gold"
              >
                I already have an account
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { title: "Daily verse", body: "A fresh verse each day, drawn from a curated pool." },
              { title: "Bible studies", body: "Explore any theme through Scripture — context, cross-references, application." },
              { title: "Reading plans", body: "Guided journeys through the Psalms, peace, grace, and more." },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-line bg-white p-4">
                <div className="mb-1 text-[13px] font-semibold text-black">{f.title}</div>
                <div className="text-[12.5px] leading-relaxed text-ink-3">{f.body}</div>
              </div>
            ))}
          </div>

          {/* Footer links */}
          <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-line pt-6 text-[12.5px] text-ink-4">
            <Link to="/faq" className="hover:text-black hover:underline dark:hover:text-zinc-100">
              FAQ
            </Link>
            <Link to="/terms" className="hover:text-black hover:underline dark:hover:text-zinc-100">
              Terms
            </Link>
            <Link to="/privacy" className="hover:text-black hover:underline dark:hover:text-zinc-100">
              Privacy
            </Link>
            <span className="ml-auto">© {new Date().getFullYear()} MyBibleVoice</span>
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
                  ? "border-gold bg-gold text-black hover:opacity-90"
                  : "border-line bg-white text-ink-2 hover:border-gold"
              }`}
            >
              {markedRead && <Icon name="check" size={13} />}
              {markedRead ? "Marked as read" : "Mark as read"}
            </button>
          </div>

          <button
            data-tour="ask-ai"
            onClick={() => setChatOpen(true)}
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