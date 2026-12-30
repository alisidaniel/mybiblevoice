import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Avatar } from "../ui/Avatar";
import { ThemeToggle } from "../ui/ThemeToggle";
import { useAuth } from "../../context/AuthContext";
import { GuestActions } from "./GuestActions";
import { useStreak } from "../../hooks/useStreak";
import type { User } from "../../types";

const NAV_ITEMS = [
  { path: "/", label: "Today" },
  { path: "/bible", label: "Bible" },
  { path: "/topics", label: "Topics" },
  { path: "/journal", label: "Journal", authOnly: true },
  { path: "/week", label: "Week", authOnly: true },
];

interface NavbarProps {
  user: User;
  onMenuClick: () => void;
}

export function Navbar({ user, onMenuClick }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const streak = useStreak();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <nav className="sticky top-0 z-50 flex h-16 items-center gap-3 border-b border-line bg-paper/85 px-4 backdrop-blur-xl sm:gap-8 sm:px-7 dark:border-zinc-800 dark:bg-zinc-950/75">
      {/* hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        className="grid h-9 w-9 place-items-center rounded-lg text-ink-3 transition-colors hover:bg-paper-2 hover:text-black lg:hidden dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      >
        <svg
          viewBox="0 0 24 24"
          width={18}
          height={18}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
        >
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>

      {/* logo */}
      <button onClick={() => navigate("/")} className="flex items-center gap-2.5">
        <div className="grid h-7 w-7 place-items-center rounded-[7px] bg-gold text-[13px] font-bold text-black">
          M
        </div>
        <span className="hidden text-[15px] font-semibold tracking-tight sm:inline dark:text-zinc-100">
          MyBibleVoice
        </span>
      </button>

      {/* desktop nav */}
      <div className="hidden items-center gap-0.5 md:flex">
        {NAV_ITEMS.filter((item) => isAuthenticated || !item.authOnly).map((item) => {
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`relative rounded-lg px-3 py-1.5 text-[13.5px] font-medium transition-colors ${
                active
                  ? "bg-paper-2 text-black dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-ink-3 hover:bg-paper-2 hover:text-black dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              }`}
            >
              {item.label}
              {active && (
                <span className="absolute bottom-[2px] left-1/2 h-0.5 w-3.5 -translate-x-1/2 rounded-sm bg-gold" />
              )}
            </button>
          );
        })}
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        {/* streak chip — mobile only */}
        {isAuthenticated && (
          <button
            onClick={onMenuClick}
            aria-label="Open streak details"
            className="mr-1 inline-flex items-center gap-1.5 rounded-full border border-gold bg-white px-2.5 py-1 text-[12px] font-medium text-gold-ink transition-colors hover:border-gold lg:hidden dark:bg-zinc-900"
          >
            <Icon name="flame" size={12} className="text-gold" />
            <span className="tabular-nums">{streak.count}</span>
          </button>
        )}

        <ThemeToggle />
        {isAuthenticated && (
          <IconButton aria-label="Notifications" hasBadge>
            <Icon name="bell" />
          </IconButton>
        )}

        {!isAuthenticated ? <GuestActions /> : (
        <div className="relative" ref={menuRef}>
          <Avatar
            initials={user.avatarInitials}
            onClick={() => setMenuOpen((v) => !v)}
          />
          {menuOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-line bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
              <div className="border-b border-line px-4 py-3 dark:border-zinc-800">
                <div className="text-[13px] font-semibold text-black dark:text-zinc-100">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-[11.5px] text-ink-3 dark:text-zinc-400">
                  {user.email}
                </div>
              </div>
              <MenuItem
                icon="settings"
                label="Profile & settings"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/profile");
                }}
              />
              <MenuItem
                icon="settings"
                label="Settings"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/settings");
                }}
              />
              <MenuItem
                icon="journal"
                label="Weekly letter"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/week/letter");
                }}
              />
              <div className="border-t border-line dark:border-zinc-800">
                <MenuItem
                  icon="arrow-left"
                  label="Sign out"
                  onClick={async () => {
                    setMenuOpen(false);
                    await logout();
                    navigate("/login");
                  }}
                />
              </div>
            </div>
          )}
        </div>
        )}
      </div>
    </nav>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[13px] text-ink-2 transition-colors hover:bg-paper dark:text-zinc-200 dark:hover:bg-zinc-800"
    >
      <Icon name={icon} size={14} className="text-ink-4" />
      {label}
    </button>
  );
}