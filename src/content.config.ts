import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const POST_TYPES = ['write-up', 'article', 'thoughts', 'report-review'] as const;

const posts = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    type: z.enum(POST_TYPES),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    toc: z.boolean().default(false),
    // write-ups
    platform: z.enum(['HTB', 'THM', 'Lab', 'Other']).optional(),
    target: z.string().optional(),
    difficulty: z.enum(['Easy', 'Medium', 'Hard', 'Insane']).optional(),
    os: z.string().optional(),
    attack: z.array(z.string()).default([]),
    // report reviews
    source: z
      .object({ title: z.string(), publisher: z.string(), url: z.string().url().optional() })
      .optional(),
  }),
});

export const collections = { posts };
