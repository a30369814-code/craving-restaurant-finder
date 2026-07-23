import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";

const JWT_SECRET =
  process.env.JWT_SECRET || "craving-local-demo-secret-change-before-deployment";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@craving.local").toLowerCase();

export interface AuthTokenPayload {
  userId: string;
  email: string;
}

export async function hashPassword(plain: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plain, salt);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function signToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): AuthTokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
  } catch {
    return null;
  }
}

/** Reads the `auth_token` cookie or `Authorization: Bearer` header from a request. */
export function getAuthFromRequest(req: NextRequest): AuthTokenPayload | null {
  const cookieToken = req.cookies.get("auth_token")?.value;
  const headerToken = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const token = cookieToken || headerToken;
  if (!token) return null;
  return verifyToken(token);
}

export const AUTH_COOKIE_NAME = "auth_token";
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, matches default JWT_EXPIRES_IN
