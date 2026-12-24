import { defineConfig } from "astro/config";

const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: process.env.SITE_URL ?? (vercel ? `https://${vercel}` : "https://example.com"),
  build: { assets: "assets" },
  vite: { build: { modulePreload: false, chunkSizeWarningLimit: 900 } },
});
