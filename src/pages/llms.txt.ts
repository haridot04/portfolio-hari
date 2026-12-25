// A short map of the site for AI assistants (format: llmstxt.org). The full profile is agents.md.
import type { APIRoute } from 'astro';
import { experiments, links, url, writings } from '../data/site';

export const GET: APIRoute = ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const text = `# Harikrishnan R U (Hari)

> Portfolio of Harikrishnan R U, known as Hari, who works in growth and product. Doubled Gistr's active users from 10K to 20K in 3 months as its sole growth hire, after switching careers from consulting at Oracle. Based in Bangalore, India. Open to full-time and freelance work in growth, design and AI creatives, remote or with relocation.

## Start here

- [Full profile](${abs(url('/agents.md'))}): work history, projects, skills, education and contact in one Markdown file
- [Resume](${abs(links.resume)}): PDF

## Pages

- [Home](${abs(url('/'))}): intro, experience, experiments and writings
- [About](${abs(url('/about/'))}): how Hari got from a camera at 13 to growth
${experiments.map((e) => `- [${e.title}](${abs(`${e.href}/`)}): ${e.pageDescription}`).join('\n')}
- [Design/Video/AI gallery](${abs(url('/experiments/creatives/design-video-ai/'))}): posters, videos and photography

## Writings

${writings.map((w) => `- [${w.title}](${w.href}): ${w.date}. ${w.summary}`).join('\n')}
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
