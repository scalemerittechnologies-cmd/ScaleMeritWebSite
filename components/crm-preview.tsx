"use client";

import { useState } from "react";
import { PanelsTopLeft } from "lucide-react";

const stages = [
  {
    name: "New",
    lead: "Modular kitchen enquiry",
    source: "Instagram · Kitchen video",
    owner: "Sales desk",
    action: "Confirm the location and project timeline on a first call.",
    due: "Today at 11:00 AM",
  },
  {
    name: "Contacted",
    lead: "Wardrobe enquiry",
    source: "Facebook · WhatsApp ad",
    owner: "Inside sales",
    action:
      "Send catalogue options and check when the customer is free to talk.",
    due: "Today at 4:00 PM",
  },
  {
    name: "Qualified",
    lead: "Living room enquiry",
    source: "Instagram · Lead form",
    owner: "Design consultant",
    action: "Confirm the budget and book a consultation.",
    due: "Tomorrow at 10:00 AM",
  },
  {
    name: "Quote sent",
    lead: "Full home interiors",
    source: "Facebook · Lead form",
    owner: "Sales manager",
    action: "Follow up on the estimate and ask if the scope needs adjusting.",
    due: "Friday at 3:30 PM",
  },
  {
    name: "Won",
    lead: "Bedroom storage enquiry",
    source: "Instagram · WhatsApp ad",
    owner: "Project coordinator",
    action:
      "Hand over the agreed scope and arrange the first site measurement.",
    due: "Monday at 12:00 PM",
  },
  {
    name: "Lost",
    lead: "Office fit-out enquiry",
    source: "Facebook · Lead form",
    owner: "Sales manager",
    action:
      "Record that the site is outside the service area and close the enquiry.",
    due: "Closed",
  },
] as const;

export function CrmPreview() {
  const [selected, select] = useState(0);
  const current = stages[selected];

  return (
    <section className="wrap section workflow-section" id="crm-demo">
      <div className="workflow-heading">
        <h2>
          Give every lead <em>a next step</em>
        </h2>
        <p>
          See how your team can track an enquiry from the first message to a
          booking or sale. Select a stage to see a sample lead.
        </p>
      </div>
      <div className="demo-shell">
        <div className="demo-title">
          <div>
            <PanelsTopLeft size={20} />
            <h3>Sales CRM pipeline</h3>
          </div>
          <span>Sample data</span>
        </div>
        <div className="demo-content">
          <div className="crm-stages" role="group" aria-label="Lead stages">
            {stages.map(({ name, lead }, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={selected === index}
                aria-controls="crm-lead"
                onClick={() => select(index)}
              >
                <span className="crm-stage-mark" aria-hidden="true" />
                <strong>{name}</strong>
                <span className="crm-lead-label">{lead}</span>
              </button>
            ))}
          </div>
          <div id="crm-lead" className="crm-lead" aria-live="polite">
            <div>
              <span className="crm-current">{current.name}</span>
              <h3>{current.lead}</h3>
              <p>{current.source}</p>
            </div>
            <dl>
              <div>
                <dt>Lead owner</dt>
                <dd>{current.owner}</dd>
              </div>
              <div>
                <dt>Next action</dt>
                <dd>{current.action}</dd>
              </div>
              <div>
                <dt>Follow-up</dt>
                <dd>{current.due}</dd>
              </div>
            </dl>
          </div>
          <p className="demo-note">
            Track enquiries by campaign. Use qualified leads, quotes and sales
            to decide which ads to keep running.
          </p>
        </div>
      </div>
    </section>
  );
}
