import { randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export type StoredUser = {
  id: string;
  email: string;
  passwordHash: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
  lastLatitude: number | null;
  lastLongitude: number | null;
  lastLocatedAt: string | null;
};

const dataDirectory = path.join(process.cwd(), "data");
const usersFile = path.join(dataDirectory, "users.json");

async function readUsers(): Promise<StoredUser[]> {
  try {
    return JSON.parse(await readFile(usersFile, "utf8")) as StoredUser[];
  } catch (error: any) {
    if (error?.code === "ENOENT") return [];
    throw error;
  }
}

async function writeUsers(users: StoredUser[]) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(usersFile, JSON.stringify(users, null, 2), "utf8");
}

export async function findUserByEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  return (await readUsers()).find((user) => user.email === normalizedEmail) || null;
}

export async function findUserById(id: string) {
  return (await readUsers()).find((user) => user.id === id) || null;
}

export async function createUser(input: {
  email: string;
  passwordHash: string;
  name?: string;
}) {
  const users = await readUsers();
  const now = new Date().toISOString();
  const user: StoredUser = {
    id: randomUUID(),
    email: input.email.trim().toLowerCase(),
    passwordHash: input.passwordHash,
    name: input.name?.trim() || null,
    createdAt: now,
    updatedAt: now,
    lastLatitude: null,
    lastLongitude: null,
    lastLocatedAt: null,
  };
  users.push(user);
  await writeUsers(users);
  return user;
}

export async function updateUserLocation(id: string, latitude: number, longitude: number) {
  const users = await readUsers();
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) return null;
  users[index] = {
    ...users[index],
    lastLatitude: latitude,
    lastLongitude: longitude,
    lastLocatedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await writeUsers(users);
  return users[index];
}

export async function listUsers() {
  return (await readUsers()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
