import { metadataFor } from "@/lib/seo";
import { email } from "@/lib/site";
export const metadata = metadataFor(
  "Privacy policy",
  "Learn what ScaleMerit collects when you request a quote, why we use it and how to request a change or deletion.",
  "/privacy",
);
export default function Page() {
  return (
    <article className="wrap section prose">
      <h1>Privacy policy</h1>
      <p>
        ScaleMerit Technologies uses the details you submit to discuss your
        enquiry, prepare a quote and follow up with you.
      </p>
      <h2>What we collect</h2>
      <p>
        We store your name, phone number, selected service, any requirement you
        type, the page path and any campaign source, medium or campaign name in
        its link. We record when you enquired and may add a status and notes to
        follow up. Please leave out sensitive details.
      </p>
      <h2>How we use and store it</h2>
      <p>
        We use Cloudflare to host this site and store enquiries, and restrict
        access to our administrator. Cloudflare processes requests to deliver
        and protect this site. To limit spam, we temporarily store coded
        identifiers based on phone numbers and network addresses. We keep
        enquiry details while needed for follow-up and business records. We do
        not sell your information.
      </p>
      <h2>On your device</h2>
      <p>
        We use local storage to remember a closed form for seven days and to
        stop automatic prompts after a submission. Signing in to the admin area
        uses a session cookie. We use no advertising trackers or analytics.
      </p>
      <h2>Calls and WhatsApp</h2>
      <p>
        A call opens your dialler. WhatsApp links open WhatsApp with a suggested
        message that you can edit before sending. Those services handle
        information under their own policies.
      </p>
      <h2>Your choices</h2>
      <p>
        To stop follow-ups, ask about your data, correct it or request deletion,
        email <a href={"mailto:" + email}>{email}</a>.
      </p>
    </article>
  );
}
