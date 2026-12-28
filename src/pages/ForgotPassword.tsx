import { useState } from "react";
import { Link } from "react-router-dom";
import { http } from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await http.post("/api/auth/forgot-password", { email });
      setSent(true);
    } catch {
      setSent(true); // always show success — no enumeration
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-paper dark:bg-zinc-950">
        <div className="mx-auto max-w-sm px-6 py-24 text-center">
          <span className="mb-6 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-ink">
            <span className="h-[5px] w-[5px] rotate-45 rounded-[1px] bg-gold" aria-hidden />
            Check your inbox
          </span>
          <h1 className="mb-3 font-serif text-[28px] text-black dark:text-zinc-100">
            Check your email
          </h1>
          <p className="mb-6 text-[14px] text-ink-3">
            If an account exists for <strong className="text-black dark:text-zinc-100">{email}</strong>,
            we've sent a reset link.
          </p>
          <Link
            to="/login"
            className="text-[13px] font-medium text-black hover:underline dark:text-zinc-100"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper dark:bg-zinc-950">
      <div className="mx-auto max-w-sm px-6 py-24">
        <Link to="/login" className="mb-10 flex items-center gap-2.5">
          <div className="grid h-7 w-7 place-items-center rounded-[7px] bg-gold text-[13px] font-bold text-black shadow-gold">
            M
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-black dark:text-zinc-100">
            MyBibleVoice
          </span>
        </Link>

        <h1 className="mb-2 font-serif text-[30px] leading-tight text-black dark:text-zinc-100">
          Forgot password?
        </h1>
        <p className="mb-6 text-[13.5px] text-ink-3">
          Enter your email and we'll send you a reset link.
        </p>

        <form onSubmit={submit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-4">
              Email
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="rounded-lg border border-line bg-white px-3.5 py-2.5 text-[16px] text-black placeholder:text-ink-4 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-[13.5px] font-medium text-black shadow-gold transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>

        <div className="mt-4 text-center text-[12.5px] text-ink-3">
          <Link to="/login" className="hover:text-black hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}