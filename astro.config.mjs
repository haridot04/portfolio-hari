import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://example.com', // TODO: set the real domain before launch
  server: { port: 4330 },
  devToolbar: { enabled: false },
  // Start loading a page when a link is hovered or tapped, so moving between pages feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
