import Link from "next/link";
import Image from "next/image";
import { whatsapp } from "@/lib/site";
export function Brand() {
  return (
    <Link href="/" className="brand">
      <Image src="/logo-icon.png" width={60} height={60} alt="" priority />
      <span>
        SCALE<span>MERIT</span> <small>TECHNOLOGIES</small>
      </span>
    </Link>
  );
}
export function WhatsApp({
  requirement,
  short = false,
}: {
  requirement?: string;
  short?: boolean;
}) {
  return (
    <a className="button whatsapp" href={whatsapp(requirement)}>
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <path d="M3.8 17.3A10 10 0 1 1 7 20.7L2 22z" />
        <path
          stroke="none"
          fill="currentColor"
          d="M8.3 6.5c-.9 0-1.9 1.6-1.9 2.9 0 2.9 4.9 8.1 8.7 8.1 1.3 0 2.9-1.1 2.9-2.6 0-.4-2.8-1.8-3.2-1.8-.5 0-1.2 1.6-1.7 1.4-1.3-.5-3.1-2.1-3.6-3.3-.2-.5 1.1-1.2 1.1-1.8 0-.3-1-2.9-1.4-2.9z"
        />
      </svg>
      {short ? "WhatsApp" : "WhatsApp Us"}
    </a>
  );
}
