/**
 * Site-wide identity used by metadata, structured data and the generated
 * share image. Set NEXT_PUBLIC_SITE_URL when the site moves to a custom
 * domain; on Vercel the production URL is picked up automatically.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const SITE_NAME = "Miteshkumar Moirangthem";

export const SITE_ROLE = "Doctoral Scholar, Chemical Engineering";

export const SITE_AFFILIATION = "Indian Institute of Technology Ropar";

export const SITE_DESCRIPTION =
  "Doctoral scholar in Chemical Engineering at IIT Ropar, using molecular dynamics and computational chemistry to study nanomaterials, coatings, hydrogels and water. Director & CEO of NimbusMD.";

export const SITE_PROFILES = [
  "https://scholar.google.com/citations?user=6Nt1fYcAAAAJ&hl=en",
  "https://www.researchgate.net/profile/Miteshkumar-Moirangthem",
  "https://www.linkedin.com/in/mitesh-moirangthem/",
];
