"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, Phone, X } from "lucide-react";
import { phone, tel } from "@/lib/site";
import { Brand, WhatsApp } from "./brand";
import { Enquiry } from "./enquiry";
import { usePathname } from "next/navigation";

const nav = [
  ["Services", "services"],
  ["Industries", "industries"],
  ["How We Work", "process"],
  ["Contact", "contact"],
];
export function Quote({
  requirement,
  children = "Get a Free Quote",
  className = "",
}: {
  requirement?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={"button quote " + className}
      aria-haspopup="dialog"
      onClick={() =>
        window.dispatchEvent(new CustomEvent("quote", { detail: requirement }))
      }
    >
      {children}
      <ArrowRight size={19} />
    </button>
  );
}
export function Header() {
  const [open, toggle] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  return (
    <header
      className="top"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          toggle(false);
          menu.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
    >
      <div className="wrap flex items-center justify-between">
        <Brand />
        <button
          type="button"
          className="menu"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          ref={menu}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" className={open ? "expanded" : ""} aria-label="Main">
          {nav.map(([label, id]) => (
            <a key={id} onClick={() => toggle(false)} href={"/#" + id}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-links flex items-center">
          <a href={tel} className="call">
            <Phone size={18} />
            {phone}
          </a>
          <Quote />
        </div>
      </div>
    </header>
  );
}
const closed = "sm-closed",
  sent = "sm-sent";
export function Popup() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [choice, choose] = useState("");
  const [version, reset] = useState(0);
  const last = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const box = dialog.current!;
    let used = false;
    function show(value?: string) {
      if (box.open) return;
      used = true;
      last.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      choose(
        value ||
          document.querySelector<HTMLSelectElement>("#contact select")?.value ||
          "",
      );
      reset((v) => v + 1);
      box.showModal();
      box.querySelector("button")?.focus();
    }
    function manual(event: Event) {
      show((event as CustomEvent<string>).detail);
    }
    function automatic() {
      if (
        used ||
        document.hidden ||
        path === "/privacy" ||
        box.open ||
        [...document.querySelectorAll("video")].some(
          (video) => !video.paused,
        ) ||
        document.querySelector(".thanks")
      )
        return;
      if (
        document.activeElement?.closest(
          "form,[contenteditable=true],.demo-shell",
        ) ||
        document.querySelector(
          "form[data-editing=true], [aria-expanded=true].menu",
        )
      )
        return;
      try {
        if (
          localStorage.getItem(sent) ||
          Date.now() - Number(localStorage.getItem(closed)) < 604800000
        )
          return;
      } catch {}
      show();
    }
    function scroll() {
      const range = document.documentElement.scrollHeight - innerHeight;
      if (range > 0 && scrollY >= range * 0.4) automatic();
    }
    const timer = setTimeout(automatic, 8000);
    window.addEventListener("quote", manual);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("quote", manual);
    };
  }, [path]);

  // The native close event is queued. Record dismissal before a possible reload.
  function dismiss() {
    try {
      localStorage.setItem(closed, String(Date.now()));
    } catch {}
    dialog.current?.close();
    last.current?.focus({ preventScroll: true });
  }
  return (
    <>
      <div className="mobile-bar">
        <a href={tel} className="call">
          <Phone size={18} />
          Call
        </a>
        <WhatsApp short />
        <Quote>Get Quote</Quote>
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="quote-title"
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dismiss();
        }}
        onKeyDown={(e) => {
          if (e.key !== "Tab") return;
          const targets = e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not(:disabled),input:not([tabindex="-1"]):not(:disabled),select:not(:disabled),a[href],[tabindex="0"]',
          );
          const first = targets[0],
            end = targets[targets.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            end.focus();
            e.preventDefault();
          }
          if (!e.shiftKey && document.activeElement === end) {
            first.focus();
            e.preventDefault();
          }
        }}
      >
        <div className="sheet">
          <button
            type="button"
            className="close"
            aria-label="Close enquiry"
            onClick={dismiss}
          >
            <X />
          </button>
          <h2 id="quote-title">Get a free quote</h2>
          <Enquiry key={version} selected={choice} popup />
        </div>
      </dialog>
    </>
  );
}
