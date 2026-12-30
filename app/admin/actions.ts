"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  authorized,
  cookieName,
  sessionAge,
  startSession,
  stopSession,
  validLogin,
} from "@/lib/admin";
import { type Filters, pageSize, statuses } from "@/lib/records";
import { changeLead, searchLeads } from "@/lib/store";

export async function login(form: FormData) {
  const credentials = z
    .object({
      email: z.email().max(254),
      password: z.string().min(1).max(1024),
    })
    .safeParse({ email: form.get("email"), password: form.get("password") });
  let signedIn = false;
  if (
    credentials.success &&
    validLogin(credentials.data.email, credentials.data.password)
  ) {
    try {
      const token = await startSession();
      (await cookies()).set(cookieName, token, {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        path: "/admin",
        maxAge: sessionAge,
      });
      signedIn = true;
    } catch {}
  }
  redirect(signedIn ? "/admin" : "/admin?error=login");
}
export async function logout() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  jar.set(cookieName, "", { maxAge: 0, path: "/admin" });
  if (token)
    try {
      await stopSession(token);
    } catch {}
  redirect("/admin");
}

const filters = z.object({
  search: z.string().trim().max(100),
  status: z.enum(["", ...statuses]),
  page: z.number().int().min(0).max(1000000),
});
export async function readLeads(input: Filters) {
  const checked = filters.safeParse(input);
  if (!checked.success) return null;
  try {
    const db = await authorized();
    if (!db) return null;
    return await searchLeads(db, checked.data, pageSize);
  } catch {
    return null;
  }
}
export async function updateLead(id: string, status: string, notes: string) {
  const checked = z
    .object({
      id: z.uuid(),
      status: z.enum(statuses),
      notes: z.string().max(4000),
    })
    .safeParse({ id, status, notes });
  if (!checked.success) return false;
  try {
    const db = await authorized();
    if (!db) return false;
    return await changeLead(db, id, status, notes);
  } catch {
    return false;
  }
}
