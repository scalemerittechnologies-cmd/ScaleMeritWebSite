import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
const dir = "test-results";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const width of [1440, 768, 360]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    const p = await context.newPage();
    p.on("pageerror", (err) => console.error(err.message));
    await p.addInitScript(() =>
      localStorage.setItem("sm-closed", String(Date.now())),
    );
    await p.goto("http://127.0.0.1:3190/", { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    const info = await p.evaluate(() => ({
      width: document.body.scrollWidth,
      overflow: [...document.querySelectorAll("body *")]
        .filter((n) => n.clientWidth && n.scrollWidth - n.clientWidth > 3)
        .map((n) => [n.className, n.scrollWidth - n.clientWidth])
        .slice(0, 10),
    }));
    assert.equal(info.width, width);
    console.log(width, "no horizontal scrolling");
    const clean = dir + "/" + width + ".png";
    await p.screenshot({
      path: clean,
      fullPage: true,
      style: ".mobile-bar{visibility:hidden!important}",
    });
    await p.screenshot({ path: dir + "/" + width + "-viewport.png" });
    const full = sharp(dir + "/" + width + ".png");
    await full
      .resize(Math.min(width, 850))
      .png()
      .toFile(dir + "/" + width + "-small.png");
    if (width === 1440) await p.screenshot({ path: dir + "/hero.png" });
    const result = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    console.log(
      JSON.stringify(
        result.violations.map((v) => [
          v.id,
          v.nodes.slice(0, 4).map((n) => [n.target, n.failureSummary]),
        ]),
      ),
    );
    assert.equal(result.violations.length, 0);
    await p.locator(".pitch .quote").click();
    await p.waitForTimeout(300);
    await p.screenshot({ path: dir + "/" + width + "-dialog.png" });
    const popupScan = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      popupScan.violations.map((v) => v.id),
      [],
    );
    await p.keyboard.press("Escape");
    if (width === 360) {
      for (const tab of await p.locator(".selector button").all()) {
        await tab.click();
        assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      }
    }
    await p.goto("http://127.0.0.1:3190/services/medical-shop-software", {
      waitUntil: "networkidle",
    });
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    await p.screenshot({
      path: dir + "/" + width + "-service.png",
      fullPage: true,
      style: ".mobile-bar{visibility:hidden!important}",
    });
    const serviceScan = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      serviceScan.violations.map((v) => v.id),
      [],
    );
    await p.locator(".service-head .quote").click();
    assert.equal(
      await p.locator("dialog select").inputValue(),
      "Medical Shop Software",
    );
    await p.keyboard.press("Escape");

    await p.goto("http://127.0.0.1:3190/services/hrms-software", {
      waitUntil: "networkidle",
    });
    const hrms = p.locator("#hrms-demo");
    assert.equal(await hrms.locator("tbody tr").count(), 6);
    await hrms.getByLabel("Branch").selectOption("Main office");
    assert.equal(await hrms.locator("tbody tr").count(), 3);
    assert.equal(
      await hrms.getByText("Missing punch", { exact: true }).count(),
      2,
    );
    await hrms.getByRole("button", { name: "Payroll review" }).focus();
    await p.keyboard.press("Enter");
    assert.ok(
      await hrms.getByText("Confirm attendance", { exact: true }).isVisible(),
    );
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    assert.deepEqual(
      (
        await new AxeBuilder({ page: p }).include("#hrms-demo").analyze()
      ).violations.map((v) => v.id),
      [],
    );
    await hrms.screenshot({
      path: `${dir}/hrms-${width}.png`,
      style: ".top,.skip,.mobile-bar{visibility:hidden!important}",
    });

    await p.goto("http://127.0.0.1:3190/services/digital-marketing", {
      waitUntil: "networkidle",
    });
    assert.equal(await p.locator("#meta-video .story-frames li").count(), 3);
    const crm = p.locator("#crm-demo");
    assert.equal(await crm.getByRole("button").count(), 6);
    await crm.getByRole("button", { name: /^Quote sent/ }).focus();
    await p.keyboard.press("Enter");
    assert.ok(
      await crm.getByText("Sales manager", { exact: true }).isVisible(),
    );
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    assert.deepEqual(
      (
        await new AxeBuilder({ page: p })
          .include("#marketing-workflow")
          .include("#crm-demo")
          .analyze()
      ).violations.map((v) => v.id),
      [],
    );
    await p.locator("#marketing-workflow").screenshot({
      path: `${dir}/marketing-${width}.png`,
      style: ".top,.skip,.mobile-bar{visibility:hidden!important}",
    });
    await crm.screenshot({
      path: `${dir}/crm-${width}.png`,
      style: ".top,.skip,.mobile-bar{visibility:hidden!important}",
    });
    console.log(width, "HRMS filters, CRM stages and storyboard passed");
    await context.close();
  }
} finally {
  await browser.close();
}
