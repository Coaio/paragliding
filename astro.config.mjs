import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { satteriTagExternalLinks } from './src/lib/links';

const site = (process.env.SITE || 'https://paragliding.app').replace(/\/$/, '');
const rawBase = process.env.BASE_PATH || '/';
const base = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/|\/$/g, '')}`;

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  publicDir: 'static',
  markdown: {
    // Tag external links in Markdown with utm_source=paragliding.app and keep the Referer.
    processor: satteri({ hastPlugins: [satteriTagExternalLinks] }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
  server: {
    port: 1313,
    host: true,
  },
});
