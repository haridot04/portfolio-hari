// Lists every page on the site for search engines. New pages are picked up on their own.
import type { APIRoute } from 'astro';
import { url } from '../data/site';

const files = Object.keys(import.meta.glob('./**/*.astro'));

export const GET: APIRoute = ({ site }) => {
  const paths = files
    .map((file) => file.replace(/^\.\//, '').replace(/\.astro$/, '').replace(/(^|\/)index$/, ''))
    .filter((path) => path !== '404')
    .sort();
  const entries = paths.map((path) => `  <url><loc>${new URL(url(path ? `/${path}/` : '/'), site)}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
