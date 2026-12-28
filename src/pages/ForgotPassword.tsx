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
      <div className="mx-auto max-w-sm px-6 py-24 text-center">
        <h1 className="mb-3 font-serif text-[28px] text-zinc-900">Check your email</h1>
        <p className="mb-6 text-[14px] text-zinc-500">
          If an account exists for <strong>{email}</strong>, we've sent a reset link.
        </p>
        <Link to="/login" className="text-[13px] font-medium text-zinc-900 hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-sm px-6 py-24">
      <h1 className="mb-2 font-serif text-[28px] text-zinc-900">Forgot password?</h1>
      <p className="mb-6 text-[13.5px] text-zinc-500">
        Enter your email and we'll send you a reset link.
      </p>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-[16px] focus:border-zinc-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-zinc-900 px-4 py-2.5 text-[13.5px] font-medium text-zinc-50 disabled:opacity-50"
        >
          {loading ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <div className="mt-4 text-center text-[12.5px] text-zinc-500">
        <Link to="/login" className="hover:underline">Back to sign in</Link>
      </div>
    </div>
  );
}