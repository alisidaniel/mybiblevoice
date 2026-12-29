import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../hooks/useProfile";
import { Icon } from "../components/ui/Icon";
import { InstallApp } from "../components/InstallApp";
import { translations } from "../data/onboarding";
import type { OnboardingPreferences } from "../types";

export default function Profile() {
  const navigate = useNavigate();
  const {
    user,
    topics,
    preferences,
    stats,
    toggleTopic,
    addTopic,
    updatePreferences,
  } = useProfile();

  const [tab, setTab] = useState<"preferences" | "topics" | "account">(
    "preferences"
  );
  const [newTopic, setNewTopic] = useState("");

  const updatePref = <K extends keyof OnboardingPreferences>(
    key: K,
    value: OnboardingPreferences[K]
  ) => {
    const next: OnboardingPreferences = {
      ...(preferences ?? {
        frequency: "daily",
        timeOfDay: "morning",
        format: "verse-reflection",
        contentTypes: ["verse", "devotional"],
        topics: [],
        depth: 40,
        translation: "BSB",
      }),
      [key]: value,
    };
    updatePreferences(next);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-[30px] leading-none tracking-tight text-black dark:text-zinc-100">
          Profile
        </h1>
        <p className="mt-1.5 text-[13px] text-ink-4">
          Manage your preferences, topics, and account
        </p>
      </div>

      {/* Identity card */}
      <div className="flex items-center gap-4 rounded-[14px] border border-line bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="relative grid h-14 w-14 place-items-center rounded-full bg-black text-[18px] font-semibold text-white">
          {user.avatarInitials}
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-sage dark:border-zinc-900" />
        </div>
        <div className="flex-1">
          <div className="text-[15px] font-semibold text-black dark:text-zinc-100">
            {user.firstName} {user.lastName}
          </div>
          <div className="text-[13px] text-ink-3">{user.email}</div>
        </div>
        <div className="hidden gap-6 sm:flex">
          <Stat label="Streak" value={stats.streak} />
          <Stat label="Saved" value={stats.saved} />
          <Stat label="Journal" value={stats.journal} />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-line">
        {(["preferences", "topics", "account"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`relative -mb-px border-b-2 px-4 py-2.5 text-[13px] font-medium capitalize transition-colors ${
              tab === t
                ? "border-gold text-black dark:text-zinc-100"
                : "border-transparent text-ink-3 hover:text-black dark:hover:text-zinc-100"
            }`}
          >
            {t}
            {tab === t && (
              <span className="absolute bottom-0 left-1/2 h-[2px] w-8 -translate-x-1/2 rounded-sm bg-gold" />
            )}
          </button>
        ))}
      </div>

      {/* Preferences */}
      {tab === "preferences" && (
        <div className="flex flex-col gap-6">
          <Section title="Frequency">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "daily", label: "Daily" },
                  { id: "three-per-week", label: "3x per week" },
                  { id: "weekly", label: "Weekly" },
                ] as const
              ).map((f) => (
                <Chip
                  key={f.id}
                  active={preferences?.frequency === f.id}
                  onClick={() => updatePref("frequency", f.id)}
                >
                  {f.label}
                </Chip>
              ))}
            </div>
          </Section>

          <Section title="Time of day">
            <div className="flex gap-2">
              {(["morning", "midday", "evening"] as const).map((t) => (
                <Chip
                  key={t}
                  active={preferences?.timeOfDay === t}
                  onClick={() => updatePref("timeOfDay", t)}
                >
                  <span className="capitalize">{t}</span>
                </Chip>
              ))}
            </div>
          </Section>

          <Section title="Format">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "verse", label: "Short verse" },
                  { id: "verse-reflection", label: "Verse + reflection" },
                  { id: "full-story", label: "Full story" },
                ] as const
              ).map((f) => (
                <Chip
                  key={f.id}
                  active={preferences?.format === f.id}
                  onClick={() => updatePref("format", f.id)}
                >
                  {f.label}
                </Chip>
              ))}
            </div>
          </Section>

          <Section title="Depth">
            <input
              type="range"
              min={0}
              max={100}
              value={preferences?.depth ?? 40}
              onChange={(e) => updatePref("depth", Number(e.target.value))}
              className="w-full accent-gold"
            />
            <div className="mt-1 flex justify-between text-[11.5px] text-ink-4">
              <span>Simple</span>
              <span>Deep dive</span>
            </div>
          </Section>

          <Section title="Translation">
            <div className="grid grid-cols-4 gap-2">
              {translations.map((t) => (
                <Chip
                  key={t}
                  active={preferences?.translation === t}
                  onClick={() => updatePref("translation", t)}
                >
                  {t}
                </Chip>
              ))}
            </div>
          </Section>
        </div>
      )}

      {/* Topics */}
      {tab === "topics" && (
        <div className="flex flex-col gap-6">
          <Section title="Active topics">
            <div className="flex flex-wrap gap-1.5">
              {topics.map((t) => (
                <Chip
                  key={t.id}
                  active={t.active}
                  onClick={() => toggleTopic(t.id)}
                >
                  {t.label}
                </Chip>
              ))}
            </div>
          </Section>

          <Section title="Add a topic">
            <div className="flex gap-2">
              <input
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newTopic.trim()) {
                    addTopic(newTopic.trim());
                    setNewTopic("");
                  }
                }}
                placeholder="e.g. Waiting, Suffering, Joy…"
                className="flex-1 rounded-lg border border-line bg-white px-3 py-2 text-[13.5px] text-black placeholder:text-ink-4 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <button
                onClick={() => {
                  if (newTopic.trim()) {
                    addTopic(newTopic.trim());
                    setNewTopic("");
                  }
                }}
                className="rounded-lg bg-gold px-4 py-2 text-[13px] font-medium text-black shadow-gold transition-opacity hover:opacity-90"
              >
                Add
              </button>
            </div>
          </Section>
        </div>
      )}

      {/* Account */}
      {tab === "account" && (
        <div className="flex flex-col gap-3">
          {/* Install app — renders itself only when installable
              (Android prompt captured, or iOS where it shows instructions) */}
          <InstallApp />


          <ActionRow
            icon="settings"
            label="Notification settings"
            description="Manage push, email, and daily reminders"
            onClick={() => console.log("notifications")}
          />
          {/* <ActionRow
            icon="library"
            label="Subscription"
            description="Free plan · Upgrade to Plus for unlimited AI reflections"
            onClick={() => navigate("/billing")}
          /> */}
          <ActionRow
            icon="arrow-left"
            label="Re-run onboarding"
            description="Walk through the preference picker again"
            onClick={() => navigate("/onboarding")}
          />
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <div className="font-serif text-[22px] leading-none tracking-tight text-black dark:text-zinc-100">
        {value}
      </div>
      <div className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-ink-4">
        {label}
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[14px] border border-line bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gold-ink">
        <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
        {title}
      </div>
      {children}
    </div>
  );
}

function Chip({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
        active
          ? "border-gold bg-gold text-black shadow-gold"
          : "border-line bg-white text-ink-2 hover:border-gold dark:border-zinc-800 dark:bg-zinc-900"
      }`}
    >
      {children}
    </button>
  );
}

function ActionRow({
  icon,
  label,
  description,
  onClick,
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  label: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-[14px] border border-line bg-white p-4 text-left transition-all hover:border-gold hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-paper-2 text-ink-2 dark:bg-zinc-800 dark:text-zinc-300">
        <Icon name={icon} size={15} />
      </span>
      <span className="flex-1">
        <span className="block text-[13.5px] font-medium text-black dark:text-zinc-100">
          {label}
        </span>
        <span className="block text-[12.5px] text-ink-4">{description}</span>
      </span>
      <Icon name="arrow-right" size={14} className="text-ink-4" />
    </button>
  );
}