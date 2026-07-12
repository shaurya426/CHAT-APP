import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form.username, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-mist-50 dark:bg-ink-950 px-4">
      <div className="absolute right-6 top-6">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm rounded-2xl border border-mist-200 dark:border-ink-700 bg-white dark:bg-ink-900 p-8 shadow-panel dark:shadow-panel-dark">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-signal-500">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2">
              <path d="M4 12a8 8 0 1114 5.3L21 19l-2-2.7A8 8 0 014 12z" />
            </svg>
          </div>
          <span className="font-display text-xl font-semibold tracking-tight">ChatWave</span>
        </div>
        <h1 className="font-display text-lg font-semibold">Create your account</h1>
        <p className="mb-6 mt-1 text-sm text-ink-900/50 dark:text-mist-100/50">
          Takes about ten seconds.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-900/60 dark:text-mist-100/60">Username</label>
            <input
              required
              minLength={3}
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full rounded-xl border border-mist-200 dark:border-ink-700 bg-mist-50 dark:bg-ink-800 px-3.5 py-2.5 text-sm outline-none focus:border-signal-400"
              placeholder="janedoe"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-900/60 dark:text-mist-100/60">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-mist-200 dark:border-ink-700 bg-mist-50 dark:bg-ink-800 px-3.5 py-2.5 text-sm outline-none focus:border-signal-400"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-900/60 dark:text-mist-100/60">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-mist-200 dark:border-ink-700 bg-mist-50 dark:bg-ink-800 px-3.5 py-2.5 text-sm outline-none focus:border-signal-400"
              placeholder="At least 6 characters"
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-signal-500 py-2.5 text-sm font-medium text-white transition-colors hover:bg-signal-600 disabled:opacity-60"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-900/50 dark:text-mist-100/50">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-signal-500 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
