import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ArrowRight } from "lucide-react";
import { services, servicePath } from "@/lib/services";
import { site, company } from "@/lib/site";
import { metadataFor } from "@/lib/seo";
import { Quote } from "@/components/shell";
import { WhatsApp } from "@/components/brand";
import { Contact } from "@/components/contact";
import { HrmsPreview } from "@/components/hrms-preview";
import { CrmPreview } from "@/components/crm-preview";
import { MarketingWorkflow } from "@/components/marketing-workflow";
import { MarketingReels } from "@/components/marketing-reels";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () =>
  services.map(({ slug }) => ({ slug }));
async function getService({ params }: Props) {
  const { slug } = await params;
  return services.find((s) => s.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const s = await getService(props);
  return metadataFor(s.name, s.intro, servicePath(s));
}
export default async function Page(props: Props) {
  const s = await getService(props);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    url: site + servicePath(s),
    description: s.intro,
    provider: {
      "@type": "Organization",
      "@id": site + "/#company",
      name: company,
      url: site,
    },
    areaServed: "IN",
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <section className="blue service-head">
        <div className="ribbons" />
        <div className="wrap section">
          <Link href="/#services">All services</Link>
          <h1>{s.name}</h1>
          <p>{s.intro}</p>
          <div className="actions">
            <Quote requirement={s.name} />
            <WhatsApp requirement={s.name} />
          </div>
          {s.slug === "hrms-software" && (
            <a className="service-jump" href="#hrms-demo">
              Try the HRMS demo <ArrowRight size={17} />
            </a>
          )}
          {s.slug === "digital-marketing" && (
            <div className="reel-nav">
              <a className="service-jump" href="#marketing-reels">
                Watch campaign reels <ArrowRight size={17} />
              </a>
              <a className="service-jump" href="#marketing-workflow">
                See the campaign workflow <ArrowRight size={17} />
              </a>
            </div>
          )}
          {s.slug === "meta-ad-campaigns" && (
            <a className="service-jump" href="#marketing-workflow">
              See the video and campaign workflow <ArrowRight size={17} />
            </a>
          )}
          {s.slug === "whatsapp-crm" && (
            <a className="service-jump" href="#crm-demo">
              Try the CRM demo <ArrowRight size={17} />
            </a>
          )}
        </div>
      </section>
      {s.slug === "hrms-software" && <HrmsPreview />}
      {s.slug === "digital-marketing" && <MarketingReels />}
      {(s.slug === "digital-marketing" || s.slug === "meta-ad-campaigns") && (
        <MarketingWorkflow />
      )}
      {(s.slug === "digital-marketing" ||
        s.slug === "meta-ad-campaigns" ||
        s.slug === "whatsapp-crm") && <CrmPreview />}
      <section className="wrap section split industry">
        <div>
          <h2>How it helps</h2>
          <p>{s.problem}</p>
          <ul>
            {s.features.map((f) => (
              <li key={f}>
                <Check size={18} />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="prep">
          <h3>For our first call</h3>
          <p>{s.start}</p>
          <a href="#contact">
            Request a call <ArrowRight size={18} />
          </a>
        </div>
      </section>
      <Contact selected={s.name} />
    </>
  );
}
