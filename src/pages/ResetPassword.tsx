import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { http } from "../services/api";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!token) {
    return (
      <div className="min-h-screen bg-paper dark:bg-zinc-950">
        <div className="mx-auto max-w-sm px-6 py-24 text-center">
          <p className="text-[14px] text-ink-3">Missing reset token.</p>
          <Link
            to="/forgot-password"
            className="mt-4 inline-block text-[13px] font-medium text-black hover:underline dark:text-zinc-100"
          >
            Request a new link
          </Link>
        </div>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords don't match");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await http.post("/api/auth/reset-password", { token, new_password: password });
      navigate("/login", { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper dark:bg-zinc-950">
      <div className="mx-auto max-w-sm px-6 py-24">
        <Link to="/" className="mb-10 flex items-center gap-2.5">
          <div className="grid h-7 w-7 place-items-center rounded-[7px] bg-gold text-[13px] font-bold text-black shadow-gold">
            M
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-black dark:text-zinc-100">
            MyBibleVoice
          </span>
        </Link>

        <h1 className="mb-2 font-serif text-[30px] leading-tight text-black dark:text-zinc-100">
          Set a new password
        </h1>
        <p className="mb-6 text-[13.5px] text-ink-3">
          Choose something you'll remember.
        </p>

        <form onSubmit={submit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-4">
              New password
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              className="rounded-lg border border-line bg-white px-3.5 py-2.5 text-[16px] text-black placeholder:text-ink-4 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-4">
              Confirm password
            </span>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat your password"
              required
              className="rounded-lg border border-line bg-white px-3.5 py-2.5 text-[16px] text-black placeholder:text-ink-4 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-[13.5px] font-medium text-black shadow-gold transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Saving…" : "Reset password"}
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