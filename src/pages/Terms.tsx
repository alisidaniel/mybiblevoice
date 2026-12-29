import { Link } from "react-router-dom";

export default function Terms() {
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
            Terms of Service
          </h1>
          <p className="mt-2 text-[13px] text-ink-4">
            Last updated: December 2026
          </p>
        </div>

        <div className="prose prose-sm max-w-none space-y-6 text-[14px] leading-relaxed text-ink-2 dark:text-zinc-300 [&_h2]:mb-2 [&_h2]:mt-8 [&_h2]:font-serif [&_h2]:text-[20px] [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-black dark:[&_h2]:text-zinc-100 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
          <p>
            Welcome to MyBibleVoice. These Terms of Service ("Terms") govern your
            use of the MyBibleVoice website, app, and services (collectively, the
            "Service"). By creating an account or using the Service, you agree to
            these Terms. If you do not agree, do not use the Service.
          </p>

          <h2>1. The Service</h2>
          <p>
            MyBibleVoice is a daily Bible verse and AI-powered Bible study app. It
            provides a daily verse, AI-generated topic studies, Bible stories,
            reading plans, a journal, and community features. The Service is a
            study aid and is not a substitute for your own reading of Scripture,
            pastoral counsel, or professional advice.
          </p>

          <h2>2. Accounts</h2>
          <ul>
            <li>You must provide accurate information when creating an account.</li>
            <li>You are responsible for keeping your password secure.</li>
            <li>You are responsible for all activity under your account.</li>
            <li>You must be at least 13 years old to use the Service.</li>
          </ul>

          <h2>3. User Content</h2>
          <p>
            You may create content through the Service — journal entries, saved
            verses, community posts, comments, and reflections ("User Content").
            You retain ownership of your User Content. By posting User Content
            publicly (e.g. in the community), you grant MyBibleVoice a worldwide,
            non-exclusive, royalty-free license to display, distribute, and
            promote that content within the Service.
          </p>
          <p>
            You are responsible for your User Content. Do not post content that
            is unlawful, harmful, abusive, hateful, or that infringes the rights
            of others. We may remove content that violates these Terms.
          </p>

          <h2>4. AI-Generated Content</h2>
          <p>
            The Service uses third-party AI models to generate topic studies and
            reflections. AI-generated content may contain errors or inaccuracies.
            It is provided for study and reflection and should not be treated as
            authoritative. Always verify against Scripture and trusted teaching.
            MyBibleVoice does not guarantee the accuracy, completeness, or
            suitability of AI-generated content.
          </p>

          {/* <h2>5. Credits &amp; Payments</h2>
          <p>
            Certain features (AI topic studies) use credits. You may purchase
            credit packs through the Service. Purchases are processed by our
            third-party payment provider and are subject to their terms.
            Credits are non-transferable and have no cash value. We may change
            credit pricing and the cost of features at any time.
          </p> */}

          <h2>6. Acceptable Use</h2>
          <p>You agree not to:</p>
          <ul>
            <li>Use the Service for any unlawful or harmful purpose.</li>
            <li>Attempt to gain unauthorized access to the Service or other accounts.</li>
            <li>Abuse, overload, or interfere with the Service or its infrastructure.</li>
            <li>Scrape, copy, or redistribute the Service's content without permission.</li>
            <li>Impersonate others or misrepresent your affiliation.</li>
          </ul>

          <h2>7. Intellectual Property</h2>
          <p>
            The Service — including its design, text, graphics, and software — is
            owned by MyBibleVoice and its licensors. Bible translations are used
            under their respective public-domain or open licenses. You may not
            copy, modify, or distribute the Service except as permitted by these
            Terms.
          </p>

          <h2>8. Disclaimers</h2>
          <p>
            The Service is provided "as is" and "as available," without
            warranties of any kind, express or implied. MyBibleVoice does not
            warrant that the Service will be uninterrupted, error-free, or free
            of harmful components. Your use of the Service is at your own risk.
          </p>

          <h2>9. Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by law, MyBibleVoice shall not be
            liable for any indirect, incidental, special, or consequential
            damages arising from your use of the Service. Our total liability
            for any claim arising from these Terms shall not exceed the amount
            you paid to MyBibleVoice in the twelve months preceding the claim.
          </p>

          <h2>10. Termination</h2>
          <p>
            You may stop using the Service at any time. We may suspend or
            terminate your account if you violate these Terms. Upon termination,
            your right to use the Service ceases immediately.
          </p>

          <h2>11. Changes to These Terms</h2>
          <p>
            We may update these Terms from time to time. When we do, we will
            revise the "Last updated" date above. Your continued use of the
            Service after changes take effect constitutes acceptance of the
            updated Terms.
          </p>

          <h2>12. Contact</h2>
          <p>
            Questions about these Terms? Email us at{" "}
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
          <Link to="/privacy" className="hover:text-black hover:underline dark:hover:text-zinc-100">
            Privacy Policy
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