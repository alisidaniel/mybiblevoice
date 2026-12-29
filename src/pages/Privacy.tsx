import { Link } from "react-router-dom";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-paper dark:bg-zinc-950">
      <div className="mx-auto max-w-[720px] px-5 py-12 sm:py-16">
        <Link to="/" className="mb-10 inline-flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-[7px] bg-gold text-[13px] font-bold text-black shadow-gold">
            M
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-black dark:text-zinc-100">
            MyBibleVoice
          </span>
        </Link>

        <div className="mb-8">
          <h1 className="font-serif text-[32px] leading-tight tracking-tight text-black dark:text-zinc-100">
            Privacy Policy
          </h1>
          <p className="mt-2 text-[13px] text-ink-4">
            Last updated: December 2026
          </p>
        </div>

        <div className="prose prose-sm max-w-none space-y-6 text-[14px] leading-relaxed text-ink-2 dark:text-zinc-300 [&_h2]:mb-2 [&_h2]:mt-8 [&_h2]:font-serif [&_h2]:text-[20px] [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-black dark:[&_h2]:text-zinc-100 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
          <p>
            MyBibleVoice ("we," "us," "our") is committed to protecting your
            privacy. This Privacy Policy explains what information we collect,
            how we use it, and the choices you have. By using the Service, you
            agree to this Policy.
          </p>

          <h2>1. Information We Collect</h2>
          <p><strong>Account information</strong> — your email address and first name when you sign up.</p>
          <p>
            <strong>Content you create</strong> — journal entries, saved verses
            and stories, community posts and comments, and your preferences
            (topics, translation, depth, frequency).
          </p>
          <p>
            <strong>Usage data</strong> — topics you study, verses you mark as
            read, reading progress, streak activity, and community interactions.
          </p>
          {/* <p>
            <strong>Payment data</strong> — when you purchase credits, payments
            are processed by our payment provider (Stripe). We do not store your
            card details; we receive a confirmation of the payment and the pack
            purchased.
          </p> */}

          <h2>2. How We Use Information</h2>
          <ul>
            <li>To provide and personalize the Service (daily verse, studies, plans).</li>
            <li>To operate your account, credits, and community features.</li>
            <li>To generate AI topic studies (your topic is sent to our AI provider).</li>
            <li>To send transactional emails (welcome, password reset).</li>
            <li>To improve the Service and fix issues.</li>
          </ul>

          <h2>3. Sharing</h2>
          <p>
            We do not sell your personal information. We share information only
            with service providers that help us operate the Service — including
            our hosting provider (Railway), our AI provider (OpenAI), our email
            provider (Resend), and our payment provider (Stripe) — and only as
            needed to provide the Service.
          </p>
          <p>
            Content you post publicly in the Community is visible to other
            users of the Service. Journal entries, saved verses, and preferences
            are private to your account.
          </p>

          <h2>4. Data Retention</h2>
          <p>
            We retain your account information and content for as long as your
            account is active. If you delete your account, we will remove your
            personal information and content, except where we are required to
            retain it by law.
          </p>

          <h2>5. Security</h2>
          <p>
            We use industry-standard measures to protect your information,
            including hashed passwords and encrypted connections. No method of
            transmission or storage is 100% secure; we cannot guarantee absolute
            security.
          </p>

          <h2>6. Your Rights</h2>
          <p>
            Depending on where you live, you may have the right to access,
            correct, or delete your personal information, or to object to or
            restrict certain processing. To exercise these rights, contact us at{" "}
            <a
              href="mailto:support@mybiblevoice.com"
              className="font-medium text-black underline dark:text-zinc-100"
            >
              support@mybiblevoice.com
            </a>
            .
          </p>

          <h2>7. Children</h2>
          <p>
            The Service is not directed to children under 13. We do not
            knowingly collect personal information from children under 13. If
            you believe a child has provided us information, contact us and we
            will delete it.
          </p>

          <h2>8. Cookies &amp; Local Storage</h2>
          <p>
            We use browser local storage to keep you signed in and to remember
            preferences on your device. We do not use third-party advertising
            cookies.
          </p>

          <h2>9. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will revise
            the "Last updated" date above. Your continued use of the Service
            after changes take effect constitutes acceptance of the updated
            Policy.
          </p>

          <h2>10. Contact</h2>
          <p>
            Questions about this Policy? Email us at{" "}
            <a
              href="mailto:support@mybiblevoice.com"
              className="font-medium text-black underline dark:text-zinc-100"
            >
              support@mybiblevoice.com
            </a>
            .
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-4 text-[12.5px] text-ink-4">
          <Link to="/terms" className="hover:text-black hover:underline dark:hover:text-zinc-100">
            Terms of Service
          </Link>
          <Link to="/faq" className="hover:text-black hover:underline dark:hover:text-zinc-100">
            FAQ
          </Link>
          <Link to="/" className="hover:text-black hover:underline dark:hover:text-zinc-100">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}