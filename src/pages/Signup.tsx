import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthShell, Field } from "./Login";
import { Icon } from "../components/ui/Icon";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signup(firstName, email, password);
      navigate("/onboarding", { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Begin your daily walk."
      subtitle="A verse, a reflection, and a story — shaped for you."
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field
          label="First name"
          value={firstName}
          onChange={setFirstName}
          autoComplete="given-name"
        />
        <Field
          label="Email"
          value={email}
          onChange={setEmail}
          type="email"
          autoComplete="email"
        />
        <Field
          label="Password"
          value={password}
          onChange={setPassword}
          type="password"
          autoComplete="new-password"
        />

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
          {loading ? "Creating account…" : "Create account"}
          {!loading && <Icon name="arrow-right" size={14} />}
        </button>

        <div className="mt-1 text-center text-[12.5px] text-ink-3">
          Already have one?{" "}
          <Link to="/login" className="font-medium text-black hover:underline">
            Sign in
          </Link>
        </div>

        <p className="mt-1 text-center text-[11.5px] leading-relaxed text-ink-4">
          By creating an account you agree to our{" "}
          <Link to="/terms" className="underline hover:text-black">
            Terms
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="underline hover:text-black">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthShell>
  );
}