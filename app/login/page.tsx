"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Could not log in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ink bg-grain">
      <Navbar />
      <main className="mx-auto flex max-w-sm flex-col px-6 pt-16">
        <h1 className="font-display text-3xl font-bold text-paper">Welcome back</h1>
        <p className="mt-2 text-sm text-paper/60">Log in to pick up your saved searches.</p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs uppercase tracking-wide text-paper/50">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-paper/15 bg-paper/5 px-4 py-3 text-paper focus:border-chili focus:outline-none"
              placeholder="you@example.com"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs uppercase tracking-wide text-paper/50">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-paper/15 bg-paper/5 px-4 py-3 text-paper focus:border-chili focus:outline-none"
              placeholder="••••••••"
            />
          </label>

          {error && <p className="text-sm text-chili">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-full bg-chili py-3 font-mono text-sm font-medium uppercase tracking-wide text-ink transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-paper/50">
          No account yet?{" "}
          <Link href="/signup" className="text-chili hover:underline">
            Sign up
          </Link>
        </p>
        <Link href="/forgot-password" className="mt-3 text-center text-sm text-chili hover:underline">
          Forgot your password?
        </Link>
      </main>
    </div>
  );
}
