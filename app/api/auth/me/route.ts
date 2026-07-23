import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_EMAIL, getAuthFromRequest } from "@/lib/auth";
import { findUserById, updateUserLocation } from "@/lib/userStore";

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const storedUser = await findUserById(auth.userId);

  if (!storedUser) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const user = {
    id: storedUser.id,
    email: storedUser.email,
    name: storedUser.name,
    lastLatitude: storedUser.lastLatitude,
    lastLongitude: storedUser.lastLongitude,
    lastLocatedAt: storedUser.lastLocatedAt,
  };
  return NextResponse.json({
    user: { ...user, isAdmin: user.email.toLowerCase() === ADMIN_EMAIL },
  });
}

const locationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

/** Called by the client once the browser Geolocation API grants a position. */
export async function PATCH(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = locationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const updated = await updateUserLocation(
    auth.userId,
    parsed.data.latitude,
    parsed.data.longitude
  );
  if (!updated) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const user = {
    id: updated.id,
    lastLatitude: updated.lastLatitude,
    lastLongitude: updated.lastLongitude,
    lastLocatedAt: updated.lastLocatedAt,
  };

  return NextResponse.json({ user });
}
