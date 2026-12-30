import Link from "next/link";
import {
  ArrowUpRight,
  Clapperboard,
  Fingerprint,
  Megaphone,
  ListFilter,
  MessageSquareText,
  ChartNoAxesCombined,
  Armchair,
  Ruler,
  MessageCircle,
} from "lucide-react";

const steps = [
  {
    Icon: Clapperboard,
    title: "Plan the offer and create the video",
    text: "Choose one offer, write the script, plan the shots, and edit approved footage with captions and a clear call to action.",
  },
  {
    Icon: Megaphone,
    title: "Launch and test Meta ads",
    text: "Set the campaign goal and target area. Test different opening shots and messages on Facebook and Instagram.",
  },
  {
    Icon: ListFilter,
    title: "Capture and qualify enquiries",
    text: "Use a lead form, website form or WhatsApp. Ask about location, timing and what the customer needs.",
  },
  {
    Icon: MessageSquareText,
    title: "Assign and follow up in CRM",
    text: "Save the campaign source, assign a salesperson, and schedule the next call or WhatsApp follow-up.",
  },
  {
    Icon: ChartNoAxesCombined,
    title: "Review quotes and sales",
    text: "Compare ad spend with qualified enquiries, quotes and sales. Use the results to improve the next video and campaign.",
  },
];

const frames = [
  {
    Icon: Armchair,
    time: "0–3 sec",
    title: "Hook",
    screen: "Planning a new living room?",
    direction: "Open on the finished room to show the result.",
  },
  {
    Icon: Ruler,
    time: "3–12 sec",
    title: "Show the work",
    screen: "See the layout before you start.",
    direction: "Cut from the room measurements to the design preview.",
  },
  {
    Icon: MessageCircle,
    time: "12–18 sec",
    title: "Call to action",
    screen: "Send us your room size.",
    direction: "End with one WhatsApp prompt and a clear next step.",
  },
];

export function MarketingWorkflow() {
  return (
    <section className="wrap section workflow-section" id="marketing-workflow">
      <div className="workflow-heading">
        <h2>
          From ad creative <em>to sales follow-up</em>
        </h2>
        <p>
          We plan the campaign, create the ad, and set up a way for your team to
          see what happens after each enquiry.
        </p>
      </div>
      <div className="workflow-layout marketing-layout">
        <ol className="workflow-steps" aria-label="Digital marketing workflow">
          {steps.map(({ Icon, title, text }) => (
            <li key={title}>
              <Icon size={21} />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="demo-shell storyboard" id="meta-video">
          <div className="demo-title">
            <div>
              <Clapperboard size={20} />
              <h3>Meta ad video creation</h3>
            </div>
            <span>Sample storyboard</span>
          </div>
          <div className="demo-content">
            <p>
              Here’s how we’d plan an 18-second vertical video for an interiors
              business.
            </p>
            <ol className="story-frames">
              {frames.map(({ Icon, time, title, screen, direction }) => (
                <li key={title}>
                  <div className="story-screen">
                    <span>{time}</span>
                    <Icon size={34} aria-hidden="true" />
                    <strong>{screen}</strong>
                  </div>
                  <h4>{title}</h4>
                  <p>{direction}</p>
                </li>
              ))}
            </ol>
            <p className="demo-note">
              Deliverables can include scripts, vertical edits, captions and
              alternate hooks for testing.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WorkflowLinks() {
  return (
    <section
      className="wrap section workflow-section"
      aria-labelledby="workflow-links-title"
    >
      <h2 id="workflow-links-title">
        See how it <em>works</em>
      </h2>
      <div className="workflow-links">
        <Link
          href="/services/hrms-software#hrms-demo"
          className="workflow-link"
        >
          <div className="workflow-link-icon">
            <Fingerprint size={24} />
          </div>
          <div>
            <h3>HRMS &amp; payroll</h3>
            <p>
              See how biometric attendance, leave and payroll review fit
              together.
            </p>
            <span>
              Explore the HRMS dashboard <ArrowUpRight size={16} />
            </span>
          </div>
        </Link>
        <Link
          href="/services/digital-marketing#marketing-workflow"
          className="workflow-link"
        >
          <div className="workflow-link-icon">
            <Clapperboard size={24} />
          </div>
          <div>
            <h3>Meta ads &amp; sales CRM</h3>
            <p>
              Follow a video ad from the first script through enquiries, quotes
              and sales.
            </p>
            <span>
              Explore the marketing workflow <ArrowUpRight size={16} />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
