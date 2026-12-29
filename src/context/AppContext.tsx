import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
  type ReactNode,
} from "react";
import type {
  CommunityPick, JournalEntry, OnboardingPreferences, PlanProgress,
  StreakState, Topic, User, Verse,
} from "../types";
import { useAuth } from "./AuthContext";
import { journalApi, meApi, plansApi, communityApi } from "../services/endpoints";

interface AppContextValue {
  user: User;
  hydrating: boolean;
  topics: Topic[];
  savedVerses: Verse[];
  savedStories: string[];
  journal: JournalEntry[];
  preferences: OnboardingPreferences | null;
  hasOnboarded: boolean;
  planProgress: PlanProgress[];
  streak: StreakState;
  userPicks: CommunityPick[];

  toggleTopic: (id: string) => void;
  addTopic: (label: string) => void;
  saveVerse: (verse: Verse) => void;
  unsaveVerse: (id: string) => void;
  isVerseSaved: (id: string) => boolean;
  saveStory: (id: string) => void;
  unsaveStory: (id: string) => void;
  isStorySaved: (id: string) => boolean;
  addJournalEntry: (entry: Omit<JournalEntry, "id">) => void;
  completeOnboarding: (prefs: OnboardingPreferences) => void;
  startPlan: (planId: string) => void;
  completePlanDay: (planId: string, day: number) => void;
  resetPlan: (planId: string) => void;
  getPlanProgress: (planId: string) => PlanProgress | null;
  recordActivity: () => void;
  resetStreak: () => void;
  createPick: (content: string, reference: string, topic: string) => Promise<CommunityPick>;
  deletePick: (id: string) => void;
  resetAll: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const EMPTY_USER: User = {
  id: "", firstName: "", lastName: "", avatarInitials: "?",
  email: "", streak: 0,
};

const EMPTY_STREAK: StreakState = {
  count: 0, longestStreak: 0, totalActiveDays: 0, lastActiveDate: null,
  freezesAvailable: 0, freezesUsed: 0, lastFreezeEarnedAt: null,
};

export function AppProvider({ children }: { children: ReactNode }) {
  const { session, loading: authLoading } = useAuth();
  const userId = session?.user?.id ?? null;

  // Which user id we've hydrated. null = nobody (logged out).
  const [hydratedFor, setHydratedFor] = useState<string | null>(null);

  const [topics, setTopics] = useState<Topic[]>([]);
  const [savedVerses, setSavedVerses] = useState<Verse[]>([]);
  const [savedStories, setSavedStories] = useState<string[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [preferences, setPreferences] = useState<OnboardingPreferences | null>(null);
  const [planProgress, setPlanProgress] = useState<PlanProgress[]>([]);
  const [streak, setStreak] = useState<StreakState>(EMPTY_STREAK);
  const [userPicks, setUserPicks] = useState<CommunityPick[]>([]);

  // Still hydrating if auth is loading OR we're authed but haven't hydrated
  // this exact user yet. This is what gates the onboarding redirect.
  const hydrating = authLoading || (!!userId && hydratedFor !== userId);

  // Onboarded = we have preferences. Derived — no separate state to go stale.
  const hasOnboarded = preferences !== null;

  useEffect(() => {
    if (authLoading) return;

    if (!userId) {
      // Logged out — clear everything, mark hydrated-for-nobody.
      setTopics([]); setSavedVerses([]); setSavedStories([]);
      setJournal([]); setPreferences(null);
      setPlanProgress([]); setStreak(EMPTY_STREAK); setUserPicks([]);
      setHydratedFor(null);
      return;
    }

    // Already hydrated this user — no refetch.
    if (hydratedFor === userId) return;

    let cancelled = false;
    Promise.all([
      meApi.savedVerses().catch(() => []),
      meApi.savedStories().catch(() => []),
      meApi.topics().catch(() => []),
      meApi.getPreferences().catch(() => null),
      meApi.getStreak().catch(() => null),
      journalApi.list().catch(() => []),
      plansApi.myPlans().catch(() => []),
      communityApi.feed("yours").catch(() => []),
    ])
      .then(([verses, stories, topics_, prefs, streak_, journal_, plans, picks]) => {
        if (cancelled) return;
        setSavedVerses(verses);
        setSavedStories(stories);
        setTopics(topics_);
        setPreferences(prefs);
        if (streak_) {
          setStreak({
            count: streak_.current,
            longestStreak: streak_.longest,
            totalActiveDays: streak_.total_active_days,
            lastActiveDate: streak_.last_active_date,
            freezesAvailable: 0, freezesUsed: 0, lastFreezeEarnedAt: null,
          });
        }
        setJournal(journal_);
        setPlanProgress(
          plans.map((up) => ({
            planId: up.plan_slug || String(up.plan_id),
            completedDays: up.completed_days ?? [],
            startedAt: up.started_at,
            lastReadAt: up.started_at,
            status: up.status ?? (up.completed_at ? "completed" : "in_progress"),
          }))
        );
        setUserPicks(picks);
        setHydratedFor(userId);
      })
      .catch(() => {
        // Hydration failed entirely (e.g. network down). Mark hydrated so the
        // gate doesn't hang forever — state stays empty, pages show empty states.
        if (!cancelled) setHydratedFor(userId);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, authLoading, hydratedFor]);

  const bumpStreak = useCallback(async () => {
    try {
      const s = await meApi.recordActivity();
      setStreak({
        count: s.current, longestStreak: s.longest,
        totalActiveDays: s.total_active_days, lastActiveDate: s.last_active_date,
        freezesAvailable: 0, freezesUsed: 0, lastFreezeEarnedAt: null,
      });
    } catch { /* ignore */ }
  }, []);

  const toggleTopic = useCallback((id: string) => {
    setTopics((prev) => prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t)));
    meApi.toggleTopic(id).catch(() => {});
  }, []);

  const addTopic = useCallback((label: string) => {
    const id = label.toLowerCase().replace(/\s+/g, "-");
    if (topics.some((t) => t.id === id)) return;
    setTopics((prev) => [...prev, { id, label, active: true }]);
    meApi.addTopic(label).catch(() => {});
  }, [topics]);

  const saveVerse = useCallback((verse: Verse) => {
    setSavedVerses((prev) => prev.some((v) => v.id === verse.id) ? prev : [verse, ...prev]);
    meApi.saveVerse(verse).then(bumpStreak).catch(() => {});
  }, [bumpStreak]);

  const unsaveVerse = useCallback((id: string) => {
    setSavedVerses((prev) => prev.filter((v) => v.id !== id));
    meApi.unsaveVerse(id).catch(() => {});
  }, []);

  const isVerseSaved = useCallback(
    (id: string) => savedVerses.some((v) => v.id === id),
    [savedVerses]
  );

  const saveStory = useCallback((id: string) => {
    setSavedStories((prev) => prev.includes(id) ? prev : [id, ...prev]);
    meApi.saveStory(id).then(bumpStreak).catch(() => {});
  }, [bumpStreak]);

  const unsaveStory = useCallback((id: string) => {
    setSavedStories((prev) => prev.filter((s) => s !== id));
    meApi.unsaveStory(id).catch(() => {});
  }, []);

  const isStorySaved = useCallback(
    (id: string) => savedStories.includes(id),
    [savedStories]
  );

  const addJournalEntry = useCallback((entry: Omit<JournalEntry, "id">) => {
    const tempId = `temp_${Date.now()}`;
    setJournal((prev) => [{ id: tempId, ...entry }, ...prev]);
    journalApi.create(entry)
      .then((saved) => {
        setJournal((prev) => prev.map((j) => (j.id === tempId ? saved : j)));
        return bumpStreak();
      })
      .catch(() => {});
  }, [bumpStreak]);

  const completeOnboarding = useCallback((prefs: OnboardingPreferences) => {
    setPreferences(prefs);          // hasOnboarded flips true via derivation
    meApi.setPreferences(prefs).then(bumpStreak).catch(() => {});
  }, [bumpStreak]);

  const startPlan = useCallback((planId: string) => {
    plansApi.start(planId)
      .then((prog) => setPlanProgress((prev) => {
        if (prev.some((p) => p.planId === planId)) {
          return prev.map((p) => (p.planId === planId ? prog : p));
        }
        return [...prev, prog];
      }))
      .catch(() => {});
  }, []);

  const completePlanDay = useCallback((planId: string, day: number) => {
    plansApi.completeDay(planId, day)
      .then((prog) => {
        setPlanProgress((prev) => prev.map((p) => (p.planId === planId ? prog : p)));
        return bumpStreak();
      })
      .catch(() => {});
  }, [bumpStreak]);

  const resetPlan = useCallback((planId: string) => {
    setPlanProgress((prev) => prev.filter((p) => p.planId !== planId));
    plansApi.reset(planId).catch(() => {});
  }, []);

  const getPlanProgress = useCallback(
    (planId: string) => planProgress.find((p) => p.planId === planId) ?? null,
    [planProgress]
  );

  const recordActivity = useCallback(() => { bumpStreak(); }, [bumpStreak]);
  const resetStreak = useCallback(() => {
    meApi.resetStreak().then(() => setStreak(EMPTY_STREAK)).catch(() => {});
  }, []);

  const createPick = useCallback(
    async (content: string, reference: string, topic: string): Promise<CommunityPick> => {
      const pick = await communityApi.create(content, reference, topic);
      setUserPicks((prev) => [pick, ...prev]);
      bumpStreak();
      return pick;
    },
    [bumpStreak]
  );

  const deletePick = useCallback((id: string) => {
    setUserPicks((prev) => prev.filter((p) => p.id !== id));
    communityApi.remove(id).catch(() => {});
  }, []);

  const resetAll = useCallback(() => {
    setTopics([]); setSavedVerses([]); setSavedStories([]);
    setJournal([]); setPreferences(null);
    setPlanProgress([]); setStreak(EMPTY_STREAK); setUserPicks([]);
  }, []);

  const user: User = session?.user ?? EMPTY_USER;

  const value = useMemo<AppContextValue>(
    () => ({
      user, hydrating, topics, savedVerses, savedStories, journal, preferences,
      hasOnboarded, planProgress, streak, userPicks,
      toggleTopic, addTopic, saveVerse, unsaveVerse, isVerseSaved,
      saveStory, unsaveStory, isStorySaved, addJournalEntry,
      completeOnboarding, startPlan, completePlanDay, resetPlan,
      getPlanProgress, recordActivity, resetStreak, createPick,
      deletePick, resetAll,
    }),
    [
      user, hydrating, topics, savedVerses, savedStories, journal, preferences,
      hasOnboarded, planProgress, streak, userPicks,
      toggleTopic, addTopic, saveVerse, unsaveVerse, isVerseSaved,
      saveStory, unsaveStory, isStorySaved, addJournalEntry,
      completeOnboarding, startPlan, completePlanDay, resetPlan,
      getPlanProgress, recordActivity, resetStreak, createPick,
      deletePick, resetAll,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}