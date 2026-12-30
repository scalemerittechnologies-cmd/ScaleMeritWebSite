// Makes a new random admin password, shows it once in this terminal and sends
// only its SHA-256 hash to Cloudflare. Running it again signs out all sessions.
import { createHash, randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";

const alphabet = "abcdefghijkmnpqrstuvwxyz23456789"; // 32 characters, 5 bits each
const password = [...randomBytes(32)]
  .map((b) => alphabet[b & 31])
  .join("")
  .replace(/(.{8})(?=.)/g, "$1-");
const hash = createHash("sha256").update(password).digest("hex");
const result = spawnSync(
  "npx",
  ["wrangler", "secret", "put", "ADMIN_PASSWORD_HASH"],
  { input: hash, stdio: ["pipe", "ignore", "inherit"] },
);
if (result.status !== 0) {
  console.error("Password change nahi hua. Upar ka error dekhein.");
  process.exit(1);
}
console.log("\nNaya admin password (sirf abhi dikhega, save kar lein):\n");
console.log("  " + password + "\n");
