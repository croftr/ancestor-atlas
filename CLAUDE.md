# Ancestor Atlas: notes for agents

Read README.md first (pipeline, data files, XRONOS, provenance rules). This file adds the working agreements and
current state that the README does not cover. Data state as of 12 Oct 2026.

## Working agreements

- Always work on `main` (Rob's call, 31 Oct 2026), unless Rob asks for a branch for a piece of work; then name it for
  the work (`family-tree`, `link-previews`), from an up-to-date `main`, and merge into `main` and push only when he
  asks. When another agent is working in the same checkout, use a git worktree so the two don't get in each other's way.
- Check `git status` first and stage only your own files: Rob often has uncommitted work (README, `src/` UI,
  `src/index.css`, images). Never overwrite or sweep up his changes.
- `public/data` is built, so never hand-merge it: on a conflict there (or in `build-meta.json`), merge the sources,
  then run `npm run data:build` and commit the result.
- Never fetch from xronos.ch automatically (no agent runs, no schedules). Rob downloads `data/raw/xronos/data.csv`, by
  hand or with a command he runs himself (`npm run data:fetch:xronos`; since 24 Oct 2026 it no longer enforces a
  wait: Rob keeps to about once a day himself, his call). The
  XRONOS team (Joe Roe, Oct 2026) confirmed use is welcome: download the export once or at most about daily and cache
  it; no crawling or repeated requests (their robots.txt disallows the CSVs for that reason).
- When unsure, leave it out (Rob's call, 23 Oct 2026): he would rather the atlas missed something than showed something
  wrong. Never map a hedged label or taxon (validator-enforced), never apply a suggestion automatically, and hold
  back doubtful new data for a person to confirm. Rules in `docs/raw-data.md` ("When unsure, leave it out").
- Cite XRONOS in its requested format (in `data/curated/sources.yaml` and the README), together with the original
  publications listed on each point.
- Species images are AI-generated illustrations; every `image_url` needs an `image_credit` (the validator enforces it).

## Raw data (`docs/raw-data.md`)

- `data/sources.lock.json` records every raw file (hash, size, key); snapshots live in the media bucket under the
  private `raw/` prefix. `npm run data:raw` (status), `data:push -- <source>…`, `data:pull`. `data:build` refuses to
  run when a locked raw file it reads is missing or different (`--ignore-lock` for side builds), and the locked
  xronos/cliopatria/wikidata hashes are part of the build fingerprint. Any machine with Rob's AWS login builds the
  full dataset after `npm run data:pull`.
- The semi-automated update (`npm run data:update`, held-back points, the public change log page `#/updates`) was
  removed 31 Oct 2026 (Rob's call: it never worked reliably). Upstream version pins stay in `scripts/fetch/pins.ts`.

## News feed (`docs/news-feed.md`, started 24 Oct 2026)

- Public page `#/news` (`src/news/`, News in the rail; drawer only on phones): recent research on human evolution and
  the world before 1 CE. Fully automatic: runs nightly at 03:00 `Europe/London` via Vercel Schedules (`vercel.json` →
  `api/news-update.ts`, private `schedule/v1beta` trigger), and locally via `npm run news:update`. Rob's calls: no
  approval step, only stories about before 1 CE, a page of its own.
- Shared pipeline (`scripts/news/run.ts`, `scripts/news/s3.ts`) reads the allow-listed RSS/Atom feeds
  (`scripts/news/feeds.ts`), has Claude (`claude-opus-5-5` at low effort, or `NEWS_MODEL`) keep or leave out each new
  item and summarise, date, place and link it to atlas entities, joins reports of one finding, and writes
  `news/feed.json` (5-minute cache; read at runtime, so no deploy needed) and private `raw/news/seen.json` to the media
  bucket via `@aws-sdk/client-s3`. Needs `ANTHROPIC_API_KEY` plus AWS credentials (`aws sso login` locally;
  `AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY` on Vercel); `--no-upload` writes `public/news/feed.json` (gitignored)
  for the dev server; `--dry-run` lists new items only.
- `npm run refresh` (or `npm run update`, `scripts/refresh.ts`; run by Rob only, never an agent, since it fetches XRONOS)
  runs in sequence: `data:fetch:xronos`, `data:push -- xronos` (locks the export), `data:build`, `news:update`
  (`--no-xronos`, `--no-upload`, `--dry-run`, `--days <n>`). Rob commits the result.
- Next (Rob): link news into the atlas (globe pins, "In the news" on cards).

## Pipeline

- `data/raw` (gitignored) -> `data/curated` (hand-edited) -> `public/data` (built, committed).
- `npm run data:build` builds, validates and writes `data/build/qa-report.md`, `recall-queue.csv`,
  `xronos-set-aside.csv` and `xronos-dropped-coords.csv` (all gitignored).
- `npm run build` refuses to build when `public/data` is stale (fingerprint in `public/data/build-meta.json`; covers
  `data/curated`, `data/reference`, `scripts/build-data.ts`, `scripts/ingest`, and the date/colour/calibration/country libs).
  After changing any of those, run `npm run data:build` and commit `public/data` in the same commit.
- Years are astronomical (1 CE = 1, 1 BCE = 0); ka and cal BP count back from 1950.
- Stylesheets are imported only from `src/styles.ts`, in cascade order (`ui/stacked.css` last); a new one goes
  there, never in a component (`styles.test.ts`). The pages load lazily (`App.tsx`), and the bundler would order
  per-component CSS by chunk, not by import. The globe gets a slim in-memory copy of the features
  (`mapGeoJSON` in `src/map/data.ts`: geometry and the props its layers read); a click looks the full record up
  by id (`featureById`), so a new layer that reads another property must add it to `MAP_PROPS`.
- GitHub Actions (`.github/workflows/checks.yml`) run on every push and pull request: data fresh and valid, types,
  tests. Tests needing `data/raw` skip themselves there.

## Curated sites (`data/curated/species-sites.csv`, `culture-sites.csv`)

- 230 rows: 206 sourced, 20 partial, 4 recall (Lokalalei, Kokiselei, Majuangou, Dent). Since 23 Oct 2026 only
  sourced rows are drawn (Rob's call: when unsure, leave it out); the 25 others are left out by `loadSites` in
  `scripts/build-data.ts` and come back by themselves once both evidence columns are filled (ids keep counting every
  row, so nothing is renumbered). XRONOS and ROAD points they used to hide now show (Isturitz, Pincevent,
  Laugerie-Haute, Feldhofer Grotte). Tour stops moved off hidden sites: Clovis to Anzick (`clovis@4`; first-americans
  now at 11,050 BCE, snapping to the megafauna stop's step), when-the-ice-melted's Magdalenian to Les Trois-Frères
  (`magdalenian@4`).
- Added 29 Oct 2026 (coverage outside Europe, from Rob's list of missing places): ten H. sapiens sites in the Americas
  and Australia, Meadowcroft, Bluefish Caves, Pedra Furada, Caverna da Pedra Pintada, Guitarrero Cave, Koster,
  Kennewick Man, Kow Swamp, Puritjarra, Kutikina; dates from pinned Wikipedia revisions (Kutikina's from four XRONOS
  dates, calibrated). Meadowcroft and Bluefish are early claims the articles call disputed (confidence low); Pedra
  Furada shows only the undisputed 12-7 ka phase. Bluefish's coordinates come from the article (Wikidata's and
  XRONOS's are far off); Pedra Pintada's are place-level (Monte Alegre State Park). Blackwater Draw (Clovis) became
  sourced (the article's 11,290 14C BP average, calibrated). ROAD's "Acheulean (S Asia)" labels now map to Acheulean
  (six Indian sites); Bhimbetka's ROAD layer (200-120 ka) falls after the Acheulean span and is dropped.
  Still missing from Rob's list (nothing usable in our data, or needs a culture or event first): Folsom culture,
  Mehrgarh, Ganges Mesolithic cemeteries, East Asian Neolithic cultures (Peiligang, Pengtoushan, Kuahuqiao, Hemudu;
  XRONOS has unlabelled dates), Jebel Sahaba and Nabta Playa (as events), Uan Afuda/Muhuggiag, Ishango,
  Gwisho, Turkana harpoon sites, Coobool Creek, the Peruvian Paloma.
- Added 17 Oct 2026 for the migration routes: cultures Early Bantu-speaking farmers (Shum Laka, Katuruka), Dapenkeng
  (Fengbitou) and Lapita (Talepakemalai/Mussau, Teouma, Site 13, Moturiki, Nukuleka, Mulifanua), Wikidata coordinates
  (several place-level) and dates from pinned Wikipedia revisions; descriptions written from those articles (Rob to
  review); no pictures or narration yet.
- Added 12 Oct 2026: A. bahrelghazali (Koro Toro) and A. deyiremeda (Woranso-Mille), both place-level points without
  pictures yet; Denisovan sites Harbin (Homo longi holotype, kept as Denisovan per the 2025 protein/mtDNA work, so the
  Denisovan span now starts 309 ka), Penghu 1 and Tam Ngu Hao 2. H. ergaster stays in H. erectus (Rob's call).
- Each row carries `wikidata`, `coord_source`, `date_source`, `checked`, `notes`. A row leaves `source_id: recall`
  only when both coordinate and date evidence are set (validator-enforced). Place-level coordinates are acceptable
  if the note says so.
- 44 hominin fossils come from Wikipedia's "List of human evolution fossils" at a pinned revision.
- Open: the 21 partial rows need full papers or excavation reports. Koeln-Lindenthal (excavated before radiocarbon)
  has no dates to find and stays recall-sourced. Swartkrans and Kromdraai are marked `review keep-coords`.

## Events (`data/curated/events.yaml`)

- 38 major events (category `event`): 29 from Rob's initial list plus 9 domestication events added 17 Oct 2026
  (cattle and pigs, Mesoamerica, China, New Guinea, milk, the Andes, Africa, horse, chicken). All 38 events have
  bespoke 1000x1000 square WebP title cards with painted serif titles in `public/images/events/`, authentic Commons
  photos in `extra_images`, and narration/ambience. Each has a best `year` (optional `start_year`/`end_year`
  range), `date_text`, a paragraph `description`, `related` entity ids, and `places` (one globe point each).
- Coordinates from Wikidata P625 (item recorded); `note` marks place-level or region points. `date_source` pins the
  English Wikipedia revision the date was checked against. A place is `wikimedia`-sourced only with both, else `recall`.
- A place may carry its own dates (`start_year`, `end_year`, `date_text`, with its own `date_source`) when its evidence
  is from another time than the event's (added 29 Oct 2026 for Shanidar on First intentional burials: Neanderthal
  burials 75,000-35,000 years ago, later than Skhul and Qafzeh). The event keeps the span it states (the build no
  longer stretches event spans to their places); the card's stepper and the events page show the place's date.
- On the globe an event shows while the slider is within 3 slider steps of it (`eventTolerance` in `src/map/data.ts`).
- Events page (`#/events`, 22 Oct 2026): only the search (name, description, date) and the era chips stay pinned;
  the chips jump to an era and follow the scroll (`useSectionNav`); tiles with videos carry a badge; tile dates and
  the Timeline's marker labels drop a trailing note in brackets (`shortDate` in `src/timeline/layout.ts`; the card,
  tooltip and detail keep the full `date_text`). On the Timeline a marker's date goes after it, else before it,
  else is left out, and is never drawn while the marker is outside the window.
- The jump-to chips under the time slider (`ERA_PRESETS` in `src/config.ts`) each name an event id and jump to
  that event's snapped year; `src/eraPresets.test.ts` checks every chip lands on its event.
- Narration (the description read aloud): `narration: { src, credit, text_hash }` on an event, or on a species,
  culture or civilization in entities.yaml (straight after `description`). One text per entity: the card, the page and
  the narration always match, in every tour. `npm run audio:narrate -- <id>…` (or `--missing` for events, `--tour <id>`
  for a tour's stops, `--stale`; batches list the cost and need `--yes`) does it all: ElevenLabs text-to-speech
  of the description (cached by text in `data/build/audio/tts`), two-pass normalisation to -16 LUFS, mono 96 kbps MP3,
  upload to `narration/<events|species|cultures|civilizations>/<id>-v<n>.mp3` (new key each time; refuses to overwrite), then sets events.yaml and that
  event in public/data (and build-meta, if it was fresh): no data build needed, just commit. `--file <mp3>` uses a
  recording instead; `--no-upload` prepares only; `--voices` lists voices. Settings in `.env.local` (gitignored):
  `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, optional `ELEVENLABS_MODEL` (default eleven_multilingual_v2). Uploading
  needs Rob's AWS login; without it, `npm run audio:upload` later uploads every referenced clip missing from the bucket
  (checked over the public URL; `--dry-run` lists them). `text_hash` is the description's fingerprint
  at recording time; the validator warns when the description changes (`--stale` re-records those). Played by the
  Listen button (card and event page, `src/audio/`; hidden while a tour plays) and by tours, where the clip's length sets the hold.
- Pictures: square 1000×1000 WebP in `public/images/events/` (title painted in, so always shown whole, never cropped);
  `image_url` + `image_credit` in events.yaml. Events without one show a placeholder tile.
- Video and audio: `media` list on an event (`kind` video|audio, `src`, `title`, `credit`; validator-enforced). Files live
  in the S3 bucket `robs-ancestors-atlas` (eu-west-2), never in the repo; `src` is the bucket key (`events/x.mp4`), resolved
  by `mediaUrl` in `src/config.ts` (override the base with `VITE_MEDIA_BASE`; production sets it to the CloudFront
  distribution `E16IAX4YGRRCPZ`, `https://d2xifofuiw60z6.cloudfront.net`, set up 29 Oct 2026: S3 origin with origin access
  control, CachingOptimized, Managed-SimpleCORS for the Web Audio music; the bucket policy lets it read everything but
  `raw/`, and the bucket stays public too, since `audio:upload` checks the public S3 URL). A video `src` may instead be a YouTube link
  (played embedded from youtube-nocookie.com; `src/youtube.ts`); credit the channel. Nothing loads until the viewer picks a
  clip on the event detail view (`src/events/EventMedia.tsx`). Encode MP4s with `-movflags +faststart`; never overwrite a
  key (uploads are cached for a year), upload a new name instead.

## Cities (`data/curated/cities.yaml`, started 1 Nov 2026)

- A fifth category, `city` (Rob's call, 1 Nov 2026): towns and cities as items of their own, with cards, a main picture
  (Rob makes them), Commons photos and a page, `#/cities` (`src/browse/CitiesPage.tsx`; in the rail and phone tabs).
  Disputed cities count too: any lasting town. Started with Uruk and Mohenjo-daro; batch 2 (1 Nov 2026): Ur, Babylon,
  Memphis, Harappa, Knossos, Yinxu, Jericho (Tell es-Sultan) and Çatalhöyük (the last two `part_of` the Pre-Pottery
  Neolithic culture). Main pictures and narration done for all ten. Article conflicts noted in the
  yaml: Jericho's end follows the text, not the infobox; Çatalhöyük's start the infobox, not the lead. Next candidates:
  Nineveh, Hattusa, Ugarit, Byblos, Susa, Persepolis, Thebes, Meroë, Carthage, Mycenae, Athens, Rome, Pataliputra,
  Xianyang, Monte Albán, an Olmec centre (Teotihuacan is a civilization already; Caral has no culture to join).
- One entity and one point each, built like events (`scripts/build-data.ts`). The span is the city's life as a
  settlement, cut at 1 CE (`end_year: 1`; `date_text` gives the real end, "c. 5000 BCE – c. 700 CE", and the cards
  and page show date_text). Dates from a pinned Wikipedia revision (`date_source`), coordinates from Wikidata.
- `part_of`: the civilization or culture the city belonged to (card eyebrow "City · Sumerian City-States"). The Cities
  page groups cities by `region`, worked out from the point (`regionAt` in scripts/lib/regions.ts) unless set in the yaml. `related`: others it grew out of or was ruled by. Built into `related_ids`
  (part_of first). Civilization and culture cards and pages list their cities (`citiesOf` in `src/browse/browse.ts`,
  which counts a group's members). Events may name a city in `related` (writing and the wheel name Uruk; Indus cities
  names Mohenjo-daro); a city may not name an event or another city (validator).
- Globe: a sky-blue disc (`#74c0fc`, ink `#0b3a5e`) with a walled-city icon (drawn by hand in `CategoryIcon.tsx`, not
  traced from design/icons), above species sites and under events (`city-dots`, `city-icons` in `src/map/layers.ts`).
  Timeline: a Cities lane after Civilizations. Legend layer toggle, What Was Here? and search come from
  `CATEGORIES`. The intro dialog still shows four highlights (no Cities line yet).
- Pictures: main picture 1200x900 WebP in `public/images/cities/<id>.webp` plus `<id>-600.webp`, `image_credit` and
  `image_caption`; until then the card and page show the first extra photo. Extras: four Commons photos each in
  `public/images/extra/<id>-<n>.webp` (same rules as the other extras). Narration (`npm run audio:narrate -- <id>`,
  key `narration/cities/`), videos (`npm run video:species -- <id>`, `video/cities/`) and ambience
  (`ambience/cities/`) all know about cities. Descriptions written by Claude from the pinned articles (Rob to review).

## Cards (redone 28 Oct 2026)

- The info card (`src/ui/InfoPanel.tsx`, globe and timeline) and the browse pages' detail views
  (`src/browse/EntityDetail.tsx`, `EventDetail` in `src/events/EventsPage.tsx`) share `src/ui/CardParts.tsx` and
  `src/ui/card.css` (colour tokens and their contrast ratios at the top), so they read as one design.
- Head (`CardHead`): a 40 px category badge, then eyebrow, name (Georgia) and date (+ duration pill) on one left
  edge. The eyebrow names the category (or the browse page's kicker) and, for a group member, links the group
  ("Civilization · Ancient Egypt"; it replaced the breadcrumb). The info card's minimise and close buttons sit at
  the end of the eyebrow's row, so the name has the full width.
- Info card order: head; round actions (Timeline or Globe, `<Category> page` with a video count, History here,
  Share); site stepper (name, then "Site 3 of 22" and its dates); picture; Listen; description and "Read more on
  Wikipedia"; ancient DNA line; "This site / place / period" box (dating, confidence, location note, cultures in
  the layer, also in ROAD; a period whose dates the stepper already shows gets none); Also here; Includes (a
  group's members as rows); Related; Alive at the same time; Guided tours; Sources.
- Sources and references are folded into one line at the foot (`SourcesDisclosure`, a `<details>`): the clicked
  point's evidence (location, date, lab numbers, publications) and the entity's sources with licences. Opening it
  is remembered (localStorage `history-globe.card-sources-open`). Rob's question whether sources were better behind
  a drop-down; Claude's call to fold them and keep "Read more" in view.
- Detail views: the same head, then Show on globe (primary) / See on timeline / Compare species, then the text;
  an event's places stay listed, their coordinate and date references go into Sources. On phones the picture's
  full-screen button moves to its bottom right (the close button has the top right).
- The DNA-site and What Was Here? cards keep their own heads but share the round close button (`.info-panel > .close`).
- Everything at this time (added 1 Nov 2026): a slim "‹ 4 of 52 at this time ›" bar at the top of the full card
  on the globe and of a sky object's panel (`src/now/NowStepper.tsx`) steps through all that is on the globe at
  the slider's year, one entry per entity (its sites showing now as the card's sites), in the legend's order and
  oldest first, then the sky objects (`nowItems` in `src/now/now.ts`; switched-off layers left out). The slider
  stays put. Store `stepNow`; keys `,` and `.` (work with no card open too). Hidden in tours. Not on the phone's
  compact card yet. The sky panel's open state lives in `src/sky/skyOpen.ts` so the store can open one.
- A click on nothing (empty globe or sky) does nothing: no card or panel closes, in a tour or not (Rob's call,
  1 Nov 2026). The globe's cursor follows the same hit test as the click (`hitAt` in `MapView.tsx`): a pointer only
  where a click opens something, MapLibre's grab hand on the rest of the globe, a plain arrow on the empty sky.

## App-wide UI polish (28 Oct 2026, after the cards)

- Time bar vs the left column: on a short window the legend/climate/DNA column reached down beside the bar, which
  slid under it (year and all). `src/ui/sliderClearance.ts` (called by `Legend.tsx`) sets `--left-clear` on the app
  when a panel comes within 16 px of the bar's top; the bar narrows from both ends by that much (`ui/sidenav.css`),
  never below 420 px. Tall windows, small screens and a collapsed column leave it at 0.
- Settings and Sources flyouts sit against the rail's foot (`.nav-li` is no longer positioned) and are never taller
  than the window: a tall one ran off the top, heading and all.
- Phones: the ancient DNA key in the compact legend is one line of colours; "What do the colours mean?" folds out the
  note, the full key and the explainer (`DnaLegend.tsx`; desktop panel unchanged). Browse pages' counts are one
  joined strip (`.br-totals`, browse.css). News stories put the headline full width under a small picture with the
  topic, outlet and date beside it. In a tour the time bar's year is shortened ("c. 1.8M years ago", `.year-short`
  in `TimeSlider.tsx`) so it fits beside the tour's buttons.
- Species rows, culture cards and the culture stage banners give ranges with the unit said once (`shortRange`,
  "c. 7.2–6.8 million years ago"; full range as the tooltip).
- Intro dialog: the four highlights carry the category badges and counts read from the data (they had emoji and
  fixed numbers that had gone stale: "24 species", "Over 2,300 ... sites"); the footer with Start Exploring stays in
  view; the video shrinks on short windows; round close button.
- A page header with no counts (Data updates, before the first one) keeps the joined-panel look.
- Chips and text links have a visible keyboard focus ring.

## Guided tours (`src/tours/`)

**To make a tour, follow `docs/tours.md`** (stops, descriptions, narration, music, upload, release).

- A tour is a hand-picked list of stops in `src/tours/tours.ts` (entity id, optional `year` and `hold` seconds; optional
  `layers` per tour). Kept in the app, not the data pipeline. `tours.test.ts` checks each stop is on the globe then.
- `TourPlayer.tsx` runs it: play the slider forward to the stop (card closed), turn the globe (`showEntity`, `flyTo`
  turn mode), open the card, hold (default from description length, 8–22 s), next. Only the tour bar's pause
  button (or Space) pauses; touching the globe, card or slider does not (Rob's call). Play ends the tour. Keys: arrows step stops, Space pauses, Escape ends.
- `TourBar.tsx`: the Tours button and menu, and the bar that replaces the transport buttons. Link: `#/tour/<id>`.
  Desktop, in a tour only (4 Nov 2026): the tour's name (large serif) and stop on the left, the year on the right above
  the buttons. The name and stop are a button (on phones, the "1/20 · name" line) that goes back to the card the tour
  is on: it closes whatever the viewer opened, reopens the stop's card or book note, and puts the slider and globe
  back; the tour plays on. Between stops it only clears the way for the coming card; off on the title card and at the end.
- Music: `music: { src, credit }` on a tour; `npm run audio:music -- <track> <tour id> "<credit>"` encodes (stereo
  128 kbps, -16 LUFS), sets it in tours.ts and prints the upload command (key `music/tours/<id>-v<n>.mp3`).
  `src/audio/music.ts` loops it through Web Audio (needs the bucket's CORS, which allows `*`), fades, and dips it under
  narration (levels at the top of that file); a music on/off button on the tour bar (remembered). The music credit (CC BY) shows on the title card and in that button's tooltip, not on the bar.
- The screen stays on while a tour plays (Screen Wake Lock, `src/tours/useWakeLock.ts`; released on pause or end,
  taken again when the page comes back into view).
- Sound needs a tap: the Tours menu primes audio; a tour opened from a link waits behind a "Start tour" button (`gate`).
- A stop may set `site` (a feature id) to frame and open the card on one place. Tours can mix categories.
- Tours (Oct 2026): Events and inventions (every event, oldest first: its stops come from `src/tours/event-ids.json`, written by `npm run data:build`, so a new event joins it after the next build; Rob's call, 17 Oct 2026); Human evolution (13 species + 2
  events); Out of Africa (9); Ice Age artists and toolmakers (14); Rise and fall of civilizations (15 civilizations +
  4 events, Sumer to Rome); Out of the steppe (`steppe-migration`, 16 Oct 2026: the wheel + 7 steppe-descended
  cultures, Yamnaya to Andronovo; `dna: "y"` turns the ancient DNA layer on for the tour and puts the viewer's setting
  back after). Every stop narrated; 36 species/culture/civilization descriptions were rewritten as
  narration-length paragraphs for them (Rob to review). Music: Human evolution and Out of Africa have "Apeman Suite" by Paul Lawler (16 Oct 2026; no licence for it, kept by Rob's call 29 Oct 2026, see backlog item 5); the others share "Adrift Among Infinite Stars" (Scott Buckley, CC BY 4.0).
  Added 20 Oct 2026: The first Americans (`first-americans`, 12 stops, White Sands to Teotihuacan; music "Memories Of
  Stone") and When the ice melted (`when-the-ice-melted`, 10 stops, Xianrendong pottery to Ertebølle; music
  "Permafrost"; both Scott Buckley, CC BY 4.0). `paleo: true` on a tour turns the coastlines and ice sheets on for
  it (viewer's setting put back after). Nine descriptions rewritten for them (Zapotec, Maya, Teotihuacan,
  Epigravettian, Natufian, Azilian, Maglemosian, Capsian, Ertebølle; Rob to review). Every stop narrated; Maglemosian,
  Capsian, Ertebølle, both announcements and both closing lines are Rob's own ElevenLabs takes (`--file`, 22 Oct).
  Four Commons pictures each (22 Oct) for the six stops that had none: Zapotec, Epigravettian, Azilian, Maglemosian,
  Capsian, Ertebølle (`public/images/extra/<id>-1..4.webp`). Weak spots: the Capsian ostrich egg and burial are
  drawings, and the Ertebølle 1890s midden photo is filed on Commons as Meilgaard, so its caption names no site.
- The first cities (`first-cities`, 1 Nov 2026): the ten cities, Jericho to Babylon, every stop already narrated (the
  cities' own descriptions); title and closing line recorded; music "Memories Of Stone" (Scott Buckley, CC BY 4.0;
  5:30; key first-cities-v2, Rob's pick, replacing "Passage Of Time" in v1; the same track as The first Americans). The first tour with `"city"` in its `layers`: a tour that adds a city
  stop needs it too. Cities added to other tours the same day (with `"city"` in their layers): Jericho and Çatalhöyük in
  When the ice melted, Yinxu in Rise and fall of civilizations, Ur and Yinxu in Words, numbers and ideas.
- Tours page `#/tours` (`ToursPage.tsx`, in the rail and phone tabs): a card per tour (cover of four stop pictures,
  blurb, span, stops, running time, narrated/music), Watch, and the stop list to start from any stop
  (`startTour(id, { index })`). The time bar's Tours menu shows a thumbnail and running time, and links to the page.
  Running time and covers come from `src/tours/summary.ts`.
- Title card before stop 1 (`TitleCard.tsx`, `tour.intro` in the store): title, blurb, length, while the globe turns to
  the first stop and `announcement` (ElevenLabs reading `announcementText`: the title only; `npm run audio:narrate --
  --announce <id>|all`, key `narration/tours/<id>-v<n>.mp3`) plays after 1.5 s; the music comes in as it ends (`tour.musicIn`). Skip intro / Next / → skip it; starting from a
  later stop leaves it out. Announcements are read slowly, as a title: `eleven_v3` with "<title> [slowly]" (Rob's
  choice; Out of Africa's v3 is his own recording made that way).
- Epilogue after the last stop (added 16 Oct 2026; `tour.epilogue`, `index` = number of stops; Next on the last stop
  goes there too): the card closes, the globe pulls back, turns to the first stop and redraws the journey as a gold
  thread (`trail` layers in `MapView.tsx`; schedule and great-circle geometry in `src/tours/epilogue.ts`), then
  turns slowly; touching the globe hands the camera back. `EndCard.tsx` sits in the card's place (phones: over the
  top, the globe fitted below it): stop pictures light as the thread reaches them (tap one to go back to that stop),
  span, the tour's `closing` line (written by Claude, Rob approved), Watch again / More tours / Explore the globe.
  Once the thread is drawn the closing line appears and `closingNarration` reads it (stops' voice and model;
  `npm run audio:narrate -- --closing <id>|all`, key `narration/tours/<id>-closing-v<n>.mp3`; `--stale` covers it).
  Music plays on at least 17 s and 1 s past the closing line (never fading before the line is read), then fades
  out over 3 s, and 1 s after it has gone the outro plays (`OUTRO` in `tours.ts`, `music/tours/outro-v1.mp3`, every tour; timings in
  `epilogue.ts`). As the outro starts the tour's
  title comes up over the globe like the time captions (`TourFinale.tsx`, store `tourFinale`, which outlasts the
  tour); when the outro has finished the tour ends by itself (Rob's call, 17 Oct 2026): time bar, climate panels and
  end card go back to normal and the title fades.
- During a tour (added 16 Oct 2026): the path so far is drawn on the globe, faint dashed gold with a dark casing
  (`tour-path` layers in `MapView.tsx`, `pathSoFar` in `epilogue.ts`); each new leg draws in over 1.8 s as the globe
  turns to the stop; Back / Next put it straight in place. While the slider travels between stops an intertitle
  says how much time passes ("40,000 years later", "Meanwhile" for none; `TimeGap.tsx`, `tour.gap`), from the
  stop before's year; it stays 1.6 s past arrival, then fades.
- Ambient sound per stop (added 16 Oct 2026; events, and since 1 Nov 2026 all ten cities and every culture and civilization on a tour: 43 more, prompts written from each one's video and picture, Rob to review by ear; species have none, Rob's call): `AMBIENCE` in `src/tours/ambience.ts` (entity id ->
  ElevenLabs `prompt`, plus `sound` once made), played by `src/audio/ambience.ts`: a short burst (decoded buffer, random start
  point), 2 s after the card opens, about 5 s at full level, then faded out (Rob's call, 16 Oct 2026: playing all
  through the narration was too long; `DELAY`/`HOLD`/fades at the top of that file), ducked under narration, on
  the music's audio context; the tour bar's music button mutes both. The Listen button (card and event page) plays
  it too, the same way, pausing with it (a resume carries on, a replay starts it again) (not muted by the tour's music button). `npm run audio:ambience` (missing or stale
  prompts; `-- <id>` to redo one) generates 22 s loops (`eleven_text_to_sound_v2`, `loop: true`), normalises to
  -16 LUFS stereo 96 kbps (the first 0.75 s blended under the end, so the join never clicks), uploads to
  `ambience/<category>/<id>-v<n>.mp3` and sets `sound`. The API key needs the Sound Effects permission. Levels at
  the top of `src/audio/ambience.ts`. All events but hominin-divergence (removed, Rob's call) made 16 Oct 2026 (Rob to review by ear); Lomekwi needed a second
  prompt (the first came back a near-silent rumble).
- Phones (globe): a pick, and every tour stop, opens the compact card (`.info-compact` in `InfoPanel.tsx`,
  `ui/stacked.css`): badge, name (serif), short date range, the picture filling the right edge (events square,
  never faded or covered), and the site stepper; a tap opens the full card, whose minimise button returns to it.
  Above the globe normally, floating over its top during a tour. It replaced both the old minimised card and the
  tour strip (Rob's call, 13 Oct 2026). The full card is described under Cards.
- Card width (desktop, over 900 px): a drag handle on the info card's left edge (`src/ui/CardResizer.tsx`) sets
  `cardWidth` in the store (in memory only: kept for the visit, reset by a reload, Rob's call). CSS clamps it to
  300 px .. window minus rail minus 480 px (`--card-user-w` -> `--card-w` in `ui/sidenav.css`; `--card-tl-w` on the
  timeline); the search and timeline chart make room. Double-click resets; arrow keys when focused.
  On the globe the card never moves the globe, search or time slider (Rob's call, 17 Oct 2026, replacing the
  16 Oct `stageInset` scheme): they stay centred beside the rail, as the legend column on the left never moves them
  either, and the card covers the space on the right. The map's left padding is the rail's width (`leftInset` in
  `src/map/MapView.tsx`), its right padding 0; flights still frame their target clear of the card (420 px on the
  right). The slider and search narrow from both ends to keep clear of the card (`.has-card` in `ui/sidenav.css`).
  Moving the globe by hand (added 17 Oct 2026, desktop only, not in tours): right-drag or Shift+drag slides the globe
  aside (store `globeOffset`, in memory; MapLibre's dragRotate and boxZoom are off). It is map padding
  (`globePadding` in `MapView.tsx`: twice the offset on one side), so zoom, rotation and flights centre on the new
  spot. A Recentre button under the search glides it back; starting a tour resets it.
- Climate gauges (added 17 Oct 2026, desktop): while a tour plays, past the title card, `src/tours/ClimateHud.tsx`
  takes the search bar's place: a thermometer (°C vs pre-industrial, −8..+2) and a coast in cross-section with the
  sea of the time (−130..+20 m; the exposed shelf glows gold), the ice in words on a tab below. The climate panel then
  leaves those three out (`ClimateFacts gauged`), keeping the MIS and the chart; they come back when the tour ends.
  Shown only where a record reaches (Rob's call, 17 Oct 2026). Before the temperature record (783 ka) back to 5.32 Ma
  the thermometer is a simple one read from LR04 δ18O: no degrees, "Cold (glacial)" / "Warm" (the MIS; "Cooler stage" for a cold stage with no more ice than today, δ18O < 3.5‰) with the ice
  words under it, gold tick at today's ice; the sea gauge shows only where sea level is known (798 ka). The panel's
  warm/cold chip moves up to it too. The "40,000 years later" intertitle drops below it.
- While a tour plays (`.app.touring`, `src/tours/tours.css`) the search bar fades out and the welcome hint goes (the
  legend and climate panel stay, Rob's call 16 Oct 2026; phones still drop the legend); on phones the menu button goes too. The `/` and Ctrl+K search shortcuts are off. The nav rail stays.

### Tour polish: next up (as of 13 Oct 2026)

Five tours are live (events-and-inventions, human-evolution, out-of-africa, ice-age-artists, civilizations),
every stop narrated. Rob chose to polish next. Backlog, roughly in his order of interest:

1. Done 13 Oct 2026: search bar, legend and welcome hint hidden during tours (see above).
2. Done 13 Oct 2026: title card and announcement. Intro videos were tried (Out of Africa) and dropped: Rob did not
   like them; the code was reverted (commit 9badd1f). Don't bring them back unless he asks.
3. Done 13 Oct 2026: Tours page and a better Tours menu (see above).
4. Done 17 Oct 2026: Events and inventions runs every event, picked up automatically (Rob chose all over a trimmed list).
5. Music: Human evolution and Out of Africa play "Apeman Suite" by Paul Lawler (keys human-evolution-v2,
   out-of-africa-v2; 6:22); Rob believes it is not
   licensed but chose to keep it (29 Oct 2026). Out of Africa is the tour offered to first-time visitors
   (`FEATURED_TOUR` in `src/ui/WelcomeHint.tsx`, Rob's call 29 Oct 2026). The other three
   share "Adrift Among Infinite Stars" (separate keys, so each can be swapped); its 6:45 loop seam is audible on
   longer tours. Levels and the dip under narration are untested by ear on phones (iOS Web Audio, the Start tour tap).
6. Rob reviews the 36 rewritten descriptions (species, cultures, civilizations; commits fd9cc09, c537034, fe91b57,
   9303da5); an edit makes that narration stale (`npm run audio:narrate -- --stale`).
7. Housekeeping: `scripts/ingest/cliopatria.test.ts` times out at 5 s on most full runs (passes with a longer
   timeout). The committed data is a full build with XRONOS (16 Oct 2026, 5,006 features); a build without the
   XRONOS export drops most culture points (data:build now refuses while the locked one is missing: `npm run data:pull`).
   `npm run audio:upload -- --dry-run` shows any clips still to upload.

## Book tours (`docs/book-tours.md`, started 29 Oct 2026)

- A tour built around a book: `book`, `synopsis` (on the title card), and book stops mixed with ordinary ones
  (Rob's call, 29 Oct 2026: every stop separate, assembled like any tour). A book stop is a stop with a `note`: the
  globe turns to its entity/site at its year and the note (what the book says) takes the card's place, read aloud,
  with the cover then its pictures (`BookNote.tsx`); the entity's card is not opened. Several book stops can run
  together; an item can follow its book stop as a stop of its own. Both kinds number, list and step alike; a book
  stop is named for its place (`note.title`, else its site's label). The note belongs to the stop, so cards still
  read the same in every tour. A "Book tours" section on `#/tours`. The book's cover (`book.cover`,
  `public/images/books/`, supplied by Rob) is the tour's picture on the Tours page, menu and title card.
- Rob's calls: only books mostly about the world before 1 CE; pick books the atlas already covers well; notes come
  from the book (drafts from reviews are fine, Rob checks each against his copy and adds the chapter).
- First: *Kindred* (Wragg Sykes, 2020): 21 stops, 14 book stops and 7 cards (Neanderthal at Sima, Schöningen spears,
  Mousterian at Aviones, First intentional burials, archaic admixture, Châtelperronian, Neanderthal extinction). Merged to
  main 29 Oct 2026 without the Draft chip (Rob's call; `draft: true` brings it back). Title (usual voice), synopsis,
  all 14 notes and the closing line narrated (Rob's recordings; synopsis and notes in a different voice). Music "Hiraeth" (Scott Buckley, CC BY 4.0). Narrate with
  `npm run audio:narrate -- --book <tour id>` (docs/book-tours.md). Checking *After the Ice* turned up data gaps (Younger Dryas, Mesolithic Europe, South
  Asia, the Americas); Rob has notes.
- Second: *1177 B.C.* (Cline, revised edition 2021; tour `1177-bc`, 31 Oct 2026): 26 stops, 16 book stops and 10
  cards, from Avaris (1550 BCE) to the Phoenicians, landing on the new Cyprus and Canaan cultures and the Amarna
  letters and Late Bronze Age collapse events. Notes, synopsis and closing written by Claude (Rob to check against
  the book); notes and synopsis in the author voice (`ELEVENLABS_AUTHOR_VOICE_ID`), title, closing and cards in the
  usual one. Music "Hiraeth" under its own key. Details in docs/book-tours.md.
- Third: *Against the Grain* (James C. Scott, 2017; tour `against-the-grain`, 15 Nov 2026): 26 stops, 16 book stops
  and 10 cards, from hominin fire use and Natufian Abu Hureyra through the Neolithic *domus*, Ubaid marshes, Uruk,
  Ur and Hammurabi's Babylon to the early Chinese frontier. Notes, synopsis and closing written by Claude (Rob to
  check against the book); notes and synopsis in the author voice (`ELEVENLABS_AUTHOR_VOICE_ID`), title and closing
  in the usual one. Music "Hiraeth" under its own key. Details in docs/book-tours.md.
- Fourth: *The Horse, the Wheel, and Language* (David W. Anthony, 2007; tour `horse-wheel-language`, 19 Nov 2026):
  34 stops, 20 book stops and 14 cards, from the Neolithic Criș–steppe frontier and Old Europe's copper towns through
  Botai bit-wear, Bronocice's wagon pot, Yamnaya kurgans, Afanasievo, Corded Ware, Bell Beaker, Sintashta chariots,
  Andronovo, Hittites, Mitanni and Mycenaean Greece to Iron Age Scythia (`dna: "y"` on for the tour). Notes, synopsis
  and closing written by Claude (Rob to check against the book); notes and synopsis in the author voice
  (`ELEVENLABS_AUTHOR_VOICE_ID`), title and closing in the usual one. Music "Path Through The Mountains" (Scott
  Buckley, CC BY 4.0) under its own key. Details in docs/book-tours.md.
- Fifth: *Who We Are and How We Got Here* (David Reich, 2018; tour `who-we-are`, 28 Nov 2026): 38 stops, 23 book
  stops and 15 cards, from 430,000-year-old hominin DNA at Sima de los Huesos and early *H. sapiens* at Jebel Irhoud
  through Denisova Cave, Sahul, Vindija, Oase, Ust'-Ishim, Tianyuan, Mal'ta/Sunghir, Beringia, Villabruna, Natufians,
  Anzick, Iwo Eleru, Kennewick Man, Linear Pottery, Yangshao/Jōmon, Yamnaya, Shum Laka, Corded Ware, Harappa, Bell
  Beaker, Andronovo and Teouma Lapita (`dna: "y"` and `paleo: true` on for the tour). Notes, synopsis and closing
  written by Claude (Rob to check against the book); notes and synopsis in the author voice
  (`ELEVENLABS_AUTHOR_VOICE_ID`), title and closing in the usual one. Music "Aurora" (Scott Buckley, CC BY
  4.0) under its own key. Details in docs/book-tours.md.

## Ice Age geography, climate strip, routes, contemporaries (added 15 Oct 2026)

- Coastlines and ice sheets of the slider's year: `npm run data:fetch:paleo` (ETOPO 2022 at 0.1° over OPeNDAP; the
  35 MB 1° grid out of Gowan et al.'s 3.7 GB PANGAEA zip by HTTP range requests; Spratt & Lisiecki 2016; LR04) then
  `npm run data:paleo` (`scripts/paleo.ts`, ~11 min) writes `public/data/paleo/` (index.json + 49 GeoJSON snapshots,
  ~0.6 MB each, loaded one at a time); rerun `npm run data:climate` after it. Committed; outside `data:build` and its
  fingerprint. Snapshots: 0–80 ka every 2.5 kyr from Gowan (topography change + grounded ice); 80–798 ka from the
  Spratt & Lisiecki sea level in 10 m steps (no ice); older none. Only ocean-connected sea counts (flood fill from
  `SEEDS`: open ocean plus Mediterranean, Black Sea, Baltic, Red Sea; never the Caspian). Land then is drawn under
  the Natural Earth land (`paleo-land`, tucked 20 m under today's coast), sea then over it (`paleo-sea`), ice on top
  (`paleo-ice`; `ice` colour per theme in `BASEMAP_THEMES`). `src/map/paleo.ts` picks the snapshot; the slider shows
  "Sea level −120 m". Settings toggle (store `paleo`, remembered).
- Climate popover (`src/ui/ClimatePopover.tsx`, data in `src/time/climate.ts`): the "MIS 2 · Sea level −120 m" badge
  under the year opens it following the slider. (The climate strip under the slider was removed 17 Oct 2026 to make
  the play bar shorter, Rob's call: the panel and the tour gauges show the same.) It shows global
  temperature (Osman 2021 0–24 ka, Friedrich 2016 model 24–783 ka, both vs pre-industrial; they agree within 0.5 °C at
  the join), sea level (Gowan 0–80 ka, Spratt & Lisiecki beyond with 95% range; the two disagree at 80 ka, −10 vs
  −33 m), the MIS (1–104, then G1…TG6; even = cold; a few `STAGE_NOTES`), and a chart of the cycles around it.
  Data: `npm run data:climate` (`scripts/climate.ts`, seconds; reads public/data/paleo/index.json for Gowan's sea
  level). Climate panel: a Settings option (store `climatePanel`, remembered, on by default; not offered on small
  screens) keeps the same details (`ClimateFacts` in `ClimatePopover.tsx`) open under the legend, following the
  slider (`src/ui/ClimatePanel.tsx`). The legend and the panel stay on during tours (desktop).
  Left column (`src/ui/Legend.tsx`): legend, climate panel, Ancient DNA panel (with the DNA layer; moved under the climate panel 17 Oct 2026), each a Settings
  option, all on by default; the legend's is store `legendPanel` (off: the panels start at the corner, and on phones
  no legend at all). The corner toggle hides and shows the whole column (Rob's call, 16 Oct 2026). Snyder 2016 and Clark 2024 (longer temperature records) were not openly downloadable here.
- Migration routes (`src/routes/`): five Out of Africa routes joining existing H. sapiens sites (dated at the middle
  of each site's range); `via` points only shape the line. Lines grow with the slider, arrowhead while growing,
  hidden after `until` (end of the Ice Age for these). Tap a route for a popup (name, description, source). Settings
  toggle (store `routes`). `routes.test.ts` checks every site exists in the committed features and dates run forward.
  Added 17 Oct 2026: farming into Europe (Danube and Mediterranean, from Çatalhöyük over XRONOS Starčevo, Linear
  Pottery and Cardial points, ids `entity@x:slug`; until 4000 BCE), the Austronesian expansion (Fengbitou to Nukuleka,
  via the Marianas), and the Bantu eastern stream (Shum Laka to Katuruka); the last two stay up to the end of the
  timeline. Not drawn, because the globe ends at 1 CE (Rob's call: stop there): the Polynesian Triangle (Hawaiʻi,
  Rapa Nui, Aotearoa, 700–1300 CE; anchor sites with Wikipedia dates were found: Faʻahia, Hane, Ka Lae, Anakena,
  Wairau Bar) and the Bantu route on to South Africa (Lydenburg Heads, Broederstroom). The Bantu western stream has no
  dated site with a source (nothing in Angola or Gabon on Wikipedia).
- "Alive at the same time" chips on species cards and species pages (`src/ui/contemporaries.ts`).
- `data:paleo` deletes and rewrites `public/data/paleo/`: restart a running Vite dev server afterwards (it serves the
  folder's files as missing until then).
- Fixed 16 Oct 2026: the straight-edged wedge over western Europe (Norway to Spain, at some zooms) came from the
  basemap, not these layers. Natural Earth's Eurasia, Wrangel Island, a Fiji sliver and Antarctica were joined across
  ±180° by edges that run right round the world, which crossed Norway's coast (and Antarctica's own) and broke the
  fill's triangulation. `npx tsx scripts/basemap.ts` splits them at the antimeridian and closes Antarctica through the
  pole (rewrites `public/data/basemap/land.geojson` in place; rerunning changes nothing). Run it again if the
  basemap is ever replaced. The thin curved line across the southern half was probably Antarctica's; not rechecked.

## Interbreeding (added 17 Oct 2026)

- `src/geneflow/geneflow.ts`: seven hand-picked episodes (like the routes, in the app): an erectus-like lineage into
  Denisovans (~350 ka, Hexian -> Harbin), early modern humans into Neanderthals (~250 ka, Misliya -> Apidima 2; and
  120–100 ka, Qafzeh -> Tabun), Denny (~90 ka, a ring at Denisova Cave), Neanderthals into modern humans (65–47 ka,
  Shanidar -> Manot), Denisovans into the ancestors of Papuans and Australians (54–44 ka, Tam Ngu Hao 2 -> Tabon),
  Oase (~40 ka, Vindija -> Oase). Each has a date window, a description written from the pinned Wikipedia source, and
  a link `{ from, to }` (donor site to receiving site) or `{ at }`. The sites only stand for the two populations
  (the popup says so). Shown while the slider is within half a slider step of the window (`shownAt` in
  `geometry.ts`), so each catches at least one stop; `geneflow.test.ts` checks that and that every site exists.
- Drawn in `MapView.tsx` (`gene-flow-*` layers, pink dashed line with the routes' arrowhead at the receiving end;
  the ring is 22 px so a tap on it misses the site marker inside). Tap for a popup. Settings toggle (store
  `geneFlow`, on by default, remembered). Sources listed in the Sources panel.
- Possible next: draw the episodes on the family tree too (ideas.md).
- Wikipedia's *Neanderthal genetics* calls the Oase genome Oase 2; it was Oase 1 (Fu et al. 2015). The description
  avoids naming the jaw.

## Ancient DNA layer (added 16 Oct 2026)

- AADR v66.p1 (CC0, Harvard Dataverse): `npm run data:dna` (pinned file id + MD5 in `scripts/fetch/aadr.ts`; downloads
  only when missing) then `scripts/ingest/aadr.ts` -> `public/data/dna.json` (committed, ~1.4 MB, outside
  `data:build`; loaded only when the layer is on). Rules and citation in the README. Shared types in `src/dna/types.ts`.
- Client in `src/dna/`: Settings toggle (store `dna`, on by default since 16 Oct 2026 (Rob: every left panel on by default), remembered), colour mode in the legend's DNA row
  (`dnaColour`: y | mt | plain), `DnaCard.tsx` opened by `dnaSite` (shown only while no other card is open; a tap opens
  it only when a DNA site is nearer than any other marker). Colours: three families per mode
  (`haplogroups.ts`; validated colour-blind-safe all-pairs, which caps a map at three) plus grey "other" and hollow
  "not known". Map layers `dna-sites` / `dna-selected` sit above territories, under the other markers.
- Legend section (`DnaLegend.tsx`, redone 16 Oct 2026 for non-experts): helix badge (`DnaIcon.tsx`, also on the site
  card), sites-now count, an "i" button whose tooltip says what the dots are (hover, focus or tap), switch labelled Father's line / Mother's line / Sites only, a key with a
  few plain words per colour (`short` in `haplogroups.ts`), and a "What are father's and mother's lines?" explainer.
  No Hide button: the layer is switched only in Settings (Rob's call).
  On desktop it is a panel of its own in the legend's column, under the climate panel (`.dna-panel`; the column
  in index.css may be as tall as the window, nothing scrolling until the panels together need more, then it shrinks the legend first, then the climate panel, the DNA panel last, so it shows in full unless the
  window is too short); on small screens it stays at the foot of the compact legend.
- Culture links: `aadr` rows in `culture-labels.csv` (exact "_"-part of AADR's group label, suffixes like `-o` stripped;
  dropped if the date misses the culture's span by 500+ years). Yamnaya links 204 genomes at 97 sites. PROVISIONAL_PASS
  genomes left out since 23 Oct 2026 (Rob's call; 768 people), so about 8,750 people at 2,060 sites.
- Culture cards and pages show "N ancient genomes from M sites · Show on the globe" (`DnaCultureLink.tsx`, counts
  from the small `public/data/dna-cultures.json`, written by the ingest); while a culture card is open and the layer
  is on, its genome sites are ringed in the culture colour (`dna-culture` layer).
- Not yet checked on phones.

## Family tree (added 17 Oct 2026)

- Species page switch List / Family tree (remembered in localStorage `species-layout`; the era chips are list-only).
  The list (redone 22 Oct 2026): each row's 4:3 picture fills its left edge, the order number in its top left
  corner and Compare over its foot (on hover where there is hover); era headings carry a line each (`ERA_BLURBS`,
  written by Claude, Rob to review). Only the switch, the era chips (jump and follow the scroll, `useSectionNav.ts`,
  shared with the Cultures page) and the time scale stay pinned.
  `src/browse/FamilyTree.tsx` draws each species as a bar over its span, joined at branching points; time runs on
  the fourth root of years ago (the slider's scale left the Pliocene branches too cramped). A name opens the
  species, a bar shows it on the globe (`focusEntity`), a dot opens the branching point's notes (side panel on
  desktop, bottom sheet under 1000 px).
- The tree is in `src/browse/phylogeny.ts` (in the app, not the data pipeline). No single study places all 26
  species, so it is built point by point (Rob's choice): each clade has `support` (supported | debated |
  unresolved, drawn solid / dashed / dotted; unresolved = polytomy), a plain-words `note` and `refs` into `REFS`.
  Branching points carry no split dates (drawn a step left of their oldest member). The citations were written
  from recall: check them against the papers. `phylogeny.test.ts` checks every species is placed exactly once.
  A new species must be added to the tree (the test fails until it is).

## Star background (`src/map/SpaceBackground.tsx`, added to 17 Oct 2026)

- Shooting stars: one every 25–60 s (50–100 s in a tour; `METEOR_GAP`), under a second, across an upper corner heading
  away from the globe; one in five brighter with a fading trail. Own canvas, nothing runs between them.
- Climate tint: two glow layers (`.space-tint.cold` / `.warm` in index.css) faded in by the LR04 δ18O of the slider's
  year (`useSkyTint`): icy blue in glacials, rose-amber in warm spells, neutral today and before the record.
- Drift: the star canvases reach 40 px past each edge (`SKY_MARGIN`) and slide a little against the globe's
  turning, then settle back (`--sky-x` / `--sky-y`, set in `MapView.tsx`).
- Shooting stars and drift are off for reduced motion.
- In the sky (added 1 Nov 2026): `src/sky/sky.ts` lists 31 sky events of six kinds: supernovae (iron-60 waves,
  Geminga, Vela), new stars (Hipparchus, Han 5/4 BCE), comets (Halley's returns, Hale–Bopp, Swift–Tuttle, the 371 BCE
  great comet, Caesar's), solar eclipses (total or annular), auroras (Laschamp, Miyake storms) and the Jupiter–Venus
  conjunction of 2 BCE. Drawn with CSS by `src/sky/SkyObjects.tsx` at fixed places per kind (`SKY_PLACE`; the
  background is not a real sky; auroras span the top) while the slider is within one step, and named in the climate
  panel ("In the sky") and the Sources panel. A span (iron-60) flares now and then, never shines steadily.
  Clickable: `SkyHits` (over the map in `MapView.tsx`) opens the sky object's card in the info card's place
  (`src/sky/SkyCard.tsx`, store `skyId` / `openSky`; built from the card parts like the others: step-through bar,
  head with the sky's star badge (`SKY_STYLE`), Sky page action, the drawing as its picture, description, an
  "In the atlas" note, Sources); it closes when the slider leaves its time. Unlike things on the ground, the sky may
  carry doubtful dates (Rob's call, 1 Nov 2026) if `certainty` says so ("Disputed", "Legend"...), shown as a tag.
  `sky.test.ts`: never two things in one place at once; `skyYear` (where "Show in the sky" lands) shows it.
- Sky page `#/sky` (`src/sky/SkyPage.tsx`, Rob's call, 1 Nov 2026; in the rail and phone tabs): sections by kind
  (`SKY_KIND_PLURAL`, blurbs written by Claude), the browse pages' cards with the drawing as the picture, search and
  pinned kind chips, a detail view at `#/sky/<id>` (arrow keys step) whose "Show in the sky" (store `showSky`) moves
  the slider and opens the card on the globe.

## What Was Here? (`src/region/`)

- Right-click (or the pin) opens `PlaceCard.tsx` for a point: everything within 150, 300 or 500 km
  (`RADIUS_OPTIONS_KM` in `region.ts`), or (added 20 Oct 2026) the point's whole country or continent, the two
  buttons after the radii ("Brazil", "South America"). Store: `place.area` ("country" | "continent"), kept for the
  next point; `setPlaceArea` flies out to it.
- Areas come from country-coder (`area.ts`, loaded on demand, ~230 kB gzipped): UN M49 continents with North America
  (including Central America and the Caribbean) and South America apart; a country is cut to the point's continent
  (European or Asian Russia, the US without Hawaii). Its shapes include coastal waters, so coastal and drowned sites
  count; territories count when any sampled vertex of their outline is inside.
- Outlines drawn on the globe: `npm run data:areas` (`scripts/areas.ts`, under a minute) writes
  `public/data/areas/<key>.json`, country-coder's shapes cut to the basemap's land; committed, outside `data:build`.
  Outer rings must wind as the land's do, and the place source has `tolerance: 0`: otherwise MapLibre left parts of
  a continent unfilled. Nine micro-territories (Monaco, Macao…) have empty outlines; the card still works.

## Civilization regions

- Every civilization carries `region`, computed in `scripts/build-data.ts` with `scripts/lib/regions.ts`: grid points
  inside each Cliopatria territory map are placed by country-coder in a UN M49 subregion (renamed and merged for the
  ancient world; Iran and Afghanistan go with Central Asia), weighted by area and years covered. Groups combine
  their members. The build lists civilizations with under half their territory in one region (now Greek Colonies,
  Macedonian Empire, Roman Empire).
- A `region` in `entities.yaml` overrides the computed one and must be one of the names in `REGIONS`.
- Used by the Civilizations page (`#/civilizations`, `src/browse/`) for region chips and sections.
- Civilizations page (redone 22 Oct 2026): `civLayout.ts` puts each region's civilizations in the order they began,
  as groups (the group entities, with an About page), families (civilizations sharing a picture group's picture,
  two or more; titled from the picture group's label) and single rows; `civLayout.test.ts` checks each appears once.
  List / Timeline switch (localStorage `civilizations-layout`); the timeline (`CivTimeline.tsx`) packs bars per
  region lane, groups and families open in place. Search (`civSearch.ts`): word starts across name, group/family,
  region; word endings ("Assyrian"), a few synonyms (Rome -> Roman), near-miss suggestions, and `NOT_COVERED`
  notes for well-known post-1 CE names; description-only matches are listed apart. A span ending at 1 CE is shown
  as carrying on ("1 CE+", "31+ yrs", fading bar; "and later" on the detail view), since the atlas stops there.

## Pictures

- Species: 4:3, 640x477 WebP (`public/images/species/`); civilizations and culture stage pictures: 4:3, 1200x900 WebP
  (`public/images/civilisations/`, `public/images/cultures/`). All shown in a 4:3 frame; events: square (see above). Every picture needs
  an `image_credit`. Civilization pictures are overlaid by id at the end of `entities.yaml`.
- AI-generated pictures (credit "AI-generated ...") never show that credit (Rob's call, 28 Oct 2026): the app shows
  their `image_caption` instead (`isAiCredit`/`creditLine` in `src/ui/PictureNav.tsx`), so every one needs a caption
  saying what it shows (validator-enforced; entities, events and picture groups, whose caption follows "Shows ...").
  The credit stays in the data as the record.
- Extra pictures: `extra_images` on an event (events.yaml) or a species/culture/civilization (entities.yaml): an
  ordered list of `{ url, credit, caption?, at? }` after the main `image_url`, which stays the display picture
  (validator-checked: file exists, credit, `at` increasing). For now shown only while a tour holds on that card:
  `at` = seconds after the card opens (when the narration starts) to switch; untimed ones share the hold evenly
  (`src/tours/tourPicture.ts`). Shown whole (contain), fading in. In non-tour mode, small arrow buttons and dot indicators
  (`src/ui/PictureNav.tsx`) let the user manually rotate through the pictures whenever an item has more than 1 picture.
  Tapping the card's picture (or its expand button; on phones the compact card's picture) opens the full-screen viewer
  (`src/ui/PictureViewer.tsx`, store `pictureViewer`): the picture whole over a blurred copy of itself, caption and credit.
  It steps by arrows/dots/keys/swipes. In a tour it follows the narration's picture timing with a slow drift
  until the viewer steps by hand (then the pictures stay put for that stop; the narration and tour are untouched),
  carries a small bar (previous picture, pause, next picture), and stays on from stop to stop (hidden while the globe
  travels) until closed; Escape closes only the viewer.
  On the globe (desktop) the globe itself shrinks into a round window at the viewer's top left (`miniGlobe` in
  `src/map/MapView.tsx`, store `miniGlobe`, `MINI_GLOBE` in config): the same map, CSS-scaled and clipped to a circle
  above the viewer (no second WebGL map), following the camera; a tap on its ring goes back to the globe.
  hominin-divergence: Didier Descouens' Commons photo of the Toumaï cranium (replaced Rob's untraceable chad.png),
  then the Orrorin femur cast (Jonathan Chen) to match the narration's second half. Every other event
  (14 Oct 2026): two real photos from Wikimedia Commons (free licences only; no NC/ND), 900 px WebP in
  `public/images/events/extra/<event id>-<n>.webp`; `credit` is "Author, licence, via Wikimedia Commons" and
  `source` the Commons file page (the card's credit links to it). Weak spots Rob accepted: Lomekwi (no tool photos on
  Commons; Kenyanthropus skull and Lake Turkana), fire (Qesem Cave bones and Zhoukoudian; nothing from Wonderwerk),
  Iron Age (Tutankhamun's meteoric-iron dagger, captioned as such). Search from Rob's machine (the cloud workspace's
  shared address gets 429s from upload.wikimedia.org).
  Tour stops (14 Oct 2026): every species, culture and civilization used in a tour got two Commons photos the same
  way, in `public/images/extra/<entity id>-<n>.webp` (entities.yaml). Weak spots Rob accepted: Middle Stone Age (no
  usable Pinnacle Point photo), Neanderthal (a model of the Sima de los Huesos shaft), Châtelperronian (paper figure
  plates), Phoenicia (a drawing of an Assyrian relief), Maurya (Sarnath pillar stumps). Skip Commons files whose only
  author/source is a news site (licence doubtful).
- Cultures page (`#/cultures`, redone 22 Oct 2026 once every culture had its own picture): ten stages in
  `src/browse/cultureStages.ts` (in the app; no longer taken from the picture groups), each with a banner (the old
  group painting, or a strip of its members' pictures for "As the ice melted" and "Farmers and seafarers on the
  move", which have none), a blurb (written by Claude, Rob to review) and a small chart of its cultures' spans, then a
  card per culture with its own picture. Only the search and the stage chips stay pinned; the chips jump to a stage
  and follow the scroll. A new culture must join a stage (`cultureStages.test.ts` fails until it does).
- Fallbacks on the info card: a civilization without a picture shows its group's ("Shows Ancient Egypt as a whole");
  cultures (and anything listed) show a shared stage picture from `data/curated/picture-groups.yaml`
  (`public/images/cultures/`). The validator warns while a stage picture file is missing; the card then shows none.

## ROAD bulk import (`scripts/ingest/road.ts`)

About 327 hominin fossil site points (17 species) plus 55 ROAD clusters shown on nearby existing points, from ROAD (CC BY-SA 4.0; export 12 Oct 2026). The raw export
(`data/raw/road/`, from `Rscript scripts/fetch/road.R`, which needs R; snapshot in the raw store, `npm run data:pull`) is
read by `npm run data:ingest:road`, which writes the committed, generated `data/curated/road/sites.csv`; the build reads that. Re-run the ingest after editing
`road/species-labels.csv` or entity spans. Rules: explicit taxon list (no cf./aff./sp./"or"); ROAD age brackets are
clipped to the species span from `entities.yaml` and sites outside it dropped (`data/build/road-dropped.csv`: 31 span
misses, mostly ROAD mislabels such as H. sapiens at Swartkrans, plus 35 without ages); cultures come only from
assemblages in the same locality and geological layer. Localities of one species within 1 km are merged into one
point (label shares the common prefix: "Koobi Fora Area 123, 116, 130"); in the build, a ROAD point within 2 km of a curated
or XRONOS point of the same species is not drawn but listed on that point's card (`also_recorded`, " | "-separated) and
its cultures merged in. The roadDB publications step hangs (it was killed); refs come from
the dates table. ROAD culture names link to culture entities through the `road` rows of `culture-labels.csv` (resolved at build time for
the links on cards; at ingest time for culture sites, so re-run the ingest after changing them).

ROAD culture sites (`road/culture-sites.csv`, added 12 Oct 2026): 959 sites from ROAD assemblages, clipped to each culture's
span, 1 km merge, 2 km attach (as for species). Took Oldowan 8 -> 41, Acheulean 11 -> 134, MSA 7 -> 174, Mousterian 6 ->
237 sites; new cultures Micoquian, Szeletian, Châtelperronian (Neanderthal-toolmakers stage picture) and Epigravettian
(Ice Age stage picture), spans from Wikipedia (revisions in entities.yaml comments), descriptions written from Wikipedia;
Rob is providing pictures. Generic ROAD periods ("Middle Paleolithic (Eurasia)") are not mapped. Further candidates in
ROAD: Proto-Aurignacian 30, Robberg 27, Dabban 25, Lupemban 23, Fauresmith 22, Clactonian 20, Aterian (now under MSA).

## XRONOS bulk import (`scripts/ingest/xronos.ts`)

About 2,530 points: 32 cultures plus H. sapiens. Rules:

- Labels map to cultures only through `culture-labels.csv` (explicit list, no fuzzy matching). Each culture needs a
  sourced range in `culture-windows.csv`; dates outside range ± margin are dropped and site windows are clipped to it.
- Calibration: IntCal20 in-house (`scripts/lib/calibrate.ts`), 95% range plus median.
- Dropped: dates whose duplicate records carry conflicting culture labels; the same measurement under two lab
  numbers; whole-degree coordinates; sites whose point lies clearly in another country than the record's
  (`scripts/lib/countries.ts`, country-coder with ~25 km tolerance; country labels normalised from ISO3/names/regions)
  or far from the rest of their country's dates; points within 2 km of a curated site of the same entity. Same-culture
  sites within 1 km are merged.
- `data/curated/xronos-site-fixes.csv`: hand-checked exceptions to the country check, matched on site, country and
  XRONOS coordinates. `move` = corrected from a Wikidata item (point gets `coord_source wikidata:Q…#P625`; most were
  corrupted longitudes whose latitude matched Wikidata); `keep` = coordinates confirmed, country code wrong.
  25 sites remain dropped (`data/build/xronos-dropped-coords.csv`): unidentifiable or ambiguous (Almonda, Zemunica,
  Wang, Sabha, small Moldovan/Ukrainian Tripolye sites; since 12 Oct also Mezzena, Bochow, Žalany, Oueili and
  three Capsian sites), not yet checked by hand.
- Outliers: at culture sites with 4+ dates, an end date at least 500 years from its nearest neighbour with no overlap
  in 95% ranges is set aside (at most one per end, at most a quarter of the site's dates). 136 are set aside; the
  point's date text names them and `data/build/xronos-set-aside.csv` lists them for review.
- Dates on human remains also become H. sapiens points (60,000–10,000 BCE).
- Each point links its XRONOS record and carries lab numbers, all publications (page cites merged) and the
  compilations the dates came from.

## Images & Illustration Queue

- **Conventions**:
  - **Events**: 1000×1000 square WebP (quality 85) in `public/images/events/`. Title is painted directly into the upper scene in warm cream serif lettering with subtle drop shadow.
  - **Cultures & Civilizations**: 1200×900 (4:3) WebP in `public/images/cultures/` or `public/images/civilisations/`, plus a 600×450 companion (`<name>-600.webp`). NO painted lettering.
  - **Style (Rob's call, 6 Dec 2026)**: Any new or replacement bespoke illustrations MUST use a **realistic painterly museum-reconstruction oil-painting style** (like `public/images/civilisations/nabataean-kingdom.webp` and `antigonid-dynasty-600.webp`) — realistic human proportions, natural golden daylight and shadows, rich material textures, and atmospheric depth. **Never** use cartoon, comic-book, or black ink-outline styles. When generating a 4:3 video from an illustration, overwrite `<id>.webp` and `<id>-600.webp` with **frame 0 of the final cropped 4:3 video** so the transition from still image to video has zero zoom jump.
  - **Video & Ambience Audio (Rob's call, 6 Dec 2026)**: All future video generation and ambient sound prompts MUST explicitly forbid speech and voices ("Strictly NO talking, NO speech, NO human voices, NO dialogue, NO music — pure natural ambient sound effects only").
  - **Authentic Museum Galleries (`extra_images`)**: High-res artifact photos from Wikimedia Commons (CC / Public Domain) in `public/images/extra/<id>-<n>.webp` (max dimension 1200px, quality 85). Every item needs `url`, `credit`, `caption`, and `source` (https URL).
- **Hosting (`images:upload`)**: `public/images/` stays in git for local dev and validation, but `vite.config.ts` omits `dist/images/` from production builds and `imageUrl()` (`src/config.ts`) + `scripts/share-pages.ts` serve `/images/...` from `VITE_MEDIA_BASE` (S3 + CloudFront). After adding or replacing any file under `public/images/`, run `npm run images:upload` (add `-- --invalidate` when overwriting an existing file to flush CloudFront immediately).
- **Check the Queue**: Run `npm run images:check` at any time to inspect placeholder groups and missing artwork.
- **Small copies**: every event title card has a 500×500 `<name>-500.webp` beside it for the Events page tiles
  (`src/events/eventImages.test.ts` fails until a new one has it; ffmpeg command in that test).
- **What's been added** (the AI illustrations of 18 Oct 2026 and the 124 museum photos, item by item): `docs/images.md`.

## Possible next steps

- Cultures added 7 Oct 2026: Starčevo–Körös–Criș, Michelsberg, Únětice, Cucuteni–Trypillia, Vinča, Ertebølle,
  Lengyel, Chasséen, Globular Amphora, Baden. Only clean single-culture labels are mapped (no "?", mixed, proto-/pre-
  or transitional labels such as Lengyel–Pólgar, Epi-Lengyel, Préchasséen, Proto-Únětice).
- Cultures added 12 Oct 2026 (same clean-label rule): Epigravettian, Azilian, Maglemosian, Capsian, Halaf, Ubaid,
  Hinkelstein/Grossgartach (one entity), Stichbandkeramik, Rössen. Not mapped: Tardigravettian, Romanellian,
  Federmesser/Azilian, Neolithic of Capsian Tradition, Libyco-Capsian, Pre-/Proto-Halaf, Planig-Friedberg.
- Yamnaya added 16 Oct 2026 (span 3300–2600 BCE, Wikipedia revision in entities.yaml; Copper and Bronze Age stage
  picture): 22 XRONOS sites from Hungary and Bulgaria to the southern Urals ("Pit Grave" and "Yamnaya" labels; the
  outlier label `Yamnaya_Bulgaria_outlier` is not mapped). Ozera (UA) is dropped by the country check (its XRONOS
  coordinates lie in Serbia); not yet checked by hand. AADR: only the exact `Yamnaya` part (not ProtoYamnaya or
  LateYamnaya).
- Afanasievo, Sintashta and Andronovo added 16 Oct 2026 for the steppe tour (spans from Wikipedia, revisions in
  entities.yaml): few XRONOS dates, all on genome-sampled burials (Afanasievo 2 sites, Sintashta 4, Andronovo 1:
  Kytmanovo). No pictures yet (Rob to provide). The steppe tour also rewrote Yamnaya, Corded Ware, Bell Beaker and
  Únětice as narration-length paragraphs (Rob to review).
- African Later Stone Age cultures added 29 Oct 2026 (first coverage step outside Europe; spans from pinned Wikipedia
  revisions, descriptions written from them, Rob to review; no pictures yet): Iberomaurusian (North Africa, 25,000-11,000
  cal BP; XRONOS spellings Iberomaurusian, Iberomarousian, Ibéromaurusien, Eastern Oranian; Haua Fteah kept by a
  `keep` fix), Oakhurst (southern Africa, 12,000-8,000 years ago, dated only in the Wilton culture article) and Wilton
  (8,000-4,000 years ago, so later "Wilton" dates are dropped). Mixed labels (Iberomaurusian with Rharbian or Keremian)
  are not mapped. Robberg was left out: no article of its own, and the Nelson Bay Cave article contradicts itself on
  its dates. Other candidates outside Europe (29 Oct list): ROAD's Lupemban, Fauresmith, Sangoan, Dabban, Pietersburg,
  Ahmarian, Acheulo-Yabrudian; XRONOS PPNC (an AADR label of Pre-Pottery Neolithic already).
- Jōmon culture added 29 Oct 2026 (span 14,500-300 BCE from Jōmon_period@1380542509: the lead's c. 14,000 BC moved
  back to the 14,500 BCE pottery its own pottery section gives; not the Ryukyus; "As the ice melted" stage; no
  picture yet). Twelve curated sites, Hokkaido to Kyushu, Wikidata coordinates and dates from each site's pinned
  article (Ōdai Yamamoto I, Fukui Cave, Torihama, Uenohara, Kakinoshima, Sannai-Maruyama, Ōfune, Goshono, Ōyu,
  Shijimizuka, Tsukumo, Kamegaoka). AADR labels Jomon, InitialJomon, EarlyJomon, MidLateJomon link 17 genomes at
  8 sites. XRONOS can't help as it stands: its 2,132 labelled Japanese dates (Crema & Kobayashi 2020, ~645
  pottery-type labels) have no coordinates, and its 1,433 p3k14c dates there have coordinates but no labels.
  Then (same day) 35 of those sites placed from Wikidata: an exact Japanese-name match to an archaeological item,
  confirmed by the prefecture or town the date's report names, or checked by hand (14: a well-known site with a
  unique name, or the report's place). Left out: 前原遺跡 (report in Kagoshima, Wikidata's in Tokyo), 立石遺跡 (common
  name), 菜畑, 寺野東, 三ツ沢貝塚 (nothing to confirm). They are `move` rows with no XRONOS coordinates in
  xronos-site-fixes.csv, with an English `label` (Wikidata's; two without a sure reading keep the Japanese name and
  the town). 86 pottery-type labels at those sites map to jomon (window 14,500-300 BCE ± 500); left out: hedged or
  vague (?, 不明, 以降, "/"), and Yayoi or Yayoi-contemporary types (Sunazawa, Aokihata, Ongagawa, Itazuke, Yusu,
  Totaimon, Nagahara, Ōbora A'). 27 new points (Kamikuroiwa, Senpukuji, Mizuko, Hikozaki...); the rest fall on
  curated sites. Only the labels at placed sites are mapped; the other ~420 sites (1,790 dates) have no Wikidata item.
- Chinese Neolithic added 29 Oct 2026 (stage "First farmers of East Asia"; spans from each culture's pinned
  article, descriptions written from them, Rob to review; no pictures yet): Peiligang (7000-5000 BCE), Hemudu
  (5500-3300), Yangshao (5000-3000), Hongshan (4700-2900), Liangzhu (3300-2300), Longshan (3000-1900). 13 sites with
  Wikidata coordinates: Peiligang, Jiahu; Hemudu, Tianluoshan; Yangshao, Banpo, Jiangzhai, Dadiwan (Yangshao layers);
  Niuheliang, Xinglonggou 2; Liangzhu City; Taosi, Chengziya. Type sites and Tianluoshan have no dated article, so
  they carry the culture's span (confidence low). Shimao left out (its article puts it in the Longshan period, not
  the culture). AADR: Longshan links 9 genomes at 3 sites; the Yangshao label is mapped but its only genomes
  (Baligang) are PROVISIONAL_PASS, so none show. XRONOS's Chinese dates have no culture labels. Not added: Dawenkou,
  Majiayao, Dadiwan, Cishan, Xinglongwa, Kuahuqiao, Shangshan (candidates). Four Commons pictures each added 31 Oct 2026
  (Mehrgarh three); main AI illustrations added 3 Nov 2026.
- Mehrgarh added 30 Oct 2026 (stage "First farmers of South Asia"; description written from Mehrgarh@1382032917,
  Rob to review; main AI illustration added 3 Nov 2026): span 5250-2600 BCE (the article's infobox and Mutin and Zazzo's dates on teeth;
  Jarrige's pre-7000 BCE start is mentioned in the description, not used). Sites: Mehrgarh (coordinates from the
  article: Wikidata's are ~18 km off, too far from Nausharo) and Nausharo's first phase (3000-2550 BC, like
  Mehrgarh's later periods). Linked both ways to the Indus civilization (related_ids). No AADR genomes. Indus city
  points (Dholavira, Lothal, Rakhigarhi...) would need civilization point sites, which the build does not support.
- Late Bronze Age Cyprus (Alashiya) and the Canaanite city-states added 31 Oct 2026 for a *1177 B.C.* book tour
  (Cline; Rob's call: cultures with points, since Cliopatria has no polity for either and drawing borders would be
  guesswork). New stage "Bronze Age eastern Mediterranean". Cyprus 1650-1050 BCE (the Late Cypriot table in
  Enkomi_(archaeological_site)@1368148299), sites Enkomi, Hala Sultan Tekke, Kition, Alassa, Pyla-Kokkinokremos;
  Canaan 2000-1200 BCE (Canaan@1373261872's Middle and Late Bronze Age), sites Hazor, Megiddo, Lachish, Gezer,
  Byblos, Tel Kabri, Tell Abu Hawam. Ugarit left out of Canaan (the article: its people counted themselves
  non-Canaanite; it is a Sea Peoples place). Kalavasos and Maroni have no usable article. Linked both ways to Egypt
  (New Kingdom), the Hittites, Mycenaean Greece (Cyprus), Mitanni, Phoenicia, Philistia, Israel (Canaan), and on
  the Sea Peoples event. Four Commons pictures each and Rob's illustrations (31 Oct); no narration yet (to be made
  with the tour). Event "The Amarna letters" added the same day (c. 1350 BCE, Amarna_letters@1382435019; point at
  Amarna; Rob's title card, four British Museum letters from Commons: Alashiya, Mitanni, Babylon, Megiddo), linked
  to Egypt, Babylonia, Assyria, Mitanni, the Hittites and both new cultures (Rob added its narration and video).
  Event "The Late Bronze Age collapse" (`late-bronze-age-collapse`, c. 1250-1150 BCE, best year 1150 BCE so it follows the
  Sea Peoples in event order (Rob's call; events sort by `year`), Late_Bronze_Age_collapse@1382749486)
  added the same day, beside the Sea Peoples (which keeps Medinet Habu and Ugarit): points at Hattusa (own date c. 1190
  BCE, Hattusa@1381682685), Pylos (the Palace of Nestor; the collapse article's fire c. 1180 BCE, against c. 1250 BCE in
  the palace's own short article) and Mycenae, so the book tour's climax can land on them. Four Commons pictures;
  Rob's title card, video and narration (31 Oct); no ambience yet. Not linkable: XRONOS has only generic "Bronze Age" labels there, and AADR's `Israel_MLBA` /
  `Lebanon_MBA` can't be matched by a single label part without catching other countries' MLBA/MBA genomes.
- Azilian window follows Wikipedia (12,500–10,000 BP), which looks like uncalibrated radiocarbon years: 143 of 310
  Azilian dates fall before it. A sourced calibrated range would bring in the Early Azilian.
- The conflicting-label rule keys on lab number alone, so unrelated dates that share a lab number (MC-499, Ly-1392) or
  carry a wrong label in one compilation (KI-4143/4144 Erfurt, GrN-9376 Široké Třebčice: Corded Ware dated, also
  labelled Stichbandkeramik) are dropped. Possible fix: only count a conflict when the date falls inside more than one
  claimed culture's window.
- Still possible from XRONOS: Kebaran (scattered dates; Geometric Kebaran separate), Urnfield (needs Ha A/B phase
  codes), Tumulus (small).
- Work through partial and recall rows.
- Review `xronos-set-aside.csv`.
- Optional "dated activity" layer from p3k14c (in `data/raw`, but it has no culture labels).

## Environment (when working through Rob's linked computer)

- Node needs `NODE_USE_ENV_PROXY=1` for network access.
- Run long jobs in the foreground with a timeout; background jobs die when the call returns.
- The Wikidata client caches lookups in `data/raw/wikidata/cache` and never caches error responses.
