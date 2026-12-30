import "server-only";
import { createClient } from "@supabase/supabase-js";
function client(key?: string) {
  const url = process.env.SUPABASE_URL;
  if (!url || !key) throw new Error("Missing database configuration");
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: "no-store",
          signal: init?.signal ?? AbortSignal.timeout(12000),
        }),
    },
  });
}
export const database = () => client(process.env.SUPABASE_SECRET_KEY);
export const authClient = () =>
  client(process.env.SUPABASE_PUBLISHABLE_KEY).auth;
