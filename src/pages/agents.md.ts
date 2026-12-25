// Everything about Hari in one Markdown file, for AI assistants.
// The facts come from the site and public/hari-resume.pdf. Update this file when either changes.
import type { APIRoute } from 'astro';
import { links, url, writings } from '../data/site';

export const GET: APIRoute = ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const text = `# Harikrishnan R U (Hari)

Hari works in growth and product, and doubled Gistr's active users from 10K to 20K in 3 months as its sole growth hire. Hari is a career switcher: a developer and consultant at Oracle first, now in growth, with a long-running habit of making visual things.

## Availability

- Open to: growth, design and AI creative work
- Type: full-time or freelance
- Based in: Bangalore, India
- Remote: yes
- Relocation: yes
- Best way to reach Hari: ${links.email.replace('mailto:', '')}

## Links

- Website: ${abs(url('/'))}
- LinkedIn: ${links.linkedin}
- X: ${links.x}
- GitHub: https://github.com/haridot04
- Substack: ${links.substack}
- Resume (PDF): ${abs(links.resume)}

## Experience

### Gistr, Growth & Product (March 2026 to May 2026)

Gistr is a learning and research tool with users from more than 60 countries. Hari was the sole growth hire in a team of 6, working alongside the founder.

- Grew active users from 10K to 20K in 3 months, owning acquisition, retention and activation strategy.
- Led brand strategy and the landing page revamp, including its messaging.
- Planned and executed 20+ product launches, including a Product Hunt launch and an AppSumo lifetime-deal campaign.
- Built and ran the content growth engine: organic social on Instagram and Reddit, plus outbound creator outreach, without paid spend.

### Oracle FSS, Consultant (July 2022 to December 2025)

Part of the consulting team helping large enterprises build their financial products.

- Led AI-tool adoption within the team for working with legacy codebases.
- Owned frontend development for AT&T and T-Mobile end to end.
- Learned the ADF framework in one month, became the internal go-to person for it, trained teams and handled production deployments.
- Promoted to Staff Consultant within 1 year.

### Atomberg Technologies, Graphic Design Intern (February 2021 to May 2021)

- Designed 20+ retail hoardings and campaign materials for shopkeepers across India, with the marketing team.

## Projects

- [nextday](https://nextday.wtfhari.com) (web app): an outreach platform that tracks outreach and its metrics, like sent, replied and interested. It has a custom MCP, so Claude can research a company and draft the email.
- [comma](https://github.com/haridot04/comma) (Mac app): fixes your writing in any Mac app. Select text, press a shortcut, and the corrected version appears next to the pointer.
- [Battery Alert](https://github.com/haridot04/battery-alert) (Mac app): when the battery drops to a level you choose, a pixel bat flies into the corner of the screen and stays until you plug in.
- [AI avatar](https://youtu.be/XVUPj55aumM) (video): an AI avatar made for a tech founder's YouTube video about Kerala.
- [Design, video and photography](${abs(url('/experiments/creatives/design-video-ai/'))}): posters, short videos made with AI video models, and photographs.
- [Social media experiments](${abs(url('/experiments/social/'))}): AI character storytelling, and growing a personal account on X.

## Skills

- Product: product thinking and strategy, problem framing, roadmapping, prioritisation, user research, market research, data analytics
- Design: UX design, graphic design
- Working with people: leadership, communication, user empathy

## Education

- B.Tech in Computer Science, Government Engineering College, June 2018 to May 2022, 8.64 CGPA. Head of Photography at TEDxGECT and PR & Design Lead for the college general elections.
- AI First Product Management, Airtribe: 8 projects and 1 capstone project.

## The career switch

Hari started using a camera at 13, and in college earned money from event and model shoots, freelance design, websites and animation. Growth is where the tech work and that creative work came together. Other interests: adventure sports, photography, movies and fitness.

## Writings

From Sketch Pencil, a Substack on tech, design and global policy.

${writings.map((w) => `- [${w.title}](${w.href}) (${w.date}): ${w.summary}`).join('\n')}
`;
  return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
