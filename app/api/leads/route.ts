import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { database } from "@/lib/database";
import { leadSchema } from "@/lib/lead";
import { saveEnquiry } from "@/lib/store";

const fail = (status: number) => Response.json({ saved: false }, { status });
export async function POST(req: Request) {
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return fail(415);
  if (req.headers.get("sec-fetch-site") === "cross-site") return fail(403);
  if (Number(req.headers.get("content-length")) > 8192) return fail(413);
  const raw = await req.text().catch(() => "");
  if (raw.length > 8192) return fail(413);
  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return fail(400);
  }
  const result = leadSchema.safeParse(input);
  if (!result.success) {
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const field = String(issue.path[0]);
      if (!["name", "phone", "requirement", "other_details"].includes(field))
        return fail(400);
      errors[field] = issue.message;
    }
    return Response.json({ errors }, { status: 422 });
  }
  try {
    const secret = process.env.LIMIT_SECRET;
    if (!secret) return fail(503);
    const hash = (key: string) =>
      createHmac("sha256", secret).update(key).digest("hex");
    // Set by Cloudflare itself. Visitors cannot override it.
    const ip = req.headers.get("cf-connecting-ip");
    const saved = await saveEnquiry(
      database(),
      result.data,
      ip && isIP(ip) ? hash("ip:" + ip) : "shared",
      hash("phone:" + result.data.phone),
    );
    if (!saved) return fail(429);
    return Response.json({ saved: true }, { status: 201 });
  } catch {
    return fail(503);
  }
}
