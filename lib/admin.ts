import "server-only";
import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import { database } from "./database";
import { addSession, endSession, hasSession } from "./store";
export const cookieName = "sm-admin";
export const sessionAge = 12 * 60 * 60;

// The password is a random 160-bit value made by scripts/admin-password.mjs,
// so a plain SHA-256 is enough. Do not swap in a password chosen by a person.
const passwordHash = () => {
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim() ?? "";
  return /^[0-9a-f]{64}$/.test(hash) ? hash : null;
};
export const configured = () => !!(process.env.ADMIN_EMAIL && passwordHash());

// Keyed with the password hash, so a new password also ends every old session.
function sessionKey(token: string) {
  const hash = passwordHash();
  if (!hash) throw new Error("Missing admin configuration");
  return createHmac("sha256", hash).update(token).digest("hex");
}
export function validLogin(email: string, password: string) {
  const expected = passwordHash();
  if (!expected || !process.env.ADMIN_EMAIL) return false;
  const actual = createHash("sha256").update(password.trim()).digest();
  const matches = timingSafeEqual(actual, Buffer.from(expected, "hex"));
  return (
    matches &&
    email.toLowerCase() === process.env.ADMIN_EMAIL.trim().toLowerCase()
  );
}
export async function startSession() {
  const token = randomBytes(32).toString("hex");
  await addSession(database(), sessionKey(token), sessionAge);
  return token;
}
export const stopSession = (token: string) =>
  endSession(database(), sessionKey(token));
export async function authorized() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const db = database();
  return (await hasSession(db, sessionKey(token))) ? db : null;
}
