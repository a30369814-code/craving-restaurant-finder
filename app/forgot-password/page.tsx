"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    if (error) setError(error.message);
    else setMessage("If an account exists for that email, a reset link has been sent.");
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-ink bg-grain">
      <Navbar />
      <main className="mx-auto flex max-w-sm flex-col px-6 pt-16 text-paper">
        <h1 className="font-display text-3xl font-bold">Reset your password</h1>
        <p className="mt-2 text-sm text-paper/60">We will send a secure reset link to your email.</p>
        <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-lg border border-paper/15 bg-paper/5 px-4 py-3 text-paper focus:border-chili focus:outline-none"
            placeholder="you@example.com"
          />
          {error && <p className="text-sm text-chili">{error}</p>}
          {message && <p className="text-sm text-basil">{message}</p>}
          <button disabled={loading} className="rounded-full bg-chili py-3 font-mono text-sm uppercase text-ink disabled:opacity-50">
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>
        <Link href="/login" className="mt-6 text-center text-sm text-chili hover:underline">Back to login</Link>
      </main>
    </div>
  );
}
