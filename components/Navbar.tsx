"use client";

import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import type { AuthUser } from "@/types";

export default function Navbar({ user }: { user?: AuthUser | null }) {
  return (
    <header className="flex items-center justify-between px-6 py-5 md:px-10">
      <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-paper">
        <UtensilsCrossed size={20} className="text-chili" />
        Craving
      </Link>

      <nav className="flex items-center gap-3 font-mono text-xs uppercase tracking-wider text-paper/70">
        {user ? (
          <>
            {user.isAdmin && (
              <Link href="/admin/users" className="rounded-full px-3 py-1.5 transition hover:text-paper">
                Users
              </Link>
            )}
            <span className="rounded-full border border-paper/20 px-3 py-1.5">
              Hi, {user.name || user.email.split("@")[0]}
            </span>
            <button
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                window.location.href = "/";
              }}
              className="rounded-full px-3 py-1.5 transition hover:text-paper"
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="rounded-full px-3 py-1.5 transition hover:text-paper">
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-chili px-4 py-1.5 text-ink transition hover:brightness-110"
            >
              Sign up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
