# Book tours

A book tour is a guided tour built around one book: a short synopsis first, then a stop for each place or
moment the book talks about. At each stop a **book note** says what the book makes of it, then the item's card
opens and plays as in any tour. Started 29 Oct 2026. The player supports book tours (text only, no narration
recorded yet), and the first, *Kindred*, is in `src/tours/tours.ts` as a draft. This file holds the rules, how
it works, and the draft notes with their sources.

## Rules

- **Only books that mostly cover the world before 1 CE.** The atlas stops there and will stay that way
  (Rob's call, 29 Oct 2026). If most of a book's places are later, it doesn't suit a tour.
- **Pick books the atlas already covers well.** Check before writing anything: list the book's sites and
  cultures, then search `public/data/features.geojson` and the entity and event ids. Gaps a book turns up go on
  the data to-do list (*After the Ice* showed this was worthwhile), but the tour uses what is already there.
- **Notes come from the book.** Drafts may be written from public material (publisher text, reviews,
  interviews), but Rob checks every note against the book (for *Kindred*, his audiobook) and adds its chapter
  before release. If a note can't be confirmed, leave it out.
- **Our own words.** Paraphrase with at most a short quote now and then, credited to the author.
- **The book's cover is the tour's picture** (Rob's call, 29 Oct 2026; he supplies it): `book.cover`, 600 px wide
  WebP in `public/images/books/<tour id>.webp` (`ffmpeg -i cover.jpg -vf scale=600:-2 -quality 85 …`), credited
  to the publisher. Shown on the Tours page (whole, over a blurred copy), in the Tours menu and on the title card.
  The cover is the publisher's copyright, shown as a review would show it.
- **The book's claims belong to the book.** "Wragg Sykes argues …" rather than stating them as fact,
  especially where specialists disagree. The card, which goes on as normal, keeps the atlas's own text, so
  where the two differ the viewer sees both.

## Playbook: making the next book tour

How *1177 B.C.* was made (31 Oct 2026), step by step. Rob's working pattern: he names the book, Claude checks
coverage and proposes additions, Rob supplies the main pictures, videos and any recordings (in his Downloads
folder), Claude does the rest. Commit to `main` (Rob's call, 29 Oct 2026); push only when he asks, and never run
`npm run audio:upload` (Rob uploads every clip to S3 himself).

1. **Check the book fits.** Mostly before 1 CE. List the book's main places, peoples and moments (from reviews, the
   publisher's text, the book's Wikipedia article), then search `public/data/entities.json`, `features.geojson`
   and `data/curated/events.yaml` for each. Report what is covered, what would land vaguely (only a civilization's
   whole territory), and what is missing.
2. **Propose additions; Rob picks.** Only what makes the tour land on real places. Patterns:
   - A people or polity Cliopatria lacks becomes a **culture with curated sites** (`entities.yaml` +
     `culture-sites.csv` + a stage in `src/browse/cultureStages.ts`), not hand-drawn borders.
   - A key moment becomes an **event** in `events.yaml` with `places` (one globe point each); a place may carry its
     own dates (`start_year`, `end_year`, `date_text`, `date_source`). Events sort by `year`, so set it where the
     event should fall in order (the collapse took its range's end to follow the Sea Peoples).
   - Sources: the English Wikipedia article at a pinned revision (`Title@revid`, via the API) for spans and dates,
     Wikidata P625 for coordinates (note place-level points). Descriptions written from those articles, one
     narration-length paragraph. `date_text` must lead with the range ("c. 1300–1050 BCE (…)") or the QA flags it.
   - Links: `related_ids` both ways between entities (never to an event); an event's `related` lists entities.
   - XRONOS and AADR links only when the labels are clean; say so in CLAUDE.md when they aren't.
   - Then `npm run data:build` (commit `public/data` with the sources) and the tests.
3. **Pictures for the new items.** Four free-licence Commons photos each (CC BY, CC BY-SA, CC0, PD; never NC/ND;
   skip files whose uploader isn't the author, or whose source is a book, website or news site), checked on a
   contact sheet, 900 px WebP q85 in `public/images/extra/<id>-<n>.webp` (events: `public/images/events/extra/`),
   each `{ url, credit: "Author, licence, via Wikimedia Commons", caption, source }`. Better short than wrong.
   Commons API: sleep ~2 s between calls, back off on 429; thumbnails at 1200 px. Rob's own pictures: cultures and
   civilizations 1200×900 plus a 600×450 `-600` copy; events 1000×1000 plus a `-500` copy, `image_credit:
   AI-generated illustration` and an `image_caption` saying what it shows. Look at every file he supplies before
   wiring it: one "collapse" video turned out to be the Amarna one under another name.
   Event videos: `npm run video:species -- <id> --file <mp4> --no-upload`. His narration recordings:
   `npm run audio:narrate -- <id> --file <mp3>`.
4. **Write the tour** in `src/tours/tours.ts` after the last book tour (copy `1177-bc`): `book` (title, author,
   edition year, publisher, link: the book's Wikipedia article), `cover` (Rob's image, 600 px wide WebP at
   `public/images/books/<tour id>.webp`, credited to the publisher), `blurb`, `synopsis` (about 500–600 characters),
   `closing` (one or two sentences), `music` (a CC BY track under the tour's own key; copying an encoded one from
   `data/build/audio/music/tours/` is fine). Stops in date order, a book stop (`note: { text, title, images }`)
   followed by its card where the atlas has one. Notes about 300–400 characters, the claims credited to the author
   ("Cline argues…"). Civilization stops need a `year`; site ids come from `features.geojson`; the tests check
   every stop is on the globe at its snapped year and that stops run oldest first. Note pictures: 1–3 Commons photos
   each in `public/images/books/<tour id>/<stop n>-<k>.webp` (stop n counts every stop, book or card), none
   repeating the card that follows.
5. **Narrate** (ElevenLabs; batches need `--yes`):
   - cards without narration, usual voice: `npm run audio:narrate -- <id> <id> --yes`;
   - synopsis and notes, author voice (`ELEVENLABS_AUTHOR_VOICE_ID`): `npm run audio:narrate -- --book <tour id> --yes`;
   - title and closing line, usual voice: `--announce <tour id>`, `--closing <tour id>`.
   Then `npm run audio:upload -- --dry-run` lists what Rob has to upload.
6. **Check it plays.** `npx tsc --noEmit -p .`, `npx vitest run` (the Cliopatria timeout is known), then the dev
   server (`npm run dev -- --port 5180 --strictPort`): `#/tours`, then `#/tour/<id>`, Start tour, arrow keys
   to step.
7. **Write it up** here and in CLAUDE.md's "Book tours", and list the notes Rob should check against the book
   first (claims you were least sure the book makes).

## How it fits the tour player

Everything a normal tour does stays the same. Additions:

| Piece | Normal tour | Book tour |
|---|---|---|
| Tour fields | id, title, blurb, stops, music, closing | plus `book: { title, author, year, publisher, link }` |
| Intro | title card, announcement reads the title | plus a **synopsis** (about 400–600 characters, narrated) on a longer title card, with the book's details |
| Stops | slider travels, card opens, card narration | the same, plus **book stops** mixed in (a stop with `note: { text, title?, chapter?, narration?, images? }`): the globe turns to the stop's entity/site at its year and the note takes the card's place, read aloud (or held for reading time), with the cover and then its pictures. The entity's card is not opened; put it in as a stop of its own where it belongs (29 Oct 2026, Rob's call: every stop separate). |
| Between stops | "40,000 years later" title | the same, shown before the note |
| End | closing line | the closing line becomes a one- or two-sentence verdict on the book |
| Tours page | tour cards | a "Book tours" section with title, author and a link to the book |

- **The one-text-per-entity rule holds.** The note belongs to the stop and not to the entity, so a card reads
  the same in every tour, and Çatalhöyük can have one note in one book's tour and another in another's.
- **Length.** A card stop for an entity already visited reads its description again, so add each card once, where
  it fits best. Notes of 200–350 characters (about 15–25 s) keep it moving.
- **Narrating a book stop:** `audio:narrate -- --book <tour id> --part <n>` counts every stop (book or card), as
  the tour bar does.
- **Order.** Stops go in date order, like other tours; the slider and "years later" titles assume that. Each
  note gives its chapter, so the book's own order is still visible.
- **Narration:** `npm run audio:narrate -- --book <tour id>` (synopsis and notes missing or stale; `--part
  synopsis|<stop n>` for one, stops counted from 1; `--file <mp3>` for a recording made elsewhere). Keys
  `narration/books/<tour id>/synopsis-v<n>.mp3` and `stop-<n>-v<n>.mp3`; sets `synopsisNarration` or the note's
  `narration` in tours.ts; `--stale` covers them. Generated clips use `ELEVENLABS_BOOK_VOICE_ID` if set (Rob is
  trying a different voice for book tours, 29 Oct 2026), else the usual voice. The synopsis clip plays in place of
  the announcement. Without a clip, a note or synopsis holds for reading time (`readingSeconds` in `summary.ts`).

### What's built (29 Oct 2026)

- Types `Book` and `BookNote`; tour fields `book`, `synopsis`, `synopsisNarration`, `draft`; stop field `note`
  (`src/tours/tours.ts`).
- `TourPlayer.tsx`: the title card holds for the synopsis (or plays `synopsisNarration` in place of the
  announcement); at each stop with a note, the globe turns to the place with the card closed, the note shows
  (store `tour.note`, `skipNote`), then the card opens as usual. Back and Next work as in any tour.
- `BookNote.tsx` (the note card), `TitleCard.tsx` ("Book tour", author and publisher, synopsis), `EndCard.tsx` (the
  book's credit and link), `ToursPage.tsx` (a "Book tours" section after the themed tours; the book under the
  title). A `draft` tour carries a Draft chip on the title card, notes and tours page.
- Running times count the synopsis and notes.
- Pictures on a note: `note.images` (as `extra_images`: url, credit, caption, source, optional `at`), taking turns
  through the note's hold (store `tour.notePicture`); arrows and dots step them by hand; a tap opens the full-screen
  viewer, and the card's left edge drags to resize it. The book's cover is the card's badge (a tall rectangle top
  left), not part of the rotation (Rob, 29 Oct 2026); it fills the picture frame only for a note without pictures.
  The end card shows the cover and author, and each stop's first note picture in its strip (also the Tours page's
  stop list).
  Files: 900 px WebP in `public/images/books/<tour id>/<stop n or name>-<k>.webp` (numbers as first drafted), free-licence Commons photos picked on a
  contact sheet (same rules as `extra_images`). Kindred: 2–3 per stop (1 for Aviones and the admixture stop).
- Marking the note as the book's (30 Oct 2026, Rob asked for it to read more clearly as from the book): a violet
  band along the card's top and a wash behind its head, the cover larger (66 x 100), and the note set as a quotation (serif, violet rule).
- Pauses: in a book tour each narration is followed by 2.5 s (1.5 s in other tours), plus 2 s where the voice
  changes (a book stop to a card or back), so the two voices don't run into each other (`TourPlayer.tsx`).
- The music starts with the tour, under the title and synopsis (Rob's call, 29 Oct 2026; other tours bring it in
  after the announcement). It dips under every reading as usual.

## Draft 1: *Kindred* (Rebecca Wragg Sykes, 2020)

*Kindred: Neanderthal Life, Love, Death and Art*, Bloomsbury Sigma, 2020. Winner of the 2021 *Current Archaeology*
Book of the Year and the PEN Hessell-Tiltman Prize.

**Coverage check (29 Oct 2026).** Of about 50 Neanderthal sites the book is likely to discuss, all but these are
on the globe: Bruniquel (the 176,000-year-old stalagmite rings; worth adding, and it would come between
Schöningen and Krapina), Neumark-Nord, Forbes' Quarry, Okladnikov, Pontnewydd, Ranis.

**Status of the drafts.** Public reviews confirm the book's themes and main arguments (cited below). They don't
give chapter titles or say what it says about particular sites. Notes marked **(review)** rest on a review's
summary of the book. Notes marked **(check)** are written from the published evidence for that site, which I
expect the book covers but have not confirmed. Rob to listen, correct, cut, and add each chapter.

### Synopsis (title card, about 550 characters)

> For over a century Neanderthals stood for the brutish cave man. In *Kindred*, archaeologist Rebecca Wragg Sykes
> pulls together a generation of new evidence to show a very different people. Across some 350,000 years, from
> Wales to the borders of China, they made sophisticated tools from stone, wood and birch tar, hunted everything from mammoths
> to seabirds, cared for the injured, handled their dead, and met and had children with our own ancestors. This
> tour visits the places where that evidence was found, from their earliest days to their last. **(review)**

### Stops (date order)

Years are astronomical and snapped to the slider. Site ids are features on the globe now.

1. **Sima de los Huesos, Spain**: `neanderthal`, site `neanderthal@1`, year `-429_999`
   > At the bottom of a deep shaft in the Atapuerca hills lie the bones of at least twenty-eight people from about
   > 430,000 years ago, the earliest known on the Neanderthal line. Their DNA links them to Neanderthals. How so
   > many ended up there, and whether they were placed there on purpose, is still argued over. **(check)**

2. **Schöningen, Germany**: event `schoningen-spears`
   > Wragg Sykes argues that the stone tools that survive show only part of what Neanderthals made. Most of what
   > they made was wood, and has rotted away. Schöningen is the rare exception: spruce and pine spears
   > some 300,000 years old, shaped and balanced for hunting horses by a lakeshore. **(review: wood and
   > tools; check: Schöningen itself)**

   *(Bruniquel would go here once it is in the atlas.)*

3. **Krapina, Croatia**: `neanderthal`, site `neanderthal@2`, year `-129_999`
   > Krapina has hundreds of Neanderthal bones from about 130,000 years ago, more than any other site, many with cut
   > marks. The book takes cannibalism seriously but asks the reader to weigh other readings, including the care
   > of the dead. Eight white-tailed eagle talons from the site, cut and polished, may have been worn as jewellery.
   > **(review: cannibalism; check: talons)**

4. **Cueva de los Aviones, Spain**: `levallois-mousterian`, site `levallois-mousterian@r:cueva-de-los-aviones`,
   year `-109_999`
   > On the coast near Cartagena, Neanderthals collected seashells about 115,000 years ago, pierced some and
   > coloured them with red and yellow pigments. If the dates hold, these ornaments are older than any known from
   > our own species in Europe, a strong sign that the urge to adorn was not ours alone. **(check)**

5. **First intentional burials (Skhul and Qafzeh, the Levant)**: event `earliest-burials`, site
   `earliest-burials@1` (added 29 Oct 2026, after Shanidar was given its own dates on that event)
   > Some of the oldest graves anywhere are here, on Mount Carmel and near Nazareth, where early modern humans
   > buried their dead at Skhul and Qafzeh around 100,000 years ago, with antlers, a boar's jaw and red ochre.
   > Neanderthals lived in the same hills, at Tabun and later Kebara. Wragg Sykes looks at the many ways
   > Neanderthals treated their own dead, from cut-marked bones to graves like those at La Chapelle and Shanidar,
   > and at how hard a burial is to prove. **(review: funerary practices; check: the rest)**

   Stops below are numbered as drafted; in the tour they are now one later (Shanidar is stop 6).

5. **Shanidar, Iraq**: `neanderthal`, site `neanderthal@21`, year `-69_999`
   > Shanidar 1 lived for years with a crushed eye socket, a withered arm and a damaged leg, which he could hardly
   > have survived without help. Shanidar is also the cave of the "flower burial", now in doubt: the pollen may
   > have been brought in by burrowing animals or bees. Wragg Sykes uses such cases to show how the record of injuries
   > and care has been read and reread. **(review: injuries and hardship; check: Shanidar)**

6. **Teshik-Tash, Uzbekistan**: `neanderthal`, site `neanderthal@20`, year `-68_999`
   > Far to the east, in a cave in the mountains of Uzbekistan, a Neanderthal child was found in 1938 among ibex
   > horns. Whether the horns were set around the child on purpose is still argued over. It is one of the sites that
   > take Neanderthal country from France to Central Asia. **(review: "from France to Uzbekistan"; check: the
   > child)**

7. **Abric Romaní, Spain**: `levallois-mousterian`, site `levallois-mousterian@r:abric-romani`, year `-59_999`
   > Under this rock shelter, layer after layer of hearths survive, with the imprints of wooden objects. The
   > book reads homes like this from the traces of fireplaces: where people sat, worked and slept, and how often
   > the same small band came back. **(review: home sites from fireplaces; check: Abric Romaní)**

8. **La Chapelle-aux-Saints, France**: `neanderthal`, site `neanderthal@7`, year `-58_999`
   > The "Old Man" found here in 1908 was rebuilt as a stooped brute and fixed the cave-man image for decades.
   > Wragg Sykes traces how mistakes like this shaped what we thought of Neanderthals. He had in fact lost most
   > of his teeth and had arthritis, and recent digs suggest he was laid in a pit dug for him. **(review:
   > history of discovery; check: La Chapelle)**

9. **Kebara, Israel**: `neanderthal`, site `neanderthal@5`, year `-54_999`
   > Kebara 2 kept the small hyoid bone of the throat, and its shape matches ours. The book argues that
   > Neanderthals were very likely able to speak. **(review: speech; check: Kebara)**

10. **Meeting our ancestors**: event `archaic-human-admixture`
    > Ancient DNA shows that Neanderthals and modern humans met and had children more than once. Most people
    > outside Africa carry a little Neanderthal DNA. Wragg Sykes asks why such meetings are so often imagined as
    > violent, and why desire or attachment should seem "more of a fairy tale than other explanations". **(review)**

11. **Feldhofer Cave, Neander valley, Germany**: `neanderthal`, site `neanderthal@r:feldhofer-grotte`, year
    `-39_999`
    > In 1856 quarrymen cleared bones from a small cave here, and the Neanderthals got their name. A century and
    > a half later, archaeologists found the old spoil heaps and pieces of the same skeleton. The book tells the
    > story of discovery, of bones scattered, lost and found again. **(review: discovery and reunited
    > skeletons; check: Feldhofer)**

12. **Grotte du Renne, Arcy-sur-Cure, France**: `chatelperronian`, site
    `chatelperronian@r:arcy-sur-cure-grotte-du-renne-bison`, year `-37_999`
    > Late in their time, Neanderthals here made Châtelperronian tools along with pierced teeth and ornaments of
    > bone. Some researchers think they copied newly arrived modern humans. Others think the layers were mixed.
    > Still others think these were their own ideas. **(check)**

13. **The last Neanderthals: Gorham's Cave, Gibraltar**: event `neanderthal-extinction`, site
    `neanderthal-extinction@1`, year `-37_999` (check `tours.test.ts` passes)
    > On the floor of this sea cave someone cut a cross-hatched pattern into the rock. Neanderthals may have lasted
    > here longer than in most places. Wragg Sykes sees no single cause for their end, rather "a perfect storm"
    > of climate swings, a crowded continent and perhaps disease. Survival depends on "time and babies", not on
    > who was cleverer. Some of them live on in us. **(review: perfect storm and time and babies; check:
    > engraving)**

### Closing (verdict, about 170 characters)

> Not brutes and not a failed version of us: in *Kindred*, Neanderthals are another way of being human, and in our
> DNA part of them came along.

### Before release

- Rob: check each note against the audiobook, add chapters, and cut or rewrite anything that isn't in the book.
- Settle the length (about 13 stops, both narrations) after seeing it play.
- Optional: add Bruniquel as a Neanderthal site (Wikidata coordinates, pinned Wikipedia date) for a stop
  after Schöningen.
- Music: a CC BY track like the others.

### Sources for the drafts

- [Undark review](https://undark.org/2020/11/06/book-review-kindred/): technology not stuck, "state-of-the-art
  humans", cannibalism, interbreeding, "perfect storm", "time and babies", "from France to Uzbekistan".
- [The Inquisitive Biologist review](https://inquisitivebiologist.com/2020/08/27/book-review-kindred-neanderthal-life-love-death-and-art/):
  chapter topics, skeletons reunited, interbreeding quote, cannibalism, speech, fireplaces and home sites.
- [Wikipedia: Kindred](https://en.wikipedia.org/wiki/Kindred:_Neanderthal_Life,_Love,_Death_and_Art):
  publication details and awards.

## Second book: *1177 B.C.* (Eric H. Cline, revised and updated edition, 2021)

Built 31 Oct 2026 (tour id `1177-bc`). Rob prepared the atlas for it first: the cultures Late Bronze Age Cyprus
(Alashiya) and the Canaanite city-states with their sites, and the events The Amarna letters and The Late Bronze
Age collapse (with points at Hattusa, Pylos and Mycenae), so the stops can land on real places.

- **26 stops, 16 book stops and 10 cards**, oldest first, following the book's arc: the rise (Avaris, Megiddo,
  Keftiu, the Aegean List, Amarna, Uluburun), the great powers (Kadesh, Ahhiyawa and Wilusa, Assyria), the fall
  (Hattusa, Ugarit, Pylos, Medinet Habu in 1177 BCE, Elam and Babylon, "a perfect storm") and the aftermath
  (Phoenicians, Neo-Hittites, Philistines and Israelites). Cards: New Kingdom Egypt, the Canaanite city-states (at
  Megiddo), the Minoans, Mycenaean Greece, the Amarna letters, Late Bronze Age Cyprus, the Hittites, the Sea
  Peoples, the Late Bronze Age collapse (at Mycenae) and Phoenicia.
- **Where the atlas has no point**, a stop lands on the nearest thing it has: Uluburun on the Cyprus culture's sites,
  Kadesh on the Hittite territory, Ahhiyawa and Wilusa on Mycenaean Greece, the Aegean List on Mycenaean Greece.
  The note names the real place.
- **Voices:** the title, the three new card narrations (Mycenaean Greece, Cyprus, Canaan) and the closing line in
  the usual voice (`ELEVENLABS_VOICE_ID`); the synopsis and every note in the author voice
  (`ELEVENLABS_AUTHOR_VOICE_ID`, read by `audio:narrate -- --book`; `ELEVENLABS_BOOK_VOICE_ID` still works).
- **Pictures:** 27 Commons photos (free licences) in `public/images/books/1177-bc/<stop n>-<k>.webp`, none repeating
  a card's own pictures. Cover from Rob (`public/images/books/1177-bc.webp`, credited to Princeton University Press).
- **Music:** "Hiraeth" again (Scott Buckley, CC BY 4.0), under its own key `music/tours/1177-bc-v1.mp3`, so it can be
  swapped without touching *Kindred*.
- **Notes are drafts** written from the book's published descriptions and the evidence it discusses (Wikipedia
  articles on each site, Cline's own published arguments): Rob checks each against the book and adds chapters.
  Points to check in particular: the Ugarit "kiln" correction (revised edition), the embargo wording (Assyria),
  the Rekhmire kilts (Keftiu), and the Aegean List reading as an embassy.

## Third book: *Against the Grain* (James C. Scott, 2017)

Built 15 Nov 2026 (tour id `against-the-grain`). *Against the Grain: A Deep History of the Earliest States*, Yale
University Press, 2017. Uses the atlas's existing items, which already cover the book's arc from hominin fire use
through the Neolithic *domus* to the Mesopotamian alluvium and the early Chinese frontier.

- **26 stops, 16 book stops and 10 cards**, oldest first, following the book's seven chapters in chronological order:
  fire (`control-of-fire`), sedentism before farming at Abu Hureyra (`natufian` at `natufian@3`), monuments before
  farming (`gobekli-tepe`), the *domus* and the drudgery of grain (`birth-of-agriculture`), animal and human
  self-domestication at Çayönü (`cattle-and-pigs`), the multispecies camp and zoonotic crowds (`jericho`), the
  four-millennium gap between villages and states (`catalhoyuk`), tuber "escape crops" (`new-guinea-farming`), the
  grain hypothesis (`rice-and-millet`), the Ubaid wetland economy (`ubaid` at `ubaid@x:warka`), Uruk's state module
  and bevelled-rim ration bowls (`uruk`), cuneiform as fiscal bookkeeping (`development-of-writing`), bondage, walls
  and textile workshops under Ur III (`ur`), state collapse as disassembly (`akkadian-empire`), laws against flight
  and debt bondage (`code-of-hammurabi`), and "the Golden Age of the Barbarians" along the early Great Wall
  (`unification-of-china`). Cards: Control of fire, the Natufian (at Abu Hureyra), Göbekli Tepe, Birth of
  agriculture, Jericho, Çatalhöyük, Rice and millet in China, Uruk, Development of writing, and Ur.
- **Voices:** title and closing line in the main narrator voice (`ELEVENLABS_VOICE_ID`); synopsis and all 16 notes
  in the author voice (`ELEVENLABS_AUTHOR_VOICE_ID`). All 10 cards already had narration.
- **Pictures:** 28 Commons photos (free licences) in `public/images/books/against-the-grain/<stop n>-<k>.webp`,
  verified on a contact sheet, none repeating the cards' own pictures. Cover from Rob
  (`public/images/books/against-the-grain.webp`, credited to Yale University Press).
- **Music:** "Hiraeth" (Scott Buckley, CC BY 4.0), under its own key `music/tours/against-the-grain-v1.mp3`.
- **Notes are drafts** written from the book's published summaries and chapters: Rob checks each against the book
  and adds chapters. Points to check in particular: whether Scott names Qesem Cave specifically in Chapter 1 on fire
  (the image caption mentions Qesem, while the note text stays general), how much weight he gives Göbekli Tepe and
  Çatalhöyük alongside Abu Hureyra and Jericho, and the exact phrasing around Ur III textile workshops and the
  Code of Hammurabi's runaway-slave clauses.

## Fourth book: *The Horse, the Wheel, and Language* (David W. Anthony, 2007)

Built 19 Nov 2026 (tour id `horse-wheel-language`). *The Horse, the Wheel, and Language: How Bronze-Age Riders from
the Eurasian Steppes Shaped the Modern World*, Princeton University Press, 2007. Uses the atlas's existing items,
which already cover the book's full arc from the Neolithic Criș frontier and Old Europe's copper towns to the Yamnaya
steppe, Afanasievo, Corded Ware, Bell Beaker, Sintashta chariots, Andronovo, Hittites, Mitanni, Mycenaean Greece and
Iron Age Scythia. Turns `dna: "y"` on for the tour so viewers can watch the ancient Y-DNA wave unfold across Eurasia.

- **34 stops, 20 book stops and 14 cards**, oldest first, interweaving Part One's linguistic detective work with
  Part Two's chronological sweep: the Criș–steppe frontier (`starcevo-koros-cris` at `parta-2`), Balkan copper and
  Varna (`copper-smelting`), Cucuteni–Trypillia mega-towns (`cucuteni-trypillia` at `talianki`), Botai bit-wear
  (`horse-domestication@2`), the Bronocice wagon pot and wool/wheel word-clock (`funnelbeaker` at `bronocice`), the
  wheel at Uruk (`invention-of-the-wheel`), guest-host oaths and bronze feasts (`bronze-age`), Usatovo's steppe
  patrons and village potters (`cucuteni-trypillia` at `usatovo`), Yamnaya wagon dwellers in the Samara Valley
  (`yamnaya` at `lopatino`), Afanasievo and the Tocharians (`afanasievo` at `river-kuyum`), Yamnaya kurgans on the
  Danube (`yamnaya` at `ketegyhaza`), Corded Ware (`corded-ware` at `esperstedt`), Bell Beaker (`bell-beaker` at
  `amesbury`), the Volga–Don steppe horse postscript (`horse-domestication@1`), Sintashta spoked-wheel chariots
  (`sintashta` at `stepnoe`), Andronovo and the Eurasian bridge (`andronovo` at `kytmanovo`), the Hittites as the
  oldest written Indo-European (`hittites`), Mitanni's Vedic gods and Kikkuli (`mitanni`), Mycenaean chariots and
  Linear B (`mycenaean-greece`), and Iron Age Scythian cavalry (`scythia`). Cards (all already narrated): The first
  milk, Extractive metallurgy and smelting, Cucuteni–Trypillia culture, Invention of the wheel, The Bronze Age and
  bronze metallurgy, Yamnaya culture, Afanasievo culture, Corded Ware culture, Bell Beaker culture, Domestication of
  the horse, Sintashta culture, Andronovo culture, Hittites, and Mycenaean Greece.
- **Voices:** title and closing line in the main narrator voice (`ELEVENLABS_VOICE_ID`); synopsis and all 20 notes
  in the author voice (`ELEVENLABS_AUTHOR_VOICE_ID`). All 14 cards already had narration.
- **Pictures:** 35 Commons photos (free licences) in `public/images/books/horse-wheel-language/<stop n>-<k>.webp`,
  verified on contact sheets, none repeating the cards' own pictures. Cover from Rob
  (`public/images/books/horse-wheel-language.webp`, credited to Princeton University Press).
- **Music:** "Path Through The Mountains" (Scott Buckley, CC BY 4.0, 5:21), under its own key
  `music/tours/horse-wheel-language-v1.mp3`.
- **Notes are drafts** written from the book's published summaries and chapters: Rob checks each against the book
  and adds chapters. Points to check in particular: whether to keep the post-2007 ancient DNA updates in the Corded
  Ware (stop 19) and Volga–Don steppe horse (stop 23) notes, and how much weight Anthony gives Bell Beaker (stop 21)
  versus Danube Yamnaya and Corded Ware for the spread of Celtic and Italic.

## Fifth book: *Who We Are and How We Got Here* (David Reich, 2018)

Built 28 Nov 2026 (tour id `who-we-are`). *Who We Are and How We Got Here: Ancient DNA and the New Science of the
Human Past*, Oxford University Press / Pantheon Books, 2018. Uses the atlas's existing items across all five
categories (`species`, `culture`, `civilization`, `city`, `event`), with both `dna: "y"` and `paleo: true` switched
on for the tour so viewers can watch Ice Age coastlines, land bridges and the ancient DNA layer (built from Reich's
own AADR dataset) unfold across the globe.

- **38 stops, 23 book stops and 15 cards**, oldest first, covering the book's three parts across every inhabited
  continent: the oldest human DNA at Sima de los Huesos (`neanderthal@1`), the whole-genome mosaic versus
  Mitochondrial Eve at Jebel Irhoud (`homo-sapiens@1`, `modern-humans-emerge`), the discovery of the Denisovans
  and super-archaic admixture at Denisova Cave (`denisovan@1`), Denisovan DNA in Sahul and Oceania
  (`sahul-seafaring`), Neanderthal interbreeding and X-chromosome Neanderthal deserts from Vindija Cave
  (`archaic-human-admixture@1`), the recombination stopwatch at Ust'-Ishim and recent hybrid ancestry at Peștera cu
  Oase (`homo-sapiens@9`), the early East Asian branch at Tianyuan Cave (`homo-sapiens@10`), Sunghir, Mal'ta and the
  Ancient North Eurasian ghost population (`gravettian@1`), Beringia and Amazonia's "Population Y"
  (`peopling-of-the-americas`), Europe's post-glacial Villabruna/Cheddar Man turnover (`homo-sapiens@34`), the
  petrous-bone breakthrough, Natufians and Basal Eurasians (`natufian@1`), the Anzick Clovis genome (`clovis@4`),
  Iwo Eleru and Africa's deep hunter-gatherer structure (`homo-sapiens@32`), Kennewick Man and Indigenous
  engagement (`homo-sapiens@42`), the Anatolian farmer expansion into Europe (`linear-pottery` at `bylany`), China's
  Yellow and Yangtze farming heartlands and Jōmon isolation (`yangshao@2`), the Yamnaya steppe migration
  (`yamnaya` at `lopatino`), Shum Laka and the Bantu and pastoralist remaking of Africa (`bantu-farmers@1`), the
  75% steppe turnover in Corded Ware (`corded-ware` at `esperstedt`), the Indus Valley and Ancestral South Indians
  (`harappa`), the 90% Bell Beaker replacement in Stonehenge Britain and Bronze Age Y-chromosome inequality in
  Iberia (`bell-beaker` at `amesbury`), Andronovo steppe migrations, Ancestral North Indians and caste endogamy
  (`andronovo` at `kytmanovo`), and the first Lapita voyagers at Teouma in Vanuatu (`lapita@2`). Cards (all already
  narrated): Emergence of anatomically modern humans, Denisovans, Archaic admixture with Neanderthals and
  Denisovans, Gravettian, Peopling of the Americas, Natufian, Clovis, Linear Pottery (LBK), Yamnaya culture, Early
  Bantu-speaking farmers, Corded Ware culture, Harappa, Bell Beaker culture, Andronovo culture, and Lapita culture.
- **Voices:** title and closing line in the main narrator voice (`ELEVENLABS_VOICE_ID`); synopsis and all 23 notes
  in the author voice (`ELEVENLABS_AUTHOR_VOICE_ID`). All 15 cards already had narration.
- **Pictures:** 46 Commons photos (free licences) in `public/images/books/who-we-are/<stop n>-<k>.webp`, none
  repeating the cards' own pictures. Cover from Rob (`public/images/books/who-we-are.webp`, credited to Oxford
  University Press).
- **Music:** "Passage Of Time" (Scott Buckley, CC BY 4.0), under its own key `music/tours/who-we-are-v1.mp3`.
- **Notes are drafts** written from the book's published summaries and chapters: Rob checks each against the book
  and adds chapters. Points to check in particular: how much weight Reich gives Iwo Eleru alongside Mota and
  southern African foragers in Chapter 9, whether he discusses Cheddar Man by name alongside the Villabruna cluster
  in Chapter 5, and the exact phrasing around "Population Y" in Chapter 7 and Yellow/Yangtze farming ghost
  populations in Chapter 8.


