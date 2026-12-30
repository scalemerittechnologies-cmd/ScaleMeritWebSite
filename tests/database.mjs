import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
export async function setup() {
  const db = new PGlite();
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls;",
  );
  await db.exec(
    await readFile(
      new URL("../supabase/migrations/001_leads.sql", import.meta.url),
      "utf8",
    ),
  );
  await db.exec("set role service_role");
  return db;
}
export const sample = {
  name: "Test",
  phone: "+919876543210",
  source_page: "/",
  requirement: "Hotel Software",
};
export const save = (db, payload = sample, network = "test", phone = "phone") =>
  db
    .query("select public.save_enquiry($1::jsonb,$2,$3) saved", [
      JSON.stringify(payload),
      network,
      phone,
    ])
    .then((x) => x.rows[0].saved);
