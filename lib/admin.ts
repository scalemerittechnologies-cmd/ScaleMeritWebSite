import "server-only";
import { cookies } from "next/headers";
import { authClient, database } from "./database";
export const cookieName = "sm-admin";
export function allowed(email?: string) {
  return (
    !!email &&
    email.toLowerCase() === process.env.ADMIN_EMAIL?.trim().toLowerCase()
  );
}
export async function authorized() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const { data, error } = await authClient().getUser(token);
  if (error || !data.user.email_confirmed_at || !allowed(data.user.email))
    return null;
  return database();
}
