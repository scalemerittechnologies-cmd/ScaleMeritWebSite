import type { D1Database } from "@cloudflare/workers-types";
import type { Filters, Lead } from "./records";

export type Enquiry = Pick<
  Lead,
  | "name"
  | "phone"
  | "requirement"
  | "source_page"
  | "utm_source"
  | "utm_medium"
  | "utm_campaign"
> & { other_details?: string | null };
const now = () => Math.floor(Date.now() / 1000);

// One batch is one transaction and one trip to the database. Each step checks
// the counters written before it, so a blocked enquiry is never inserted.
export async function saveEnquiry(
  db: D1Database,
  lead: Enquiry,
  networkKey: string,
  phoneKey: string,
) {
  const time = now();
  const expires = time + 900;
  const networkMax = networkKey === "shared" ? 100 : 8;
  const network = "n:" + networkKey;
  const phone = "p:" + phoneKey;
  const under = "(select hits from enquiry_limits where bucket=?) <= ?";
  const results = await db.batch([
    db.prepare("delete from enquiry_limits where expires_at<=?").bind(time),
    db
      .prepare(
        "insert into enquiry_limits(bucket,expires_at,hits) values(?,?,1) on conflict(bucket) do update set hits=hits+1",
      )
      .bind(network, expires),
    db
      .prepare(
        `insert into enquiry_limits(bucket,expires_at,hits) select ?,?,1 where ${under} on conflict(bucket) do update set hits=hits+1`,
      )
      .bind(phone, expires, network, networkMax),
    db
      .prepare(
        `insert into leads(id,name,phone,requirement,other_details,source_page,utm_source,utm_medium,utm_campaign)
         select ?,?,?,?,?,?,?,?,? where ${under} and ${under} returning id`,
      )
      .bind(
        crypto.randomUUID(),
        lead.name,
        lead.phone,
        lead.requirement,
        lead.other_details ?? null,
        lead.source_page,
        lead.utm_source ?? null,
        lead.utm_medium ?? null,
        lead.utm_campaign ?? null,
        network,
        networkMax,
        phone,
        3,
      ),
  ]);
  return results[3].results.length === 1;
}

export async function searchLeads(
  db: D1Database,
  { search, status, page }: Filters,
  size: number,
) {
  const digits = /^[+()0-9 .-]*[0-9][+()0-9 .-]*$/.test(search)
    ? search.replace(/[^0-9]/g, "")
    : "";
  const where = `where (?1='' or status=?1) and (?2=''
    or instr(lower(name||' '||requirement||' '||coalesce(other_details,'')||' '||notes),lower(?2))>0
    or (?3<>'' and instr(phone,?3)>0))`;
  const [count, rows] = await db.batch<Lead & { total: number }>([
    db
      .prepare(`select count(*) total from leads ${where}`)
      .bind(status, search, digits),
    db
      .prepare(
        `select * from leads ${where} order by created_at desc,id desc limit ?4 offset ?5`,
      )
      .bind(status, search, digits, size, page * size),
  ]);
  return { rows: rows.results as Lead[], total: count.results[0].total };
}

export async function changeLead(
  db: D1Database,
  id: string,
  status: string,
  notes: string,
) {
  const row = await db
    .prepare("update leads set status=?,notes=? where id=? returning id")
    .bind(status, notes, id)
    .first<{ id: string }>();
  return row?.id === id;
}

export async function addSession(db: D1Database, hash: string, age: number) {
  await db.batch([
    db.prepare("delete from admin_sessions where expires_at<=?").bind(now()),
    db
      .prepare("insert into admin_sessions(token_hash,expires_at) values(?,?)")
      .bind(hash, now() + age),
  ]);
}
export async function hasSession(db: D1Database, hash: string) {
  return !!(await db
    .prepare(
      "select 1 ok from admin_sessions where token_hash=? and expires_at>?",
    )
    .bind(hash, now())
    .first());
}
export async function endSession(db: D1Database, hash: string) {
  await db
    .prepare("delete from admin_sessions where token_hash=?")
    .bind(hash)
    .run();
}
