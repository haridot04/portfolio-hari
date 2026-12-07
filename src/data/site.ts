/** A path on this site, with the folder it is served from in front
 *  (on GitHub Pages that is /portfolio-hari/). url('/experiments/tools') → /portfolio-hari/experiments/tools */
export const url = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

// Links used across the site. "#" means the real link is still to come.
export const links = {
  email: 'mailto:haricareers04@gmail.com',
  linkedin: 'https://www.linkedin.com/in/harikrishnanru/',
  substack: 'https://sketchpencil.substack.com/',
  x: 'https://x.com/wtfhari',
  resume: '#', // TODO: add the resume file or link
};

export type Experiment = {
  slug: 'tools' | 'creatives' | 'social';
  title: string;
  pageTitle: string;
  description: string;
  pageDescription: string;
  scene: 'keyboard' | 'eye' | 'phone';
  nextLabel: string; // how the card at the end of the previous page names it
  href: string;
};

export const experiments: Experiment[] = [
  {
    slug: 'tools',
    title: 'Tools I built',
    pageTitle: 'Tools I Built',
    description: 'Apps and tools I built and played with.',
    pageDescription: 'Small Mac apps I built to fix little annoyances in my day.',
    scene: 'keyboard',
    nextLabel: 'Tools I built',
    href: url('/experiments/tools'),
  },
  {
    slug: 'creatives',
    title: 'Creatives',
    pageTitle: 'Creatives',
    description: 'Design work, and things I made with AI.',
    pageDescription: 'Design work, and things I made with AI.',
    scene: 'eye',
    nextLabel: 'Creatives',
    href: url('/experiments/creatives'),
  },
  {
    slug: 'social',
    title: 'Social Media',
    pageTitle: 'Social media',
    description: 'What I tried on social, and learned.',
    pageDescription: 'What I tried on social, and what I learned.',
    scene: 'phone',
    nextLabel: 'Social media experiments',
    href: url('/experiments/social'),
  },
];

// Each experiment page ends with a card for the next one, in a loop.
export function nextExperiment(slug: Experiment['slug']) {
  const i = experiments.findIndex((e) => e.slug === slug);
  return experiments[(i + 1) % experiments.length];
}

export const writings = [
  {
    title: 'Can India Build Its Own Prediction Market?',
    summary: 'The billion-dollar industry thriving in America that India won’t touch, or can we?',
    date: 'Feb 2026',
    href: 'https://sketchpencil.substack.com/p/can-india-build-its-own-prediction',
  },
  {
    title: 'Why We Say Fridge but Not Levi’s: The Power of Brand Names',
    summary: 'Have you ever wondered why we call a refrigerator a “fridge”?',
    date: 'Feb 2025',
    href: 'https://sketchpencil.substack.com/p/why-we-say-fridge-but-not-levis-the',
  },
  {
    title: 'Josh Wardle: A Master of Community-Driven Products',
    summary: 'Many people know Josh Wardle as the creator of the viral web app Wordle.',
    date: 'Feb 2025',
    href: 'https://sketchpencil.substack.com/p/josh-wardle-a-master-of-community',
  },
];
