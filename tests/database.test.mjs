import test from "node:test";
import assert from "node:assert/strict";
import { setup, sample, save } from "./database.mjs";
import { csv } from "../lib/records.ts";
import {
  addSession,
  changeLead,
  endSession,
  hasSession,
  searchLeads,
} from "../lib/store.ts";
const count = async (db, table = "leads") =>
  (await db.prepare("select count(*) n from " + table).first()).n;
const find = (db, search, status = "", page = 0) =>
  searchLeads(db, { search, status, page }, 25);

test("Constraints, rate windows, search and updates", async () => {
  const { db, close } = await setup();
  try {
    for (const data of [
      { phone: "123" },
      { phone: "+12345abc" },
      { requirement: "Other" },
      { requirement: "Fake" },
      { name: "" },
      { phone: "+915555555555" },
    ])
      await assert.rejects(
        save(db, { ...sample, ...data }),
        /CHECK constraint/,
      );
    // A rejected row must not use up the visitor's attempts.
    assert.equal(await count(db, "enquiry_limits"), 0);
    for (let i = 0; i < 4; i++) assert.equal(await save(db), i < 3);
    for (let i = 0; i < 5; i++)
      assert.equal(await save(db, sample, "test", "key" + i), i < 4);
    assert.equal(await count(db), 7);
    await db.prepare("update enquiry_limits set expires_at=1").run();
    assert.equal(await save(db), true);
    await assert.rejects(
      db.prepare("update leads set status='hacked'").run(),
      /CHECK constraint/,
    );
    assert.equal((await find(db, "98765 43210", "new")).total, 8);
    assert.equal((await find(db, "Hotel", "won")).total, 0);
    assert.equal((await find(db, "hOTEL")).total, 8);
    assert.equal((await find(db, "%")).total, 0);
    assert.equal((await find(db, "", "", 1)).rows.length, 0);
    const [lead] = (await find(db, "")).rows;
    assert.equal(lead.status, "new");
    assert.equal(lead.phone, sample.phone);
    assert.ok(Math.abs(Date.now() - Date.parse(lead.created_at)) < 60000);
    assert.equal(await changeLead(db, lead.id, "won", "Called"), true);
    assert.equal(await changeLead(db, "missing", "won", ""), false);
    const won = await find(db, "called", "won");
    assert.deepEqual([won.total, won.rows[0].id], [1, lead.id]);
  } finally {
    await close();
  }
});
test("Simultaneous enquiries cannot pass the limit", async () => {
  const { db, close } = await setup();
  try {
    const saved = await Promise.all(Array.from({ length: 10 }, () => save(db)));
    assert.equal(saved.filter(Boolean).length, 3);
    assert.equal(await count(db), 3);
  } finally {
    await close();
  }
});
test("Admin sessions expire and can be ended", async () => {
  const { db, close } = await setup();
  try {
    await addSession(db, "live", 60);
    await addSession(db, "old", -1);
    assert.equal(await hasSession(db, "live"), true);
    assert.equal(await hasSession(db, "old"), false);
    assert.equal(await hasSession(db, "unknown"), false);
    await endSession(db, "live");
    assert.equal(await hasSession(db, "live"), false);
  } finally {
    await close();
  }
});
test("CSV protects quoted fields, formulas and newlines", () => {
  const text = csv([
    {
      name: "  =1+1",
      phone: "+919876543210",
      notes: "\t @SUM(1,2)",
      other_details: '"name",\nTest',
      utm_campaign: "-1+5",
    },
  ]);
  for (const v of ["'  =1+1", "'+91", "'  @SUM", "'-1+5", '""name""'])
    assert.ok(text.includes(v));
  assert.equal(text.split("\n").length, 2);
});
