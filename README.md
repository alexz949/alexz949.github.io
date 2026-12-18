# alexz949.github.io

Personal academic website of Lixun (Alex) Zhang, built with [Next.js](https://nextjs.org) and exported as a static site.

The site's code is in `next-site/`. Its content is in the repository root:

- Add papers: `_bibliography/papers.bib`
  - `status = {preprint}` puts a paper under Preprints
  - `selected = {true}` shows it on the homepage
  - `openreview = {id}` links to OpenReview instead of arXiv
- Add news: add a file to `_news/` named `YYYY-MM-DD-title.md`
- Write a post: add a file to `_posts/` named `YYYY-MM-DD-title.md`
- Update the CV: replace `assets/pdf/Lixun_Zhang_CV.pdf` (public copy, no phone number)
- Edit the homepage text and contact links: `next-site/app/page.tsx`

Preview locally at http://localhost:3000 (needs Node.js 20.9 or later):

```bash
cd next-site
npm install
npm run dev
```

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site into the `gh-pages` branch.
