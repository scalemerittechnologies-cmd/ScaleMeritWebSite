import { getPlatformProxy } from "wrangler";
import { readFile } from "node:fs/promises";
import { saveEnquiry } from "../lib/store.ts";
// Uses the same D1 engine that Cloudflare runs, with a disposable database.
export async function setup() {
  const { env, dispose } = await getPlatformProxy({
    persist: false,
    remoteBindings: false,
  });
  const db = env.DB;
  const sql = await readFile(
    new URL("../migrations/0001_leads.sql", import.meta.url),
    "utf8",
  );
  const statements = sql
    .replace(/^--.*$/gm, "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  await db.batch(statements.map((s) => db.prepare(s)));
  return { db, close: dispose };
}
export const sample = {
  name: "Test",
  phone: "+919876543210",
  source_page: "/",
  requirement: "Hotel Software",
};
export const save = (db, payload = sample, network = "test", phone = "phone") =>
  saveEnquiry(db, payload, network, phone);
