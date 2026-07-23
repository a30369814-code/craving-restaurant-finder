import { NextRequest, NextResponse } from "next/server";
import { ADMIN_EMAIL, getAuthFromRequest } from "@/lib/auth";
import { listUsers } from "@/lib/userStore";

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) {
    return NextResponse.json({ error: "Please log in first" }, { status: 401 });
  }
  if (auth.email.toLowerCase() !== ADMIN_EMAIL) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const users = (await listUsers()).map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    lastLocatedAt: user.lastLocatedAt,
  }));

  return NextResponse.json({ users });
}
