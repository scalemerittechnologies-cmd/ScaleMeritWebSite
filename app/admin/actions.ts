"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { allowed, authorized, cookieName } from "@/lib/admin";
import { authClient, database } from "@/lib/database";
import { type Filters, type Lead, statuses } from "@/lib/records";

export async function login(form: FormData) {
  const credentials = z
    .object({
      email: z.email().max(254),
      password: z.string().min(1).max(1024),
    })
    .safeParse({ email: form.get("email"), password: form.get("password") });
  let signedIn = false;
  if (credentials.success && allowed(credentials.data.email)) {
    try {
      const { data, error } = await authClient().signInWithPassword(
        credentials.data,
      );
      if (
        !error &&
        data.session &&
        data.user.email_confirmed_at &&
        allowed(data.user.email)
      ) {
        const jar = await cookies();
        jar.set(cookieName, data.session.access_token, {
          httpOnly: true,
          sameSite: "strict",
          secure: process.env.NODE_ENV === "production",
          path: "/admin",
          maxAge: data.session.expires_in,
        });
        signedIn = true;
      }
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
      await database().auth.admin.signOut(token, "local");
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
    const { search, status, page } = checked.data;
    const { data, error } = await db.rpc("search_leads", {
      term: search,
      filter_status: status,
      page_number: page,
    });
    if (error || !data || !Array.isArray(data.rows)) return null;
    return { rows: data.rows as Lead[], total: Number(data.total) };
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
    const { error, data } = await db
      .from("leads")
      .update({ status, notes })
      .eq("id", id)
      .select("id")
      .single();
    return !error && data?.id === id;
  } catch {
    return false;
  }
}
