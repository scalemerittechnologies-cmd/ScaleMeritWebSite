import test from "node:test";
import assert from "node:assert/strict";
import { setup, sample, save } from "./database.mjs";
import { csv } from "../lib/records.ts";
test("Migration, permissions, constraints and rate windows", async () => {
  const db = await setup();
  try {
    for (const role of ["anon", "authenticated"]) {
      await db.exec("set role " + role);
      for (const query of [
        "select * from leads",
        "insert into leads default values",
        "update leads set status='won'",
        "select * from enquiry_limits",
        "select public.search_leads('','',0)",
      ])
        await assert.rejects(db.query(query), /permission denied/);
      await assert.rejects(save(db), /permission denied/);
    }
    await db.exec("set role service_role");
    for (const data of [
      { phone: "123" },
      { requirement: "Other" },
      { requirement: "Fake" },
      { name: "" },
      { phone: "+915555555555" },
    ])
      await assert.rejects(
        save(db, { ...sample, ...data }),
        /check constraint/,
      );
    for (let i = 0; i < 4; i++) assert.equal(await save(db), i < 3);
    for (let i = 0; i < 5; i++)
      assert.equal(await save(db, sample, "test", "key" + i), i < 4);
    assert.equal(
      (await db.query("select count(*)::int n from leads")).rows[0].n,
      7,
    );
    await db.exec(
      "update enquiry_limits set expires_at=now()-interval '1 second'",
    );
    assert.equal(await save(db), true);
    await assert.rejects(
      db.exec("update leads set status='hacked'"),
      /check constraint/,
    );
    const r = (await db.query("select * from leads")).rows[0];
    assert.equal(
      (await db.query("select public.search_leads('98765 43210','new',0) item"))
        .rows[0].item.total,
      8,
    );
    assert.equal(
      (await db.query("select public.search_leads('Hotel','won',0) item"))
        .rows[0].item.total,
      0,
    );
    assert.equal(r.status, "new");
    assert.equal(r.phone, sample.phone);
  } finally {
    await db.close();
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
