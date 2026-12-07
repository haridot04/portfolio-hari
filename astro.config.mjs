import { defineConfig } from 'astro/config';

export default defineConfig({
  // Published on GitHub Pages at haridot04.github.io/portfolio-hari.
  // With a custom domain later: set site to it and remove base.
  site: 'https://haridot04.github.io',
  base: '/portfolio-hari',
  server: { port: 4330 },
  devToolbar: { enabled: false },
  // Start loading a page when a link is hovered or tapped, so moving between pages feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
