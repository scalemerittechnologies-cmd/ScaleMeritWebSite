import { services, servicePath } from "@/lib/services";
import { site } from "@/lib/site";
export default function sitemap() {
  return ["/", ...services.map(servicePath), "/privacy"].map((path) => ({
    url: site + path,
  }));
}
