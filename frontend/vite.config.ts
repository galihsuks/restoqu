import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defaultSiteUrl } from "./src/constants/seo";
import { seo } from "./seo";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const site = new URL(env.VITE_SITE_URL || defaultSiteUrl).origin;
  return {
    plugins: [react(), tailwindcss(), seo(site)],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  };
});
