import "server-only";
import type { D1Database } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export function database() {
  const { DB } = getCloudflareContext().env as { DB?: D1Database };
  if (!DB) throw new Error("Missing database binding");
  return DB;
}
