export const groups = [
  "Business software",
  "Web and apps",
  "Marketing and leads",
  "Design",
] as const;
export type Service = {
  name: string;
  slug: string;
  group: (typeof groups)[number];
  intro: string;
  problem: string;
  features: readonly [string, string, string];
  start: string;
};
function service(
  group: Service["group"],
  name: string,
  intro: string,
  problem: string,
  features: Service["features"],
  start: string,
): Service {
  return {
    name,
    slug: name.toLowerCase().replaceAll(" ", "-"),
    group,
    intro,
    problem,
    features,
    start,
  };
}
const [software, web, marketing, design] = groups;
export const services = [
  service(
    software,
    "Custom Software",
    "Bring tasks from different registers and spreadsheets into one system your team can share.",
    "When staff enter the same details twice, small differences can hold up an order. We map each step from the first request to the final bill.",
    [
      "Forms that match your daily work",
      "Separate access for each staff role",
      "Reports you can download and share",
    ],
    "Walk us through a recent order and where it got stuck.",
  ),
  service(
    software,
    "Showroom Software",
    "Manage sales, stock and customer follow-ups from one place.",
    "When bills and stock are kept separately, it’s easy to promise an item that’s already sold. See what’s available before you take an order.",
    [
      "Billing and live stock updates",
      "Customer enquiries and follow-up reminders",
      "Daily sales and payment reports",
    ],
    "Tell us how many counters you use and how you track product sizes, models or colours.",
  ),
  service(
    software,
    "School ERP",
    "Manage admissions, attendance and fees without moving between registers.",
    "Teachers and office staff often have different student lists. A shared student record makes it easier to check attendance and see which fees are due.",
    [
      "Admissions and class lists",
      "Daily attendance and parent updates",
      "Fee receipts and outstanding balances",
    ],
    "Share your class structure, fee schedule and a blank receipt format.",
  ),
  service(
    software,
    "HRMS Software",
    "Manage employee records, biometric attendance, leave and monthly payroll in one place.",
    "Month-end gets difficult when attendance and approved leave are in different files. Link the records before you prepare salaries.",
    [
      "Employee records, shifts, offer and relieving letters",
      "Biometric attendance, missing punches and leave approvals",
      "Salary calculation, payslips and monthly reports",
    ],
    "Tell us your branch count, biometric device model and how you handle late arrivals, leave and overtime.",
  ),
  service(
    software,
    "Hospital Software",
    "Coordinate appointments, patient registration and billing across departments.",
    "A busy reception desk needs to know who is waiting and which doctor is available. Keep the queue up to date as patients move through the hospital.",
    [
      "Appointment calendar and token queue",
      "Role-based access to patient records",
      "Visit bills and payment tracking",
    ],
    "Describe a typical visit from reception to checkout. Please leave out patient details.",
  ),
  service(
    software,
    "Medical Shop Software",
    "Track medicine batches, expiry dates and sales at the counter.",
    "A full shelf can hide a batch that’s close to expiry. Check dates and quantities as you bill and prepare your next purchase list.",
    [
      "Batch and expiry alerts",
      "Counter billing and returns",
      "Low-stock and supplier reports",
    ],
    "Tell us how you record strip and tablet sales, supplier invoices and returns.",
  ),
  service(
    software,
    "Hotel Software",
    "See room availability, bookings and guest bills together at reception.",
    "When a phone booking stays in a notebook, the next shift might assign the same room. Keep bookings and room changes on one shared calendar.",
    [
      "Room calendar and reservations",
      "Check-in and housekeeping updates",
      "Guest bills and balance payments",
    ],
    "Tell us your room types and how you handle early arrivals and extra charges.",
  ),
  service(
    software,
    "Real Estate Software",
    "Keep every property enquiry, site visit and next call in view.",
    "When enquiries sit in separate chats, two agents may call the same buyer. Give each enquiry an owner and a clear next step.",
    [
      "Property listings and availability",
      "Lead assignment and call reminders",
      "Site visits and booking status",
    ],
    "Tell us where enquiries come from and how you divide them among agents.",
  ),
  service(
    web,
    "Website Development",
    "Help visitors understand what you offer and contact you from their phone.",
    "Visitors often need a service detail or a way to get in touch quickly. We organise the pages around those questions.",
    [
      "Service and product pages",
      "Enquiry forms with call and WhatsApp links",
      "Page titles and search-friendly navigation",
    ],
    "Bring your logo, service list and the questions customers ask most often.",
  ),
  service(
    web,
    "App Development",
    "Let customers book, order or check updates on a mobile app built around your service.",
    "When customers call just to ask about an order, staff spend time looking up the same details. Let customers check progress themselves.",
    [
      "Customer accounts and order history",
      "Booking or ordering flows",
      "Status updates and notifications",
    ],
    "Describe the first task a customer should be able to finish on their phone.",
  ),
  service(
    web,
    "AI Automation",
    "Cut repetitive work such as sorting enquiries and drafting replies for staff to review.",
    "Reading every message to find the right department takes time. We set up rules for common requests and send unclear cases to a person.",
    [
      "Enquiry sorting by topic",
      "Draft answers based on your own information",
      "Human review before important actions",
    ],
    "Share a few common questions without customer details and explain which decisions need approval.",
  ),
  service(
    web,
    "WhatsApp CRM",
    "Give your team a shared view of WhatsApp enquiries and follow-ups.",
    "Staff can miss a reply when several people share an inbox. Assign each chat to one person and keep a record of the next call.",
    [
      "Shared inbox with a lead owner for each enquiry",
      "Sales pipeline, follow-up reminders and notes",
      "Campaign source tracking and approved message templates",
    ],
    "Explain who handles new messages and how customers give permission for updates.",
  ),
  service(
    marketing,
    "Digital Marketing",
    "Get a campaign that connects Meta ad videos, lead forms, WhatsApp and sales follow-up.",
    "An ad can bring enquiries your team never calls. Track the campaign that brought each lead and see which enquiries turn into quotes and sales.",
    [
      "Campaign planning, scripts and short video edits",
      "Facebook and Instagram ads with lead form or WhatsApp setup",
      "Sales CRM, follow-up reminders and campaign reporting",
    ],
    "Bring an offer, your target area and any product footage you want to use. Tell us who will follow up on new leads.",
  ),
  service(
    marketing,
    "Meta Ad Campaigns",
    "Create short video ads for Facebook and Instagram, then track the enquiries they bring.",
    "Clicks alone don’t tell you who wants to buy. We connect each ad to a form or conversation and review the responses with your team.",
    [
      "Ad scripts, vertical video edits and captions",
      "Audience selection and testing different creative hooks",
      "Lead forms or WhatsApp, campaign tracking and reviews",
    ],
    "Tell us the offer, target area and ad budget you’re comfortable with.",
  ),
  service(
    marketing,
    "Qualified Leads",
    "Help your sales team decide which enquiries to call first.",
    "An enquiry outside your service area can take as much time as a local one. Ask a few useful questions before passing it to sales.",
    [
      "Enquiry forms tailored to your offer",
      "Checks for location, need and timing",
      "Lead handover and follow-up tracking",
    ],
    "Explain what makes a customer a good fit and which requests you cannot serve.",
  ),
  service(
    marketing,
    "Bulk Messaging",
    "Send relevant updates to customers who have agreed to hear from you.",
    "Sending the same reminder one by one is slow. Group contacts by what they signed up for and schedule the right message for each group.",
    [
      "Consent-based contact lists",
      "Scheduled reminders and announcements",
      "Delivery reports and opt-out handling",
    ],
    "Tell us how you record consent and which updates customers expect.",
  ),
  service(
    design,
    "Graphic Design",
    "Make your business easy to recognise across print, social media and the web.",
    "When each poster uses different colours and lettering, customers may not recognise your business. We build a consistent set of designs.",
    [
      "Logo and brand guidelines",
      "Social posts and ad creatives",
      "Print-ready cards, brochures and banners",
    ],
    "Send your existing branding and the sizes or platforms you need.",
  ),
  service(
    design,
    "Interior Design",
    "Plan a space where customers can find what they need and staff can work comfortably.",
    "A crowded entrance or poorly placed counter can slow service. We plan the layout around how people move through your space.",
    [
      "Floor plans and customer flow",
      "Display, storage and furniture layouts",
      "Lighting, finishes and colour suggestions",
    ],
    "Bring room measurements, photos and a list of items you want to keep.",
  ),
];
export const byGroup = groups.map((group) => ({
  group,
  items: services.filter((s) => s.group === group),
}));
export const choices = byGroup.map(({ group, items }) => ({
  group,
  names: items.map((s) => s.name),
}));
export const servicePath = (s: Service) => "/services/" + s.slug;
