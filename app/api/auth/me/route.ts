import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role")
    .eq("id", user.id)
    .single();

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email!,
      name: profile?.name ?? user.user_metadata?.name ?? null,
      isAdmin: profile?.role === "admin",
    },
  });
}

export async function PATCH() {
  // Precise location is intentionally not persisted in the user profile.
  return NextResponse.json({ ok: true });
}
