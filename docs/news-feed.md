# News feed

A public page (`#/news`) of recent research and finds on human evolution and the world before 1 CE, refreshed by a
command Rob runs. Plan agreed with Rob 24 Oct 2026.

## Decisions (Rob, 24 Oct 2026)

- **Fully automatic**: no approval step. Claude picks and summarises the stories; doubtful items are left out (the
  atlas rule: when unsure, leave it out), and the page says the summaries are machine-written.
- **Nightly Vercel schedule + manual CLI**: runs automatically once a night at 03:00 `Europe/London` via Vercel
  Schedules (`vercel.json` → `api/news-update.ts`, private `schedule/v1beta` trigger using `@vercel/schedules`), and
  can still be run locally (`npm run news:update`, or `npm run refresh` / `npm run update` to download and lock XRONOS,
  rebuild the data and update the news together).
- **Only stories about the time before 1 CE** (where the globe ends). A story that starts before 1 CE and runs past
  it is kept, its period clipped at 1 CE.

## How it works

1. `scripts/news/feeds.ts`: the allow-list of outlets (RSS/Atom; each checked 24 Oct 2026): ScienceDaily (3),
   Phys.org, Live Science (2), Nature (2), The Conversation (2), SAPIENS, Archaeology Magazine, John Hawks, New
   Scientist, Smithsonian. An allow-list keeps out pseudo-archaeology sites. Polite: one read per feed per run.
2. `scripts/news/parse.ts`: items (title, link, date, plain-text teaser, DOI from the text or a Nature article URL).
3. New items (last 30 days, not already in the feed or in `raw/news/seen.json` in the bucket / local
   `data/build/news/seen.json`) go to Claude in batches of 12 (`scripts/news/classify.ts`, structured output; the rules
   and the list of every atlas entity form a cached system prompt). For each: keep or leave out (with a reason), topic
   (hominins, dna, cultures, civilizations, methods), a summary in its own words (≤ 45 words, British spelling, no hype),
   the period it is about (astronomical years plus words), place in words, up to four atlas entity ids, and whether it
   reports the same finding as an earlier item.
4. `scripts/news/merge.ts` checks the answer (period starts ≤ 0, summary length, entity ids exist) and joins reports
   of one finding (same DOI, or the model's `same_as`): the first report is the story, later ones its "Also in" links.
5. The feed (`news/feed.json`, newest first, at most 1,000 stories; types in `src/news/types.ts`) is uploaded to the
   media bucket with a 5-minute cache, the one key there that is overwritten on purpose. The page reads it at
   runtime, so news goes live without a deploy or a merge. `data/build/news/report.md` lists what the run kept and
   left out, and why.

Settings in `.env.local` (and Vercel project env vars for the nightly schedule): `ANTHROPIC_API_KEY` (or an
`ant auth login` profile locally); optional `NEWS_MODEL` (default `claude-opus-5-5` at low effort; `claude-haiku-5-5`
is far cheaper if the quality holds). Uploading uses `@aws-sdk/client-s3`: locally Rob's `aws sso login`, on Vercel
`AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` (and optional `NEWS_S3_REGION`, default `eu-west-2`) scoped to
`news/feed.json` and `raw/news/seen.json` in `robs-ancestors-atlas`. `--no-upload` writes only
`data/build/news/feed.json` and `public/news/feed.json` (gitignored; the dev server reads it before the bucket);
`--dry-run` lists the new items without calling Claude; `--days <n>` widens or narrows the window.

## The page (`src/news/`)

- Pinned search (headline, summary, period, place, outlet, entity names) and topic chips; the title and counts scroll
  away, like the other browse pages.
- A deep-time strip on the time slider's scale: one mark per story of the last 30 days at the time it is about; a
  tap scrolls to the story.
- Stories under This week / Last week / month headings: a topic tile (`src/news/TopicIcon.tsx`: the species, culture
  and civilization silhouettes, the DNA helix, an hourglass for methods) with the topic, outlet and date, the
  headline linking to the article, the summary, then a footer with a small ruler on the slider's scale (8 Ma to
  1 CE, the story's period lit), the period and place, chips to the linked atlas entries, "The paper" (DOI) and
  "Also in" other outlets. The topic's colour tints the tile, the card's top edge and corner. No pictures since
  31 Oct 2026 (Claude's call, Rob to judge): the atlas's picture of the first linked entity was seldom the find
  itself, and event title cards were cropped through their painted titles.
- In the rail (News, last); on phones in the drawer only.

## Next: into the atlas

- News pins on the globe while the slider is near a story's period (needs coordinates: from the linked site or a
  Wikidata lookup of the place, never the model's guess).
- "In the news" on entity cards and pages (stories whose `entities` name them).
- "Show on the globe / timeline" from a story: jump the slider to its period.
- Possibly a "new" badge on the rail, and a weekly schedule once the output has been trusted for a while.
