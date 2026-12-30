import {
  Store,
  GraduationCap,
  Users,
  Hospital,
  Pill,
  BedDouble,
  House,
  Globe,
  Smartphone,
  Workflow,
  MessageCircle,
  TrendingUp,
  Megaphone,
  UserCheck,
  Send,
  Palette,
  Sofa,
  ArrowUpRight,
  Plus,
  MessagesSquare,
  PanelsTopLeft,
  CodeXml,
  Rocket,
  Headset,
  MonitorSmartphone,
  PhoneCall,
  SlidersHorizontal,
} from "lucide-react";
import { Showcase } from "@/components/showcase";
import { Contact } from "@/components/contact";
import { WorkflowLinks } from "@/components/marketing-workflow";
import { byGroup, servicePath } from "@/lib/services";
import { faq } from "@/lib/faq";
import { company, site, tel, email } from "@/lib/site";
import { metadataFor } from "@/lib/seo";

export const metadata = metadataFor(
  "Software, Websites & Digital Marketing",
  "Get custom software, websites, apps and marketing for your business in India. Explore sample screens for six industries and ask ScaleMerit for a free quote.",
  "/",
);
const serviceIcons = [
  [CodeXml, Store, GraduationCap, Users, Hospital, Pill, BedDouble, House],
  [Globe, Smartphone, Workflow, MessageCircle],
  [TrendingUp, Megaphone, UserCheck, Send],
  [Palette, Sofa],
];
const steps = [
  [
    MessagesSquare,
    "Understand",
    "You show us how you work and tell us what slows you down.",
  ],
  [
    PanelsTopLeft,
    "Design",
    "We sketch the screens so you can check the flow before we build.",
  ],
  [
    CodeXml,
    "Build",
    "We build the features and test them with your everyday tasks.",
  ],
  [
    Rocket,
    "Launch",
    "We help you get set up and show your team how to use it.",
  ],
  [
    Headset,
    "Support",
    "After launch, we help with questions, fixes and changes.",
  ],
] as const;
const reasons = [
  [
    SlidersHorizontal,
    "Made for your work",
    "Keep the steps and reports that already work for you.",
  ],
  [PhoneCall, "Direct contact", "Talk to the person building your software."],
  [
    MonitorSmartphone,
    "Easy to use on a phone",
    "Check updates at the counter or on the move.",
  ],
  [
    Headset,
    "Help after launch",
    "Come back to us when you need help or your business changes.",
  ],
] as const;
export default function Home() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": site + "/#company",
        name: company,
        url: site,
        logo: site + "/logo-icon.png",
        telephone: tel.slice(4),
        email,
        areaServed: "IN",
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Showcase />
      <WorkflowLinks />
      <section id="services" className="services">
        <div className="wrap section">
          <h2>
            Our <em>services</em>
          </h2>
          <div className="catalogue">
            {byGroup.map(({ group, items }, i) => (
              <div key={group}>
                <h3>{group}</h3>
                {items.map((s, j) => {
                  const Icon = serviceIcons[i][j];
                  return (
                    <a key={s.slug} href={servicePath(s)}>
                      <Icon size={21} />
                      {s.name}
                      <ArrowUpRight size={17} />
                    </a>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section process" id="process">
        <h2>
          How we <em>work</em>
        </h2>
        <ol>
          {steps.map(([Icon, title, copy]) => (
            <li key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="why wrap split section">
        <h2>
          Why{" "}
          <span>
            Scale<em>Merit?</em>
          </span>
        </h2>
        <div>
          {reasons.map(([Icon, title, text]) => (
            <div key={title}>
              <Icon />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap section faq">
        <h2>
          Frequently asked <em>questions</em>
        </h2>
        <div>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <Contact />
    </>
  );
}
