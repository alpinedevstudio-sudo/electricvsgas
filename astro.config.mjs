// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: "https://www.electricvsgas.com",
  integrations: [
    mdx(),
    react(),
    sitemap({
      serialize(item) {
        if (item.url === "https://www.electricvsgas.com/") {
          return { ...item, changefreq: "weekly", priority: 1.0 };
        }
        if (item.url === "https://www.electricvsgas.com/blog/") {
          return { ...item, changefreq: "weekly", priority: 0.8 };
        }
        if (item.url.includes("/blog/")) {
          return { ...item, changefreq: "monthly", priority: 0.7 };
        }
        return { ...item, changefreq: "monthly", priority: 0.9 };
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()]
  }
});