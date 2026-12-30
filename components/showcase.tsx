"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animate } from "motion/mini";
import {
  Store,
  GraduationCap,
  Hospital,
  Pill,
  BedDouble,
  House,
  LayoutGrid,
  Package,
  Users,
  ShoppingBag,
  ChartNoAxesCombined,
  Settings,
  Bell,
  ChevronDown,
  IndianRupee,
  CalendarDays,
  Check,
  Menu,
  Wifi,
  BatteryFull,
  Signal,
} from "lucide-react";
import { industries, type Industry } from "@/lib/industries";
import { Quote } from "./shell";
import { WhatsApp } from "./brand";
const icons = [Store, GraduationCap, Hospital, Pill, BedDouble, House];
const curve =
  "M0 112 C22 110 32 77 52 83 S77 99 97 82 S127 35 149 49 S178 79 201 66 S233 22 254 29 S276 53 298 44 S334 9 362 6";
function Chart({ id }: { id: string }) {
  return (
    <div className="graph">
      <svg viewBox="0 0 362 130" preserveAspectRatio="none">
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor="#0170e8" stopOpacity=".28" />
            <stop offset="1" stopColor="#0170e8" stopOpacity=".01" />
          </linearGradient>
        </defs>
        {[10, 47, 84, 121].map((y) => (
          <path
            d={"M0 " + y + "H362"}
            stroke="#d5e1ee"
            strokeDasharray="4 4"
            key={y}
          />
        ))}
        <path d={curve + " L362 130 H0Z"} fill={"url(#" + id + ")"} />
        <path d={curve} fill="none" stroke="#0170e8" strokeWidth="3.3" />
        {[
          [52, 83],
          [149, 49],
          [254, 29],
          [362, 6],
        ].map(([x, y]) => (
          <circle
            cx={x}
            cy={y}
            key={x}
            r="4.2"
            fill="#0170e8"
            stroke="white"
            strokeWidth="1.8"
          />
        ))}
      </svg>
      <div className="flex justify-between">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
    </div>
  );
}
function Stats({ sample }: { sample: Industry }) {
  return (
    <div className="stats">
      {sample.stats.map(([name, value], i) => {
        const Icon = [
          value.startsWith("₹") ? IndianRupee : CalendarDays,
          ShoppingBag,
          Users,
        ][i];
        return (
          <div key={name}>
            <div className="flex items-center">
              <Icon />
              {name}
            </div>
            <strong>{value}</strong>
          </div>
        );
      })}
    </div>
  );
}
function Dashboard({ sample: s }: { sample: Industry }) {
  return (
    <figure className="device" aria-label={s.name + " dashboard sample screen"}>
      <div className="desktop" aria-hidden="true">
        <div className="rail">
          <Image src="/logo-icon.png" width={33} height={33} alt="" />
          {[
            LayoutGrid,
            ShoppingBag,
            Package,
            Users,
            ChartNoAxesCombined,
            Settings,
          ].map((Icon, i) => (
            <Icon key={i} />
          ))}
        </div>
        <div className="workspace">
          <div className="dash-title flex items-center">
            <b>{s.name} Dashboard</b>
            <Bell />
            <span>SM</span>
          </div>
          <Stats sample={s} />
          <div className="plot">
            <div className="flex items-center justify-between">
              <b>{s.stats[0][0]} overview</b>
              <span>
                Last 7 days <ChevronDown />
              </span>
            </div>
            <Chart id="sales" />
          </div>
          <div className="activity">
            <b>{s.table}</b>
            <div className="flex">
              {s.rows.slice(0, 2).map(([item, status]) => (
                <span key={item}>
                  {item}
                  <i>{status}</i>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="mobile-screen" aria-hidden="true">
        <div className="signals flex items-center">
          9:41
          <span />
          <Signal />
          <Wifi />
          <BatteryFull />
        </div>
        <div className="app-title flex justify-between items-center">
          <Menu />
          <b>Overview</b>
          <Bell />
        </div>
        <div className="balance">
          {s.stats[0][0]}
          <strong>{s.stats[0][1]}</strong>
          <div className="bars">
            {[34, 55, 42, 75, 60, 78, 100].map((h, i) => (
              <i key={i} style={{ height: h + "%" }} />
            ))}
          </div>
        </div>
        <b>{s.table}</b>
        {s.rows.map(([a, b]) => (
          <div className="entry" key={a}>
            <ShoppingBag />
            {a}
            <span>{b}</span>
          </div>
        ))}
      </div>
      <figcaption>Sample screen</figcaption>
    </figure>
  );
}
function Report({ sample: s }: { sample: Industry }) {
  return (
    <figure className="report">
      <figcaption className="flex justify-between items-center">
        <strong>{s.table}</strong>
        <span>Sample screen</span>
      </figcaption>
      <Stats sample={s} />
      <table>
        <thead>
          <tr>
            <th>{s.column}</th>
            <th>Time</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {s.rows.map(([item, status], i) => (
            <tr key={item}>
              <td>{item}</td>
              <td>{["11:30 am", "11:15 am", "10:45 am"][i]}</td>
              <td>
                <span>{status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
export function Showcase() {
  const [active, select] = useState(0);
  const sample = industries[active],
    s = sample.service;
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(active);
  useEffect(() => {
    if (
      previous.current !== active &&
      panel.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      animate(
        panel.current,
        { opacity: [0.35, 1], transform: ["translateY(8px)", "translateY(0)"] },
        { duration: 0.28, ease: "easeOut" },
      );
    }
    previous.current = active;
  }, [active]);
  return (
    <>
      <section className="hero blue">
        <div className="ribbons" />
        <div className="wrap hero-layout">
          <div className="pitch">
            <h1>
              Software, websites and marketing <span>that help your</span>{" "}
              <em>business grow</em>
            </h1>
            <p>
              We build tools to manage your daily work and help you reach more
              customers.
            </p>
            <div className="actions">
              <Quote />
              <WhatsApp />
            </div>
          </div>
          <Dashboard sample={sample} />
        </div>
      </section>
      <section className="wrap section industries" id="industries">
        <h2>
          What do you <em>run?</em>
        </h2>
        <div
          className="selector"
          role="group"
          aria-label="Choose your industry"
        >
          {industries.map(({ name }, i) => {
            const Icon = icons[i];
            return (
              <button
                key={name}
                aria-controls="industry"
                aria-pressed={i === active}
                onClick={() => select(i)}
              >
                <Icon />
                {name}
              </button>
            );
          })}
        </div>
        <div className="split industry" id="industry" ref={panel}>
          <div aria-live="polite">
            <h3>{s.name}</h3>
            <p>{s.problem}</p>
            <ul>
              {s.features.map((f) => (
                <li key={f}>
                  <Check size={18} />
                  {f}
                </li>
              ))}
            </ul>
            <Quote requirement={s.name}>Get a Free Quote</Quote>
          </div>
          <Report sample={sample} />
        </div>
      </section>
    </>
  );
}
