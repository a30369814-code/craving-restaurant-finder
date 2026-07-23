"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
      setSuccess("Account created. Check your email to confirm your account, then log in.");
      setName("");
      setEmail("");
      setPassword("");
    } catch (err: any) {
      setError(err.message || "Could not create your account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ink bg-grain">
      <Navbar />
      <main className="mx-auto flex max-w-sm flex-col px-6 pt-16">
        <h1 className="font-display text-3xl font-bold text-paper">Create your account</h1>
        <p className="mt-2 text-sm text-paper/60">Save searches and speed up future cravings.</p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-xs uppercase tracking-wide text-paper/50">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-paper/15 bg-paper/5 px-4 py-3 text-paper focus:border-chili focus:outline-none"
              placeholder="Alex Rivera"
            />
          </label>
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
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-paper/15 bg-paper/5 px-4 py-3 text-paper focus:border-chili focus:outline-none"
              placeholder="At least 8 characters"
            />
          </label>

          {error && <p className="text-sm text-chili">{error}</p>}
          {success && <p className="rounded-lg border border-basil/30 bg-basil/10 p-3 text-sm text-basil">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-full bg-chili py-3 font-mono text-sm font-medium uppercase tracking-wide text-ink transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? "Creating account…" : "Sign up"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-paper/50">
          Already have an account?{" "}
          <Link href="/login" className="text-chili hover:underline">
            Log in
          </Link>
        </p>
      </main>
    </div>
  );
}
