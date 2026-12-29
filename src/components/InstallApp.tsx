import { useEffect, useState } from "react";
import { Icon } from "./ui/Icon";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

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

/**
 * Renders an "Install app" action row when the app is installable,
 * and nothing otherwise. Matches the ActionRow styling in Profile.
 */
export function InstallApp() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandalone()) {
      setInstalled(true);
      return;
    }
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      setVisible(false);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    if (isIOS()) setVisible(true);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || !visible) return null;

  const handleClick = async () => {
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setPromptEvent(null);
    } else if (isIOS()) {
      setShowIOSModal(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="flex w-full items-center gap-4 rounded-[14px] border border-line bg-white p-4 text-left transition-all hover:border-gold hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gold text-black shadow-gold">
          <Icon name="arrow-right" size={15} />
        </span>
        <span className="flex-1">
          <span className="block text-[13.5px] font-medium text-black dark:text-zinc-100">
            Install app
          </span>
          <span className="block text-[12.5px] text-ink-4">
            Add MyBibleVoice to your home screen for quick access
          </span>
        </span>
        <Icon name="arrow-right" size={14} className="text-ink-4" />
      </button>

      {showIOSModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 pb-24"
          onClick={() => setShowIOSModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-2 font-serif text-[20px] text-black dark:text-zinc-100">
              Install MyBibleVoice
            </h3>
            <p className="mb-4 text-[13.5px] leading-relaxed text-ink-2 dark:text-zinc-300">
              On iPhone, add the app to your home screen:
            </p>
            <ol className="mb-5 space-y-2 text-[13.5px] text-ink-2 dark:text-zinc-300">
              <li className="flex gap-2">
                <span className="font-semibold text-gold-ink">1.</span>
                Tap the <strong>Share</strong> button at the bottom of Safari.
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-gold-ink">2.</span>
                Scroll down and tap <strong>Add to Home Screen</strong>.
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-gold-ink">3.</span>
                Tap <strong>Add</strong> — the icon appears on your home screen.
              </li>
            </ol>
            <button
              onClick={() => setShowIOSModal(false)}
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