export const site = "https://www.scalemerit.in";
export const company = "ScaleMerit Technologies";
export const phone = "+91 82993 88507";
export const tel = "tel:+918299388507";
export const email = "scalemerittechnologies@gmail.com";
export function whatsapp(requirement?: string) {
  const message = requirement
    ? `Hello ScaleMerit, I would like to discuss my requirement: ${requirement}.`
    : "Hello ScaleMerit, I would like a free quote for my business.";
  return "https://wa.me/918299388507?text=" + encodeURIComponent(message);
}
