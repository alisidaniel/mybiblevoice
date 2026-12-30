import { useNavigate, useLocation } from "react-router-dom";
import { Icon, type IconName } from "../ui/Icon";
import { useApp } from "../../context/AppContext";
import { useAuth } from "../../context/AuthContext";

interface NavRow {
  path: string;
  label: string;
  icon: IconName;
  showCount?: boolean;
}

const items: NavRow[] = [
  { path: "/", label: "Today", icon: "book" },
  { path: "/week", label: "This Week", icon: "calendar" },
  { path: "/plans", label: "Reading Plans", icon: "library" },
  { path: "/saved", label: "Saved", icon: "bookmark", showCount: true },
  { path: "/bible", label: "Bible Explorer", icon: "book" },
  { path: "/journal", label: "Journal", icon: "journal" },
  { path: "/community", label: "Community", icon: "journal" },
  { path: "/settings", label: "Settings", icon: "settings" },
];

const guestItems: NavRow[] = [
  { path: "/", label: "Today", icon: "book" },
  { path: "/bible", label: "Bible Explorer", icon: "book" },
  { path: "/topics", label: "Topics", icon: "library" },
  { path: "/plans", label: "Reading Plans", icon: "library" },
  { path: "/community", label: "Community", icon: "journal" },
];

export function SidebarContent({ onNavigate }: { onNavigate?: () => void } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { topics, savedVerses, toggleTopic } = useApp();
  const { isAuthenticated } = useAuth();

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname === path;

  const go = (path: string) => {
    navigate(path);
    onNavigate?.();
  };

  return (
    <div className="flex flex-col gap-px">
      {(isAuthenticated ? items : guestItems).map((item) => {
        const active = isActive(item.path);
        return (
          <button
            key={item.path}
            onClick={() => go(item.path)}
            className={`relative flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-left text-[13.5px] font-medium transition-all ${
              active
                ? "border border-line bg-white text-black shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                : "border border-transparent text-ink-2 hover:bg-paper-2 hover:text-black dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
          >
            {active && (
              <span
                aria-hidden
                className="absolute -left-px top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-sm bg-gold"
              />
            )}
            <span className="opacity-70">
              <Icon name={item.icon} size={15} />
            </span>
            {item.label}
            {item.showCount && (
              <span
                className={`ml-auto text-[11px] font-semibold ${
                  active ? "text-sage" : "text-ink-4"
                }`}
              >
                {savedVerses.length}
              </span>
            )}
          </button>
        );
      })}

      {isAuthenticated && (
        <>
      <div className="px-2.5 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-wide text-ink-4">
        Topics
      </div>

      {topics.map((t) => (
        <button
          key={t.id}
          onClick={() => toggleTopic(t.id)}
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13.5px] text-ink-2 transition-colors hover:bg-paper-2 hover:text-black dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <span
            className={`h-[5px] w-[5px] rounded-full ${
              t.active
                ? "bg-gold shadow-[0_0_0_2px_#F4E4B8]"
                : "bg-line-2 dark:bg-zinc-700"
            }`}
          />
          {t.label}
        </button>
      ))}

      <button
        onClick={() => go("/topics")}
        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] font-medium text-ink-4 transition-colors hover:bg-paper-2 hover:text-black dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      >
        <Icon name="plus" size={13} />
        Add topic
      </button>
        </>
      )}
    </div>
  );
}

export function Sidebar() {
  return (
    <aside
      data-tour="sidebar-nav"
      className="sticky top-[92px] hidden flex-col gap-px lg:flex"
    >
      <SidebarContent />
    </aside>
  );
}