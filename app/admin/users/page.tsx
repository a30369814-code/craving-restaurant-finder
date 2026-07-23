"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users } from "lucide-react";

type AdminUser = {
  id: string;
  name: string | null;
  email: string;
  createdAt: string;
  lastLocatedAt: string | null;
};

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/users")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load users");
        setUsers(data.users);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-ink bg-grain px-6 py-8 text-paper md:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-chili">Admin dashboard</p>
            <h1 className="mt-2 flex items-center gap-3 font-display text-3xl font-bold">
              <Users size={28} /> Registered users
            </h1>
          </div>
          <Link href="/" className="rounded-full border border-paper/20 px-4 py-2 font-mono text-xs">
            Back home
          </Link>
        </div>

        {loading && <p className="mt-10 text-paper/60">Loading users…</p>}
        {error && <p className="mt-10 rounded-xl border border-chili/40 p-4 text-chili">{error}</p>}

        {!loading && !error && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-paper/15">
            <div className="border-b border-paper/10 bg-paper/5 px-5 py-3 font-mono text-xs uppercase text-paper/60">
              {users.length} registered account{users.length === 1 ? "" : "s"}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-paper/5 font-mono text-xs uppercase text-paper/50">
                  <tr>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Joined</th>
                    <th className="px-5 py-3">Location used</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-t border-paper/10">
                      <td className="px-5 py-4">{user.name || "—"}</td>
                      <td className="px-5 py-4 font-mono text-xs">{user.email}</td>
                      <td className="px-5 py-4">{new Date(user.createdAt).toLocaleString()}</td>
                      <td className="px-5 py-4">{user.lastLocatedAt ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
