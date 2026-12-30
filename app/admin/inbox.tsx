"use client";
import { useEffect, useState, useTransition } from "react";
import { readLeads, updateLead } from "./actions";
import {
  csv,
  type Filters,
  type Lead,
  pageSize,
  statuses,
} from "@/lib/records";
const start: Filters = { search: "", status: "", page: 0 };
const unavailable =
  "Couldn’t load leads. Check your connection or reload to sign in again.";
function StatusOptions() {
  return statuses.map((s) => (
    <option key={s} value={s}>
      {s}
    </option>
  ));
}
function Row({ lead, refresh }: { lead: Lead; refresh: () => void }) {
  const [saving, save] = useTransition();
  const [message, set] = useState("");
  return (
    <article className="grid md:grid-cols-2 gap-6 py-7 border-t border-blue-100 wrap-anywhere">
      <div>
        <h2 className="text-xl">{lead.name}</h2>
        <p className="text-sm my-2">
          {new Date(lead.created_at).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          })}{" "}
          IST · {lead.status}
        </p>
        <strong>{lead.requirement}</strong>
        {lead.other_details && <p>{lead.other_details}</p>}
        <div className="flex gap-4 flex-wrap py-4 font-bold underline">
          <a href={"tel:" + lead.phone}>Call {lead.phone}</a>
          <a href={"https://wa.me/" + lead.phone.slice(1)}>WhatsApp</a>
        </div>
        <p className="text-sm">
          {[
            lead.source_page,
            lead.utm_source,
            lead.utm_medium,
            lead.utm_campaign,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <form
        className="admin-form"
        onChange={() => set("")}
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          save(async () => {
            const success = await updateLead(
              lead.id,
              String(form.get("status")),
              String(form.get("notes")),
            ).catch(() => false);
            set(
              success
                ? "Saved."
                : "Couldn’t save. Check your session and try again.",
            );
            if (success) refresh();
          });
        }}
      >
        <label>
          Status
          <select name="status" defaultValue={lead.status}>
            <StatusOptions />
          </select>
        </label>
        <label>
          Notes
          <textarea name="notes" defaultValue={lead.notes} maxLength={4000} />
        </label>
        <div className="flex items-center gap-4">
          <button disabled={saving} className="button quote">
            {saving ? "Saving…" : "Save"}
          </button>
          <p role="status">{message}</p>
        </div>
      </form>
    </article>
  );
}
export function Inbox() {
  const [filters, filter] = useState(start);
  const [result, show] = useState<{ rows: Lead[]; total: number } | null>();
  const [exporting, download] = useTransition();
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    readLeads(filters)
      .catch(() => null)
      .then((data) => {
        if (live) show(data);
      });
    return () => {
      live = false;
    };
  }, [filters]);
  function load(next: Filters) {
    show(undefined);
    filter(next);
  }
  function exportRows() {
    download(async () => {
      setError("");
      const rows: Lead[] = [];
      for (let page = 0; ; page++) {
        const part = await readLeads({ ...filters, page }).catch(() => null);
        if (!part || !part.rows.length) {
          setError(unavailable);
          return;
        }
        rows.push(...part.rows);
        if (rows.length >= part.total) break;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([csv(rows)], { type: "text/csv;charset=utf-8" }),
      );
      a.download = "enquiries.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }
  return (
    <>
      <h1 className="my-8 text-4xl">Enquiries</h1>
      <form
        className="grid gap-4 md:grid-cols-[2fr_1fr_auto_auto] items-end mb-6"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          load({
            search: String(data.get("query")),
            status: String(data.get("status")),
            page: 0,
          });
        }}
      >
        <label>
          Search
          <input
            name="query"
            type="search"
            maxLength={100}
            placeholder="Name, phone, service or notes"
          />
        </label>
        <label>
          Status filter
          <select name="status">
            <option value="">All statuses</option>
            <StatusOptions />
          </select>
        </label>
        <button className="button quote">Search</button>
        <button
          type="button"
          className="button border"
          disabled={!result?.total || exporting}
          onClick={exportRows}
        >
          {exporting ? "Preparing…" : "Export results as CSV"}
        </button>
      </form>
      <p role="alert">{error}</p>
      <p className="mb-4" role="status">
        {result === undefined
          ? "Loading…"
          : result === null
            ? unavailable
            : result.total
              ? result.total + (result.total === 1 ? " result" : " results")
              : "No matching leads."}
      </p>
      {result?.rows.map((lead) => (
        <Row key={lead.id} lead={lead} refresh={() => filter({ ...filters })} />
      ))}
      <div className="flex justify-between gap-4">
        {filters.page > 0 && (
          <button
            className="button border"
            onClick={() => load({ ...filters, page: filters.page - 1 })}
          >
            Previous
          </button>
        )}
        {result && (filters.page + 1) * pageSize < result.total && (
          <button
            className="button border"
            onClick={() => load({ ...filters, page: filters.page + 1 })}
          >
            Next
          </button>
        )}
      </div>
    </>
  );
}
