import { getCollection, type CollectionEntry } from 'astro:content';

export const SITE = {
  title: 'Hunting Notes',
  author: 'Wojciech Chęciński',
  short: 'W. Chęciński',
  description:
    'Threat intelligence, threat hunting and detection engineering: write-ups, articles and notes by Wojciech Chęciński.',
  github: 'https://github.com/wchecinski',
  linkedin: 'https://www.linkedin.com/in/wojciech-checinski',
  email: 'wojciech.checinski98@gmail.com',
  // Cloudflare Web Analytics beacon token (public by design, it ships in every page). Empty = no analytics.
  cfAnalyticsToken: '3f201e781d8d40a8835fc61314e91a09',
};

export const TYPE_LABEL: Record<CollectionEntry<'posts'>['data']['type'], string> = {
  'write-up': 'Write-up',
  article: 'Article',
  thoughts: 'Thoughts',
  'report-review': 'Report review',
};

/** Published posts, newest first. Drafts show up only in `npm run dev`. */
export async function getPosts() {
  const all = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function readingTime(body = '') {
  const words = body.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function fmtDate(d: Date) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** HTML-entity encode a string so plain scrapers don't pick up the address. */
export function obfuscate(s: string) {
  return [...s].map((c) => `&#${c.codePointAt(0)};`).join('');
}
