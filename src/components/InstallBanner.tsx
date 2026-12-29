import { useEffect, useState } from "react";
import { Icon } from "./ui/Icon";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "mybiblevoice:install-banner-dismissed";

function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone === true
  );
}

export function InstallBanner() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [showIOS, setShowIOS] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    if (localStorage.getItem(DISMISS_KEY) === "1") {
      setDismissed(true);
      return;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    const onInstalled = () => setVisible(false);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    // iOS has no prompt event — always show (until dismissed)
    if (isIOS()) setVisible(true);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (dismissed || !visible) return null;

  const install = async () => {
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") setVisible(false);
      setPromptEvent(null);
    } else if (isIOS()) {
      setShowIOS(true);
    }
  };

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  };

  return (
    <>
      {/* Only on mobile (lg:hidden) — the desktop install icon is in the address bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-gold text-[15px] font-bold text-black shadow-gold">
            M
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-black dark:text-zinc-100">
              Add MyBibleVoice to your home screen
            </div>
            <div className="text-[11.5px] text-ink-3">Faster access, everyday</div>
          </div>
          <button
            onClick={install}
            className="shrink-0 rounded-lg bg-gold px-3 py-1.5 text-[12px] font-semibold text-black shadow-gold"
          >
            Install
          </button>
          <button
            onClick={dismiss}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-4 hover:bg-paper-2 hover:text-black"
            aria-label="Dismiss install banner"
          >
            <Icon name="x" size={14} />
          </button>
        </div>
      </div>

      {showIOS && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 pb-24"
          onClick={() => setShowIOS(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-2 font-serif text-[20px] text-black dark:text-zinc-100">
              Install MyBibleVoice
            </h3>
            <p className="mb-4 text-[13.5px] leading-relaxed text-ink-2">
              On iPhone, add the app to your home screen:
            </p>
            <ol className="mb-5 space-y-2 text-[13.5px] text-ink-2">
              <li className="flex gap-2"><span className="font-semibold text-gold-ink">1.</span> Tap the <strong>Share</strong> button at the bottom of Safari.</li>
              <li className="flex gap-2"><span className="font-semibold text-gold-ink">2.</span> Scroll down and tap <strong>Add to Home Screen</strong>.</li>
              <li className="flex gap-2"><span className="font-semibold text-gold-ink">3.</span> Tap <strong>Add</strong>.</li>
            </ol>
            <button
              onClick={() => setShowIOS(false)}
              className="w-full rounded-lg bg-gold px-4 py-2.5 text-[13.5px] font-medium text-black shadow-gold"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}