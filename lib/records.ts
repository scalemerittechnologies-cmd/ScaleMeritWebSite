export const statuses = ["new", "contacted", "won", "lost"] as const;
export type Lead = {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  requirement: string;
  other_details: string | null;
  source_page: string;
  utm_source: string | null;
  utm_campaign: string | null;
  utm_medium: string | null;
  notes: string;
  status: (typeof statuses)[number];
};
export type Filters = { search: string; status: string; page: number };
export const pageSize = 25;
export function csv(rows: Lead[]) {
  const keys: (keyof Lead)[] = [
    "id",
    "created_at",
    "name",
    "phone",
    "requirement",
    "other_details",
    "source_page",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "status",
    "notes",
  ];
  function cell(value: string | null) {
    const text = (value ?? "").replace(/[\r\n\t]/g, " ");
    const safe = /^[\s\p{Cc}\p{Cf}]*[=+@\-＝＋＠－]/u.test(text)
      ? "'" + text
      : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }
  return (
    "\uFEFF" +
    [
      keys.join(","),
      ...rows.map((row) => keys.map((key) => cell(row[key])).join(",")),
    ].join("\r\n")
  );
}
