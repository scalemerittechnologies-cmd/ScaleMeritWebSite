import { Brand } from "@/components/brand";
import { Header, Popup } from "@/components/shell";
import { byGroup, servicePath } from "@/lib/services";
import { company, phone, tel, email } from "@/lib/site";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <footer className="wrap">
        <div className="foot-links">
          <div>
            <Brand />
            <a href={tel}>{phone}</a>
            <a href={"mailto:" + email}>{email}</a>
          </div>
          {byGroup.map(({ group, items }) => (
            <div key={group}>
              <b>{group}</b>
              {items.map((s) => (
                <a key={s.slug} href={servicePath(s)}>
                  {s.name}
                </a>
              ))}
            </div>
          ))}
        </div>
        <div className="legal flex justify-between">
          <span>© {company}</span>
          <a href="/privacy">Privacy policy</a>
        </div>
      </footer>
      <Popup />
    </div>
  );
}
