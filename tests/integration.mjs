// Runs the Cloudflare build ("npm run cf:build" first) with a disposable local D1 database.
import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { setTimeout as wait } from "node:timers/promises";
import { chromium } from "playwright-core";
import { sample } from "./database.mjs";
import { createHash, randomUUID } from "node:crypto";
import { services } from "../lib/services.ts";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
const run = promisify(execFile);
const wrangler = "node_modules/wrangler/bin/wrangler.js";
const admin = "owner@example.test",
  password = randomUUID(),
  secret = randomUUID();
const passwordHash = createHash("sha256").update(password).digest("hex");
const dir = await mkdtemp(join(tmpdir(), "scalemerit-"));
// Custom domains would make the local server pretend to be the live host.
const config = JSON.parse(await readFile("wrangler.jsonc", "utf8"));
delete config.routes;
const configFile = "wrangler.test.json";
await writeFile(configFile, JSON.stringify(config));
await run(process.execPath, [
  "node_modules/@opennextjs/cloudflare/dist/cli/index.js",
  "populateCache",
  "local",
  "--config",
  configFile,
]);
await run(process.execPath, [
  wrangler,
  "d1",
  "migrations",
  "apply",
  "DB",
  "--local",
  "--persist-to",
  dir,
  "--config",
  configFile,
]);
const store = join(dir, "v3/d1/miniflare-D1DatabaseObject");
const file = (await readdir(store)).find(
  (f) => f.endsWith(".sqlite") && !f.startsWith("metadata"),
);
const db = new DatabaseSync(join(store, file), { timeout: 5000 });
const all = (sql) => db.prepare(sql).all();
let requests = 0;
const base = "http://127.0.0.1:3192";
const server = spawn(
  process.execPath,
  [
    wrangler,
    "dev",
    "--config",
    configFile,
    "--ip",
    "127.0.0.1",
    "--port",
    "3192",
    "--persist-to",
    dir,
    "--var",
    "ADMIN_EMAIL:" + admin,
    "ADMIN_PASSWORD_HASH:" + passwordHash,
    "LIMIT_SECRET:" + secret,
  ],
  { stdio: ["ignore", "ignore", "inherit"] },
);
let browser;
try {
  for (let i = 0; ; i++) {
    if ((await fetch(base).catch(() => null))?.ok) break;
    assert.ok(i < 100, "The local server did not start");
    await wait(300);
  }
  await mkdir("test-results", { recursive: true });
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => console.error(e.message));
  await page.route("**/api/leads", async (route) => {
    requests++;
    await wait(400);
    await route.continue();
  });
  const dialog = page.locator("dialog");
  const form = dialog.locator("form");
  const input = (n) => form.locator('[name="' + n + '"]');
  const submit = form.locator("button");
  const key = (k) => page.keyboard.press(k);
  await page.goto(
    base + "/?utm_source=test&utm_medium=mobile&utm_campaign=launch",
  );
  await dialog.waitFor({ timeout: 10000 });
  await key("Shift+Tab");
  assert.equal(
    await page.evaluate(() => document.activeElement.getAttribute("href")),
    "/privacy",
  );
  await key("Tab");
  assert.ok(
    await dialog
      .locator(".close")
      .evaluate((e) => e === document.activeElement),
  );
  await key("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.reload({ waitUntil: "networkidle" });
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.6));
  await wait(300);
  assert.ok(!(await dialog.isVisible()));
  await page.evaluate(() =>
    localStorage.setItem("sm-closed", String(Date.now() - 604800010)),
  );
  await page.evaluate(() => scrollBy(0, 40));
  await dialog.waitFor();
  await page.mouse.click(5, 10);
  await dialog.waitFor({ state: "hidden" });
  console.log(
    "PASS timer, tab wrap, Escape, 7-day suppression, scroll and outside tap",
  );
  const tabs = page.locator(".selector button");
  for (let i = 0; i < 6; i++) {
    await tabs.nth(i).click();
    const service = await page.locator("#industry h3").innerText();
    await page.locator("#industry button").click();
    assert.equal(await input("requirement").inputValue(), service);
    await dialog.locator(".close").click();
    await wait(100);
    assert.ok(
      await page
        .locator("#industry button")
        .evaluate((e) => e === document.activeElement),
    );
  }
  console.log("PASS six industry prefills, X and focus return");
  await page.locator(".selector button").nth(1).click();
  await page.locator("#industry button").click();
  await input("name").fill("Test");
  await input("phone").fill("12345");
  await submit.click();
  await form.locator(".error").waitFor();
  assert.equal(requests, 0);
  await input("phone").fill("98765 43210");
  db.exec("alter table leads rename to leads_away");
  await submit.click();
  await form.locator(".fallback").waitFor();
  assert.equal(await input("name").inputValue(), "Test");
  assert.equal(await input("phone").inputValue(), "98765 43210");
  assert.equal(await form.locator(".fallback a").count(), 2);
  assert.equal(requests, 1);
  db.exec("alter table leads_away rename to leads");
  await submit.dblclick();
  await dialog.locator(".thanks").waitFor();
  assert.match(await dialog.innerText(), /Thank you, we will call you soon./);
  assert.match(
    decodeURIComponent(await dialog.locator(".whatsapp").getAttribute("href")),
    /School ERP/,
  );
  assert.equal(requests, 2);
  const rows = all("select * from leads");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].phone, sample.phone);
  assert.equal(rows[0].utm_campaign, "launch");
  assert.equal(rows[0].source_page, "/");
  console.log(
    "PASS field validation, failed save, retained values, double click, one real SQL insert, UTM and WhatsApp",
  );
  await key("Escape");
  await page.evaluate(() => localStorage.removeItem("sm-closed"));
  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.6));
  await wait(200);
  assert.ok(!(await dialog.isVisible()));
  await page.locator(".mobile-bar button").click();
  await input("requirement").selectOption("Other");
  await input("name").fill("Other");
  await input("phone").fill("+44 20 7946 0018");
  await submit.click();
  await form.locator(".error").waitFor();
  await input("other_details").fill("Custom invoicing");
  await submit.click();
  await dialog.locator(".thanks").waitFor();
  assert.equal(
    all("select phone from leads where requirement='Other'")[0].phone,
    "+442079460018",
  );
  const post = async (obj) =>
    (
      await page.request.post(base + "/api/leads", {
        data: { ...sample, ...obj },
      })
    ).status();
  assert.equal(await post({ company_url: "spam" }), 400);
  assert.equal(await post({ phone: "+1234567" }), 422);
  assert.equal(await post({ phone: "+91 51234 56789" }), 422);
  assert.equal(await post({ phone: "+91 9876543210" }), 201);
  assert.equal(await post({}), 201);
  assert.equal(await post({}), 429);
  console.log(
    "PASS Other, international, honeypot, server validation, +91 and rate limiting",
  );
  await page.evaluate(() => localStorage.clear());
  await page.goto(base, { waitUntil: "networkidle" });
  await page.locator("#contact input[name=name]").evaluate((e) => {
    e.focus({ preventScroll: true });
  });
  await page.keyboard.type("Test");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.6));
  await wait(250);
  assert.ok(!(await dialog.isVisible()));
  await page.locator(".menu").click();
  await page.locator("#main-nav a").first().click();
  assert.ok(!(await page.locator("#main-nav").isVisible()));
  console.log("PASS typing suppression and mobile menu");
  for (const s of services) {
    const resp = await page.request.get(base + "/services/" + s.slug);
    assert.equal(resp.status(), 200);
    const html = await resp.text();
    assert.ok(
      html.includes('href="https://www.scalemerit.in/services/' + s.slug + '"'),
    );
    assert.ok(!html.includes(secret) && !html.includes(passwordHash));
  }
  assert.equal((await page.request.get(base + "/privacy")).status(), 200);
  assert.equal((await page.request.get(base + "/missing")).status(), 404);
  assert.equal(
    (await page.request.get(base + "/services/missing")).status(),
    404,
  );
  const response = await page.goto(base + "/admin");
  assert.ok((await response.text()).includes("noindex"));
  await page.getByLabel("Email").fill("wrong@example.test");
  await page.getByLabel("Password").fill(password);
  await page.getByText("Sign in", { exact: true }).click();
  await page.getByText(/Unable to sign in/).waitFor();
  await page.getByLabel("Email").fill(admin);
  await page.getByLabel("Password").fill(password);
  await page.getByText("Sign in", { exact: true }).click();
  await page
    .locator("article")
    .first()
    .waitFor()
    .catch(async (err) => {
      console.log(
        page.url(),
        (await page.context().cookies()).map((c) => c.name),
        await page.locator("h1").innerText(),
        await page.locator("[role=alert]").allInnerTexts(),
      );
      throw err;
    });
  await page.getByLabel("Search").fill("Other");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByText("1 result", { exact: true }).waitFor();
  const row = page.locator("article").first();
  await row.locator("select").selectOption("won");
  await row.locator("textarea").fill("=1+1");
  await row.getByRole("button", { name: "Save" }).click();
  await row.getByText("Saved.").waitFor();
  await page.getByLabel("Status filter").selectOption("won");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByText("1 result", { exact: true }).waitFor();
  const download = page.waitForEvent("download");
  await page.getByText("Export results as CSV").click();
  const csv = await (await download).createReadStream();
  let text = "";
  for await (const chunk of csv) text += chunk.toString();
  assert.ok(text.includes("'=1+1"));
  assert.ok(text.includes("'+442079460018"));
  await page.screenshot({ path: "test-results/admin.png", fullPage: true });
  assert.equal(all("select * from admin_sessions").length, 1);
  db.exec("delete from admin_sessions");
  await row.locator("textarea").fill("not allowed");
  await row.getByRole("button", { name: "Save" }).click();
  await row.getByText(/Couldn’t save/).waitFor();
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByText(/Couldn’t load/).waitFor();
  await page.reload();
  await page.getByLabel("Email").waitFor();
  await page.getByLabel("Email").fill(admin);
  await page.getByLabel("Password").fill(password);
  await page.getByText("Sign in", { exact: true }).click();
  await page.getByText("Sign out").click();
  await page.getByLabel("Email").waitFor();
  assert.ok(
    !(await page.context().cookies()).some((c) => c.name === "sm-admin"),
  );
  assert.equal(all("select * from admin_sessions").length, 0);
  console.log(
    "PASS 18 canonical pages, privacy, 404, noindex, login, search, filter, update, CSV, revoked access and sign out",
  );
} finally {
  await browser?.close();
  server.kill();
  db.close();
  await rm(configFile, { force: true });
  await rm(dir, { recursive: true, force: true });
}
