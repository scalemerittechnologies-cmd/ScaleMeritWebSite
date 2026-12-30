"use client";

import { useState } from "react";
import {
  CalendarDays,
  Calculator,
  ClipboardCheck,
  FileText,
  Fingerprint,
} from "lucide-react";

const records = [
  {
    employee: "Staff 01",
    branch: "Main office",
    team: "Operations",
    clock: "09:04 AM",
    status: "Present",
    payroll: "Ready for review",
  },
  {
    employee: "Staff 02",
    branch: "Main office",
    team: "Sales",
    clock: "",
    status: "Missing punch",
    payroll: "Confirm attendance",
  },
  {
    employee: "Staff 03",
    branch: "Branch office",
    team: "Operations",
    clock: "08:57 AM",
    status: "Present",
    payroll: "Ready for review",
  },
  {
    employee: "Staff 04",
    branch: "Branch office",
    team: "Accounts",
    clock: "",
    status: "On leave",
    payroll: "Leave approved",
  },
  {
    employee: "Staff 05",
    branch: "Main office",
    team: "Sales",
    clock: "09:11 AM",
    status: "Present",
    payroll: "Ready for review",
  },
  {
    employee: "Staff 06",
    branch: "Branch office",
    team: "Sales",
    clock: "",
    status: "Absent",
    payroll: "Check pay adjustment",
  },
] as const;

const workflow = [
  {
    Icon: FileText,
    title: "Set up employee records",
    text: "Keep staff details, shifts and approved offer or relieving letter templates together.",
  },
  {
    Icon: Fingerprint,
    title: "Import biometric attendance",
    text: "Match punches to employee IDs from a compatible device or attendance export.",
  },
  {
    Icon: ClipboardCheck,
    title: "Review attendance and leave",
    text: "Flag missing punches for review. Confirm leave, overtime and absences before payroll.",
  },
  {
    Icon: Calculator,
    title: "Prepare monthly payroll",
    text: "Apply your salary rules, review any adjustments, and export payslips and reports.",
  },
];

export function HrmsPreview() {
  const [view, setView] = useState<"Attendance" | "Payroll review">(
    "Attendance",
  );
  const [branch, setBranch] = useState("All branches");
  const rows = records.filter(
    (row) => branch === "All branches" || row.branch === branch,
  );
  const missing = rows.filter((row) => row.status === "Missing punch").length;
  const present = rows.filter((row) => row.status === "Present").length;
  const payroll = view === "Payroll review";
  const stats = payroll
    ? [
        ["Employees", rows.length],
        [
          "Ready for review",
          rows.filter((row) => row.payroll === "Ready for review").length,
        ],
        ["Missing punch", missing],
      ]
    : [
        ["Employees", rows.length],
        ["Present", present],
        ["Missing punch", missing],
      ];

  return (
    <section className="wrap section workflow-section" id="hrms-demo">
      <div className="workflow-heading">
        <h2>
          From attendance <em>to payroll</em>
        </h2>
        <p>
          Switch branches or open Payroll review to see how your team can check
          attendance before preparing salaries.
        </p>
      </div>
      <div className="workflow-layout">
        <div className="demo-shell">
          <div className="demo-title">
            <div>
              <CalendarDays size={20} />
              <h3>Employee dashboard</h3>
            </div>
            <span>Sample data</span>
          </div>
          <div className="demo-content">
            <div className="hr-controls">
              <div
                className="demo-switch"
                role="group"
                aria-label="Dashboard view"
              >
                {(["Attendance", "Payroll review"] as const).map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={view === name}
                    aria-controls="hr-data"
                    onClick={() => setView(name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <label>
                Branch
                <select
                  value={branch}
                  onChange={(event) => setBranch(event.target.value)}
                >
                  <option>All branches</option>
                  <option>Main office</option>
                  <option>Branch office</option>
                </select>
              </label>
            </div>
            <div id="hr-data">
              <dl className="demo-metrics" aria-live="polite">
                {stats.map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <table className="demo-table">
                <caption>
                  {payroll
                    ? "Sample payroll checklist"
                    : "Sample shift attendance"}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Employee</th>
                    <th scope="col">{payroll ? "Team" : "Clock-in"}</th>
                    <th scope="col">{payroll ? "Payroll check" : "Status"}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.employee}>
                      <th scope="row">
                        {row.employee}
                        <span>{row.branch}</span>
                      </th>
                      <td>
                        {payroll
                          ? row.team
                          : row.clock || (
                              <span aria-label="No clock-in">—</span>
                            )}
                      </td>
                      <td>
                        <span className="demo-status" data-state={row.status}>
                          {payroll ? row.payroll : row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="demo-note">
                Missing punches stay flagged for review. Absences are recorded
                separately.
              </p>
            </div>
          </div>
        </div>
        <ol className="workflow-steps" aria-label="HRMS workflow">
          {workflow.map(({ Icon, title, text }) => (
            <li key={title}>
              <Icon size={21} />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
