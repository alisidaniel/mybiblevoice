import { Link } from "react-router-dom";
import { Icon } from "../components/ui/Icon";

const FAQS: Array<{ q: string; a: string }> = [
  {
    q: "What is MyBibleVoice?",
    a: "MyBibleVoice is a daily Bible verse and AI-powered topic study app. It delivers a personalized verse each day, deep studies on any topic (anxiety, grace, purpose, grief, and more), Bible stories, reading plans, and a journal — all grounded in Scripture.",
  },
  {
    q: "Is MyBibleVoice free?",
    a: "Yes — free to start. The daily verse, Bible stories, and reading plans are free. AI topic studies use credits, and you can purchase credit packs from the Billing page.",
  },
  {
    q: "What Bible translations are available?",
    a: "Four public-domain or open-license translations: KJV (King James Version), WEB (World English Bible), ASV (American Standard Version), and BSB (Berean Standard Bible). You can switch translations in your Preferences.",
  },
  {
    q: "How is MyBibleVoice different from other Bible apps?",
    a: "MyBibleVoice uses AI to trace a topic through Scripture — historical context, cross-references, themes, and modern application — rather than just showing a single verse. It also personalizes the daily verse, offers guided reading plans, and keeps a private journal.",
  },
  {
    q: "Can I install it as an app on my phone?",
    a: "Yes. MyBibleVoice is a Progressive Web App. On iPhone (Safari): tap Share → Add to Home Screen. On Android (Chrome): tap the menu → Install app. You can find the install option in Profile → Account.",
  },
  {
    q: "Does MyBibleVoice work offline?",
    a: "Partially. As a Progressive Web App, it caches its shell so you can open it quickly. Verses, studies, and your account data are loaded from the server and require an internet connection.",
  },
  {
    q: "How does the AI topic study work?",
    a: "You enter a topic (like 'anxiety' or 'forgiveness'). MyBibleVoice finds relevant verses from a curated pool and well-known passages, then an AI model writes a study tracing the topic through Scripture — with context, cross-references, and application. Studies are cached so popular topics are instant and free after the first generation.",
  },
  {
    q: "Are the studies accurate?",
    a: "MyBibleVoice grounds studies in actual verses from the Bible and asks the AI to use only the passages provided. It is a study aid, not a replacement for your own reading of Scripture, your pastor, or trusted teachers. Always verify and reflect on the Word yourself.",
  },
  {
    q: "What do you do with my data?",
    a: "Your journal, saved verses, preferences, and topic history are stored to give you a personalized experience. We do not sell your data. See the Privacy Policy for details.",
  },
  {
    q: "How do I delete my account or data?",
    a: "Email us at support@mybiblevoice.com and we will remove your account and associated data. You can also clear your local session by signing out.",
  },
];

export default function FAQ() {
  return (
    <div className="min-h-screen bg-paper dark:bg-zinc-950">
      <div className="mx-auto max-w-[720px] px-5 py-12 sm:py-16">
        <Link
          to="/"
          className="mb-10 inline-flex items-center gap-2.5"
        >
          <span className="grid h-7 w-7 place-items-center rounded-[7px] bg-gold text-[13px] font-bold text-black shadow-gold">
            M
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-black dark:text-zinc-100">
            MyBibleVoice
          </span>
        </Link>

        <div className="mb-10">
          <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-ink">
            <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
            Help
          </div>
          <h1 className="font-serif text-[32px] leading-tight tracking-tight text-black dark:text-zinc-100">
            Frequently asked questions
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-ink-2 dark:text-zinc-300">
            Everything you need to know about MyBibleVoice.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="group rounded-[14px] border border-line bg-white p-4 transition-colors open:border-gold dark:border-zinc-800 dark:bg-zinc-900"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[14px] font-medium text-black dark:text-zinc-100">
                {item.q}
                <span className="shrink-0 text-ink-4 transition-transform group-open:rotate-45">
                  <Icon name="plus" size={15} />
                </span>
              </summary>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2 dark:text-zinc-300">
                {item.a}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-12 rounded-[14px] border border-line bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-2 font-serif text-[20px] leading-tight tracking-tight text-black dark:text-zinc-100">
            Still have questions?
          </h2>
          <p className="mb-4 text-[13.5px] leading-relaxed text-ink-2 dark:text-zinc-300">
            Reach out and we'll get back to you.
          </p>
          <a
            href="mailto:support@mybiblevoice.com"
            className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-[13px] font-medium text-black shadow-gold transition-opacity hover:opacity-90"
          >
            <Icon name="arrow-right" size={13} />
            support@mybiblevoice.com
          </a>
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-[12.5px] text-ink-4">
          <Link to="/terms" className="hover:text-black hover:underline dark:hover:text-zinc-100">
            Terms of Service
          </Link>
          <Link to="/privacy" className="hover:text-black hover:underline dark:hover:text-zinc-100">
            Privacy Policy
          </Link>
          <Link to="/" className="hover:text-black hover:underline dark:hover:text-zinc-100">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}