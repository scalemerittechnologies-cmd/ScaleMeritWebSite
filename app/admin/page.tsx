import { Brand } from "@/components/brand";
import { authorized } from "@/lib/admin";
import { login, logout } from "./actions";
import { Inbox } from "./inbox";
export const metadata = {
  title: "Lead admin | ScaleMerit Technologies",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const admin = await authorized().catch(() => null);
  const configured = !!(
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SECRET_KEY &&
    process.env.SUPABASE_PUBLISHABLE_KEY &&
    process.env.ADMIN_EMAIL
  );
  return (
    <main className="wrap py-10">
      <div className="flex items-center justify-between">
        <Brand />
        {admin && (
          <form action={logout}>
            <button className="underline p-2">Sign out</button>
          </form>
        )}
      </div>
      {admin ? (
        <Inbox />
      ) : (
        <div className="max-w-md mx-auto py-16">
          <h1 className="text-3xl mb-8">Admin sign in</h1>
          {!configured ? (
            <p role="alert">
              Admin access needs Supabase and an admin email. Check the server
              settings.
            </p>
          ) : (
            <form className="admin-form" action={login}>
              {(await searchParams).error && (
                <p className="error" role="alert">
                  Unable to sign in. Check your details and try again.
                </p>
              )}
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  autoComplete="username"
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  required
                />
              </label>
              <button className="button quote">Sign in</button>
            </form>
          )}
        </div>
      )}
    </main>
  );
}
