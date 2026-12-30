"use client";
import { useId, useRef, useState } from "react";
import { ArrowRight, CircleCheck, Phone } from "lucide-react";
import { choices } from "@/lib/services";
import { tel } from "@/lib/site";

import { WhatsApp } from "./brand";

type Errors = Record<string, string>;
export function Enquiry({
  selected = "",
  popup = false,
}: {
  selected?: string;
  popup?: boolean;
}) {
  const [requirement, set] = useState(selected);
  const [errors, show] = useState<Errors>({});
  const [pending, loading] = useState(false);
  const [editing, edit] = useState(false);
  const [success, done] = useState("");
  const guard = useRef(false);
  const prefix = useId();
  function attrs(name: string) {
    const id = prefix + name;
    return {
      name,
      id,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? id + "-error" : undefined,
    };
  }
  function error(name: string) {
    return (
      errors[name] && (
        <span className="error" id={prefix + name + "-error"}>
          {errors[name]}
        </span>
      )
    );
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (guard.current) return;
    guard.current = true;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    const fields: Errors = {};
    if (!data.name.trim()) fields.name = "Enter your name.";
    const digits = data.phone.replace(/[ ().-]/g, "");
    if (!/^(?:(?:\+91)?[6-9]\d{9}|\+(?!91)[1-9]\d{5,14})$/.test(digits))
      fields.phone =
        "Use a 10-digit mobile starting with 6–9, or include + and the country code.";
    if (!data.requirement) fields.requirement = "Choose a service.";
    if (data.requirement === "Other" && !data.other_details.trim())
      fields.other_details = "Tell us briefly what you need.";
    function invalid(messages: Errors) {
      show(messages);
      guard.current = false;
      requestAnimationFrame(() =>
        document.getElementById(prefix + Object.keys(messages)[0])?.focus(),
      );
    }
    if (Object.keys(fields).length) return invalid(fields);
    loading(true);
    show({});
    try {
      const query = new URLSearchParams(location.search);
      for (const key of ["utm_source", "utm_medium", "utm_campaign"])
        data[key] = (query.get(key) || "").slice(0, 160);
      data.source_page = location.pathname;
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      const result = await res.json();
      if (res.status === 201 && result.saved === true) {
        try {
          localStorage.setItem("sm-sent", "1");
        } catch {}
        done(data.other_details || data.requirement);
        requestAnimationFrame(() =>
          document.getElementById(prefix + "thanks")?.focus(),
        );
      } else if (result.errors) invalid(result.errors);
      else
        show({
          send:
            res.status === 429
              ? "Too many attempts. Please try later, call or use WhatsApp."
              : "We couldn’t save your enquiry. Please try again, call or use WhatsApp.",
        });
    } catch {
      show({
        send: "We couldn’t confirm your enquiry. Please call or use WhatsApp.",
      });
    } finally {
      guard.current = false;
      loading(false);
    }
  }
  if (success)
    return (
      <div
        className="thanks"
        role="status"
        tabIndex={-1}
        id={prefix + "thanks"}
      >
        <CircleCheck size={38} />
        <p>Thank you, we will call you soon.</p>
        <WhatsApp requirement={success} />
      </div>
    );
  return (
    <form
      className="enquiry"
      onSubmit={submit}
      noValidate
      data-editing={editing}
      onChange={() => edit(true)}
    >
      <fieldset disabled={pending}>
        <label>
          Name
          <input
            {...attrs("name")}
            placeholder="Your name"
            autoComplete="name"
            maxLength={100}
            required
          />
          {error("name")}
        </label>
        <label>
          Mobile Number
          <input
            {...attrs("phone")}
            placeholder="Mobile number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={32}
            required
          />
          {error("phone")}
        </label>
        <label>
          Requirement
          <select
            {...attrs("requirement")}
            value={requirement}
            onChange={(e) => set(e.target.value)}
            required
          >
            <option value="" disabled>
              Select a service
            </option>
            {choices.map((c) => (
              <optgroup key={c.group} label={c.group}>
                {c.names.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </optgroup>
            ))}
            <option>Other</option>
          </select>
          {error("requirement")}
        </label>
        {requirement === "Other" && (
          <label>
            What do you need?
            <input {...attrs("other_details")} maxLength={240} required />
            {error("other_details")}
          </label>
        )}
        <div className="trap" aria-hidden="true">
          <label>
            Leave blank
            <input name="company_url" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <button className="button quote" type="submit" aria-busy={pending}>
          {pending ? "Sending…" : "Request a call back"}
          <ArrowRight size={18} />
        </button>
      </fieldset>
      <p className="consent">
        By submitting, you agree to be contacted about this enquiry.{" "}
        <a href="/privacy" target={popup ? "_blank" : undefined} rel="noopener">
          Privacy policy
        </a>
      </p>
      {errors.send && (
        <div role="alert" className="fallback">
          <p>{errors.send}</p>
          <div className="flex gap-4 items-center">
            <WhatsApp requirement={requirement} />
            <a className="call" href={tel}>
              <Phone size={18} />
              Call
            </a>
          </div>
        </div>
      )}
    </form>
  );
}
