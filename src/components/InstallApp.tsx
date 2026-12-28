import { useEffect, useState } from "react";
import { Icon } from "./ui/Icon";

// The beforeinstallprompt event isn't in the TS lib types.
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

export function InstallApp() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Already running as an installed app — hide the button.
    if (isStandalone()) {
      setInstalled(true);
      return;
    }

    // Android / Chromium: capture the install prompt.
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    // Fired after the user installs (from the prompt or manually).
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    // iOS has no beforeinstallprompt — show the button always (until installed)
    // so the user can tap it and see the Share → Add to Home Screen steps.
    if (isIOS()) setVisible(true);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || !visible) return null;

  const handleClick = async () => {
    if (promptEvent) {
      // Android / Chromium: trigger the native install dialog.
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setPromptEvent(null);
    } else if (isIOS()) {
      // iOS: no programmatic install — show instructions.
      setShowIOSModal(true);
    }
  };

  return (
    <>
      {/* The "Install app" button — place it wherever you want it. */}
      <button
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-full border border-gold bg-white px-3 py-1.5 text-[12.5px] font-medium text-gold-ink transition-colors hover:bg-gold hover:text-black"
      >
        <Icon name="arrow-right" size={13} />
        Install app
      </button>

      {/* iOS instructions modal */}
      {showIOSModal && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-4 sm:items-center"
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