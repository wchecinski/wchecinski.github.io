# Hunting Notes

Personal blog of Wojciech Chęciński: threat intelligence, threat hunting and detection engineering.
Built with [Astro](https://astro.build), hosted on GitHub Pages at https://wchecinski.github.io/.

## Write a post

1. Copy a template from `src/content/posts/`:
   - `_template-htb-writeup.md` for HTB / TryHackMe / lab write-ups
   - `_template-report-review.md` for report reviews, articles and thoughts (change `type`)
2. Rename the copy without the leading `_`. The file name becomes the URL:
   `htb-cicada.md` → `/posts/htb-cicada/`.
3. Fill in the frontmatter. Post types: `write-up`, `article`, `thoughts`, `report-review`.
4. Keep `draft: true` while writing. Drafts are visible in `npm run dev` only, never on the live site.
5. Put images next to the post or in `public/images/` and link them as `/images/name.png`.
6. Set `draft: false`, commit and push to `main`. GitHub Actions builds and deploys in about 2 minutes.

Extras you can use in Markdown:

```html
<div class="callout"><strong>Note</strong>
Text of the callout.
</div>

<details class="spoiler"><summary>Show the answer</summary>

Hidden content.

</details>
```

Set `toc: true` in the frontmatter to show "On this page" for long posts.

## Run locally

```powershell
npm install
npm run dev      # http://localhost:4321, drafts included
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## Edit the About page

Certifications, training, tools and focus areas live in `src/data/about.ts`.
Links and e-mail live in `src/data/site.ts`.

## Rules for write-ups

- Hack The Box: publish write-ups only for retired machines and challenges.
- TryHackMe: public rooms only, no flags in the text.
