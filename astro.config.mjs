import { defineConfig } from 'astro/config';

export default defineConfig({
  // Published on GitHub Pages at the custom domain (see public/CNAME).
  site: 'https://wtfhari.com',
  server: { port: 4330 },
  devToolbar: { enabled: false },
  // Start loading a page when a link is hovered or tapped, so moving between pages feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
