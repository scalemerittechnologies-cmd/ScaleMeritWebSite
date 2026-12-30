import Link from "next/link";
import { Brand } from "@/components/brand";
export const metadata = {
  title: "Page not found | ScaleMerit Technologies",
  robots: { index: false },
};
export default function NotFound() {
  return (
    <main className="wrap section prose">
      <Brand />
      <h1>Page not found</h1>
      <p>
        We couldn’t find this page. Explore our services or get in touch from
        the home page.
      </p>
      <Link className="button quote" href="/">
        Back to home
      </Link>
    </main>
  );
}
