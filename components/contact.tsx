import { Mail, Phone } from "lucide-react";
import { email, phone, tel } from "@/lib/site";
import { Enquiry } from "./enquiry";
export function Contact({ selected }: { selected?: string }) {
  return (
    <section id="contact" className="blue contact">
      <div className="ribbons" />
      <div className="wrap split section">
        <div>
          <h2>
            Tell us what <em>you need.</em>
          </h2>
          <p>
            Leave your number and we’ll call to discuss your work and prepare a
            free quote.
          </p>
          <a href={tel}>
            <Phone />
            {phone}
          </a>
          <a href={"mailto:" + email}>
            <Mail />
            {email}
          </a>
        </div>
        <div className="form-box">
          <h3>Get a free quote</h3>
          <Enquiry selected={selected} />
        </div>
      </div>
    </section>
  );
}
