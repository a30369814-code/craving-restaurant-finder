"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-ink bg-grain">
      <Navbar />
      <main className="mx-auto flex max-w-sm flex-col px-6 pt-16 text-paper">
        <h1 className="font-display text-3xl font-bold">Choose a new password</h1>
        <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-lg border border-paper/15 bg-paper/5 px-4 py-3 text-paper focus:border-chili focus:outline-none"
            placeholder="At least 8 characters"
          />
          {error && <p className="text-sm text-chili">{error}</p>}
          <button disabled={loading} className="rounded-full bg-chili py-3 font-mono text-sm uppercase text-ink disabled:opacity-50">
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
      </main>
    </div>
  );
}
