import type { Category, ExtraImage } from "../types";
import type { DnaColour } from "../dna/haplogroups";
/** Every event id, oldest first; written by `npm run data:build` (scripts/build-data.ts). */
import EVENT_IDS from "./event-ids.json";

/**
 * Guided tours: the globe plays forward and stops at each entity in turn, turning to it and opening
 * its card. A stop lands on `year` if given, else the entity's best year (an event's `year`).
 * `hold` is how long the card stays up, in seconds (default: from the length of its description).
 * `layers`: the categories shown during the tour (default: all); the viewer's own come back after.
 * `dna`: show the ancient DNA layer during the tour, coloured by "y", "mt" or "plain".
 * `paleo`: show the coastlines and ice sheets of the time during the tour (map/paleo.ts).
 * `music`: background track, a bucket key (music/tours/<id>-v<n>.mp3; set by `npm run audio:music`).
 * `announcement`: the title card's voice-over, reading announcementText (narration/tours/<id>-v<n>.mp3;
 * set by `npm run audio:narrate -- --announce <id>`; `text_hash` is that text's fingerprint when recorded).
 * `closing`: a line or two for the end card, after the last stop; `closingNarration` reads it in the epilogue
 * (narration/tours/<id>-closing-v<n>.mp3; `npm run audio:narrate -- --closing <id>|all`).
 * Stops run oldest first. src/tours/tours.test.ts checks every stop lands on something visible.
 *
 * Book tours (docs/book-tours.md): `book` names the book, `synopsis` is shown (and `synopsisNarration` read)
 * on the title card in place of the blurb. A stop with a `note` is a book stop: the globe turns to its
 * entity (and `site`) at its year, and the note (what the book makes of that place) takes the card's
 * place, read aloud, with its pictures; the entity's own card is not opened. Book stops and ordinary stops
 * mix freely, in date order, and play alike. A note belongs to the stop, so cards read the same in every
 * tour. `draft`: the notes are not yet checked against the book.
 */
export interface TourStop {
  entity: string;
  year?: number;
  site?: string;
  hold?: number;
  note?: BookNote;
}

export interface BookNote {
  text: string;
  /** The stop's name, if not its site's label (or, without a site, the entity's name). */
  title?: string;
  /** Where the book says it, e.g. "Chapter 7"; left out until checked against the book. */
  chapter?: string;
  /** A deep dive's interlude: what sort it is (Thread, Transition, Place, Object, Compare), shown as its eyebrow. */
  kind?: string;
  narration?: { src: string; credit: string; text_hash: string };
  /**
   * Pictures of the place, after the book's cover, taking turns while the note is read (`at` as for
   * `extra_images`; else spread evenly). public/images/books/<tour id>/<stop n>-<k>.webp.
   */
  images?: ExtraImage[];
}

export interface Book {
  title: string;
  author: string;
  year: number;
  publisher: string;
  /** A page about the book (the publisher's, or its Wikipedia article). */
  link: string;
  /** The front cover (public/images/books/<id>.webp, 600 px wide): the tour's picture on the Tours page, menu and title card. */
  cover?: { url: string; credit: string };
}

export interface Tour {
  id: string;
  title: string;
  blurb: string;
  layers?: Category[];
  /** Turn the ancient DNA layer on for the tour, coloured this way (the viewer's own setting comes back after). */
  dna?: DnaColour;
  /** Turn the coastlines and ice sheets of the time on for the tour (the viewer's own setting comes back after). */
  paleo?: true;
  music?: { src: string; credit: string };
  announcement?: { src: string; credit: string; text_hash: string };
  closing?: string;
  closingNarration?: { src: string; credit: string; text_hash: string };
  book?: Book;
  synopsis?: string;
  synopsisNarration?: { src: string; credit: string; text_hash: string };
  /**
   * A deep dive (docs/deep-dives.md): one topic told stop by stop (e.g. Ancient Egypt, one stop per
   * civilization), with our own interludes between the cards. Interludes are stops with a `note`, as in
   * a book tour, but written by us (`note.kind` says what sort) and read in their own voice.
   */
  deepDive?: true;
  draft?: true;
  stops: TourStop[];
}

/** What the title card's announcement says: the tour's title (the blurb is only shown). */
export const announcementText = (t: Pick<Tour, "title">) => (t.title.endsWith(".") ? t.title : `${t.title}.`);

/** Played at the end of every tour, straight after the closing line is read; the music fades away under it. */
export const OUTRO = "music/tours/outro-v1.mp3";

export const TOURS: Tour[] = [
  {
    id: "events-and-inventions",
    title: "Events and inventions",
    closing: "None of these was a single moment. Each was learned, taught and handed on by people whose names we will never know, over more than a hundred thousand generations.",
    blurb: "From the first stone tools to paper: the breakthroughs that shaped the human story.",
    music: { src: "music/tours/events-and-inventions-v1.mp3", credit: "Music: \"Adrift Among Infinite Stars\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    announcement: { src: "narration/tours/events-and-inventions-v4.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "11a7f7e233" },
    closingNarration: { src: "narration/tours/events-and-inventions-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "8964ee6826" },
    // Every event, so a new one joins the tour with the next data build.
    stops: EVENT_IDS.map((entity) => ({ entity })),
  },
  {
    id: "human-evolution",
    title: "Human evolution",
    closing: "For most of this story, several kinds of human shared the Earth. Today only one of them is left to look back on the others.",
    blurb: "Seven million years of our family tree: the first upright apes, the first toolmakers, and the many kinds of human who shared the world with ours.",
    layers: ["species", "event"],
    music: { src: "music/tours/human-evolution-v2.mp3", credit: "Music: \"Apeman Suite\" by Paul Lawler" },
    announcement: { src: "narration/tours/human-evolution-v4.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "c754f74f96" },
    closingNarration: { src: "narration/tours/human-evolution-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "1b16a01764" },
    stops: [
      { entity: "sahelanthropus", year: -6_999_999, site: "sahelanthropus@1" },
      { entity: "ardipithecus-ramidus", year: -4_399_999, site: "ardipithecus-ramidus@1" },
      { entity: "laetoli-footprints" },
      { entity: "australopithecus-afarensis", year: -3_199_999, site: "australopithecus-afarensis@3" },
      { entity: "homo-habilis", year: -2_299_999, site: "homo-habilis@3" },
      { entity: "paranthropus-boisei", year: -1_899_999, site: "paranthropus-boisei@2" },
      { entity: "homo-erectus", year: -1_799_999, site: "homo-erectus@1" },
      { entity: "control-of-fire" },
      { entity: "homo-antecessor", year: -849_999, site: "homo-antecessor@1" },
      { entity: "homo-heidelbergensis", year: -599_999, site: "homo-heidelbergensis@2" },
      { entity: "neanderthal", year: -429_999, site: "neanderthal@1" },
      { entity: "homo-sapiens", year: -309_999, site: "homo-sapiens@1" },
      { entity: "homo-naledi", year: -289_999, site: "homo-naledi@1" },
      { entity: "denisovan", year: -159_999, site: "denisovan@1" },
      { entity: "homo-floresiensis", year: -79_999, site: "homo-floresiensis@1" },
      { entity: "archaic-human-admixture" },
      { entity: "peopling-of-the-americas" },
    ],
  },
  {
    id: "out-of-africa",
    title: "Out of Africa",
    closing: "No one set out to cross the world; each generation only moved to the next valley, the next coast, the next horizon. Yet step by step, one African species found a way to live in every corner of the Earth.",
    blurb: "How our ancestors left Africa and reached every continent, from the first steps into Asia to the peopling of the Americas.",
    layers: ["species", "culture", "event"],
    music: { src: "music/tours/out-of-africa-v2.mp3", credit: "Music: \"Apeman Suite\" by Paul Lawler" },
    announcement: { src: "narration/tours/out-of-africa-v3.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "cce3d2ec85" },
    closingNarration: { src: "narration/tours/out-of-africa-closing-v2.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "21aed7481a" },
    stops: [
      { entity: "out-of-africa-dmanisi" },
      { entity: "homo-sapiens", year: -309_999, site: "homo-sapiens@1" },
      { entity: "symbolic-culture" },
      { entity: "sahul-seafaring" },
      { entity: "archaic-human-admixture" },
      { entity: "figurative-cave-art" },
      { entity: "aurignacian", year: -39_999, site: "aurignacian@1" },
      { entity: "peopling-of-the-americas" },
      { entity: "clovis", year: -10_999, site: "clovis@4" },
    ],
  },
  {
    id: "ice-age-artists",
    title: "Ice Age artists and toolmakers",
    closing: "Their hands are still on the cave walls. Across forty thousand years and more, they are still telling us they were here.",
    blurb: "From the first sharp flakes of stone to the painted caves of the Ice Age: how our ancestors learned to make tools, ornaments, music and art.",
    layers: ["culture", "event"],
    music: { src: "music/tours/ice-age-artists-v1.mp3", credit: "Music: \"Adrift Among Infinite Stars\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    announcement: { src: "narration/tours/ice-age-artists-v4.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "086e08cb08" },
    closingNarration: { src: "narration/tours/ice-age-artists-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "e27fb66e5f" },
    stops: [
      { entity: "lomekwian-tools" },
      { entity: "oldowan-tools" },
      { entity: "acheulean-handaxes" },
      { entity: "kalambo-falls-wood" },
      { entity: "schoningen-spears" },
      { entity: "middle-stone-age", year: -149_999, site: "middle-stone-age@3" },
      { entity: "earliest-burials" },
      { entity: "levallois-mousterian", year: -89_999, site: "levallois-mousterian@r:pech-de-l-aze-iv-i-ii" },
      { entity: "symbolic-culture" },
      { entity: "figurative-cave-art" },
      { entity: "chatelperronian", year: -40_999, site: "chatelperronian@r:grotte-des-fees-chatelperron-grotte-effondree" },
      { entity: "aurora-laschamp" },
      { entity: "aurignacian", year: -39_999, site: "aurignacian@1" },
      { entity: "earliest-musical-instruments" },
      { entity: "gravettian", year: -27_999, site: "gravettian@5" },
      { entity: "solutrean", year: -18_999, site: "solutrean@2" },
      { entity: "first-pottery" },
      { entity: "magdalenian", year: -12_999, site: "magdalenian@1" },
    ],
  },
  {
    id: "civilizations",
    title: "Rise and fall of civilizations",
    closing: "Every empire on this map fell. What outlasted them were the things they shared: writing, roads, laws, ideas and stories.",
    blurb: "From the first cities of Sumer to the Roman Empire: how the great civilizations of the ancient world rose, flourished and fell.",
    layers: ["civilization", "city", "event"],
    music: { src: "music/tours/civilizations-v1.mp3", credit: "Music: \"Adrift Among Infinite Stars\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    announcement: { src: "narration/tours/civilizations-v3.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "eacdbe73ce" },
    closingNarration: { src: "narration/tours/civilizations-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "0e830f7708" },
    stops: [
      { entity: "sumerian-city-states", year: -2_899 },
      { entity: "great-pyramid" },
      { entity: "indus-cities" },
      { entity: "akkadian-empire", year: -2_249 },
      { entity: "code-of-hammurabi" },
      { entity: "minoan-civilization", year: -1_499 },
      { entity: "new-kingdom-of-egypt", year: -1_349 },
      { entity: "hittites", year: -1_299 },
      { entity: "yinxu", year: -1_199 },
      { entity: "sea-peoples" },
      { entity: "phoenicia", year: -899 },
      { entity: "neo-assyrian-empire", year: -699 },
      { entity: "olmec-civilization", year: -599 },
      { entity: "achaemenid-empire", year: -499 },
      { entity: "greek-city-states", year: -449 },
      { entity: "macedonian-empire", year: -329 },
      { entity: "maurya-empire", year: -249 },
      { entity: "qin-dynasty", year: -209 },
      { entity: "han-dynasty", year: -99 },
      { entity: "caesars-comet" },
      { entity: "roman-empire", year: -9 },
    ],
  },
  {
    id: "steppe-migration",
    title: "Out of the steppe",
    closing: "Within two thousand years, the descendants of the steppe herders had reached from Ireland to India. Their languages still carry the traces, and so do our genomes.",
    blurb: "How herders from the grasslands north of the Black Sea spread across Europe and Asia, traced in their graves and their ancient DNA.",
    layers: ["culture", "event"],
    dna: "y",
    announcement: { src: "narration/tours/steppe-migration-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "accd7da6dd" },
    closingNarration: { src: "narration/tours/steppe-migration-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "2e073949b3" },
    music: { src: "music/tours/steppe-migration-v2.mp3", credit: "Music: \"good-dungeon-music\" (credit to confirm)" },
    stops: [
      { entity: "invention-of-the-wheel" },
      { entity: "yamnaya", year: -2_999, site: "yamnaya@x:lopatino" },
      { entity: "afanasievo", year: -2_979, site: "afanasievo@x:river-kuyum" },
      { entity: "corded-ware", year: -2_499, site: "corded-ware@x:esperstedt" },
      { entity: "bell-beaker", year: -2_299, site: "bell-beaker@x:amesbury" },
      { entity: "unetice", year: -1_999, site: "unetice@x:esperstedt" },
      { entity: "sintashta", year: -1_949, site: "sintashta@x:bulanovo" },
      { entity: "andronovo", year: -1_599, site: "andronovo@x:kytmanovo" },
    ],
  },
  {
    id: "domestication",
    title: "Taming the wild",
    closing: "Farming was invented again and again, on almost every continent. Nearly everything we eat today was first grown or herded by the people of these few places.",
    blurb: "How people in many parts of the world, each on their own, turned wild plants and animals into crops and herds, from the first dogs to the chicken.",
    layers: ["culture", "event"],
    announcement: { src: "narration/tours/domestication-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "3a87d8574b" },
    closingNarration: { src: "narration/tours/domestication-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "97d12fd67f" },
    music: { src: "music/tours/domestication-v3.mp3", credit: "Music: \"Expedition\" by Alex-Productions (onsound.eu), CC BY 3.0" },
    stops: [
      { entity: "dog-domestication" },
      { entity: "birth-of-agriculture" },
      { entity: "cattle-and-pigs" },
      { entity: "maize-and-squash" },
      { entity: "rice-and-millet" },
      { entity: "new-guinea-farming" },
      { entity: "dairying" },
      { entity: "andean-domestication" },
      { entity: "linear-pottery", year: -5_299, site: "linear-pottery@x:bylany" },
      { entity: "sorghum-and-millet" },
      { entity: "bantu-farmers", year: -2_499, site: "bantu-farmers@1" },
      { entity: "horse-domestication" },
      { entity: "chicken-domestication" },
      { entity: "lapita", year: -1_399, site: "lapita@1" },
    ],
  },
  {
    id: "words-and-ideas",
    title: "Words, numbers and ideas",
    closing: "Spoken words vanish on the breath. Written down, they let the dead speak to the living across thousands of years.",
    blurb: "From the first carved signs and clay tablets to the alphabet, written laws, coinage and paper: how humans learned to store and share thought across time.",
    layers: ["culture", "civilization", "city", "event"],
    announcement: { src: "narration/tours/words-and-ideas-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "11ed7e8232" },
    closingNarration: { src: "narration/tours/words-and-ideas-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "23cee7acf7" },
    music: { src: "music/tours/words-and-ideas-v1.mp3", credit: "Music: \"Adrift Among Infinite Stars\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    stops: [
      { entity: "symbolic-culture" },
      { entity: "earliest-musical-instruments" },
      { entity: "gobekli-tepe" },
      { entity: "sumerian-city-states", year: -3_349 },
      { entity: "development-of-writing" },
      { entity: "ur", year: -2_599 },
      { entity: "indus-cities" },
      { entity: "alphabetic-script" },
      { entity: "code-of-hammurabi" },
      { entity: "yinxu", year: -1_199 },
      { entity: "phoenicia", year: -899 },
      { entity: "eclipse-assyrian" },
      { entity: "minted-coinage" },
      { entity: "greek-city-states", year: -449 },
      { entity: "papermaking" },
      { entity: "hipparchus-nova" },
    ],
  },
  {
    id: "wheels-sails-and-metals",
    title: "Wheels, sails and metals",
    closing: "Every tool changed the reach of human hands. With wheel, sail and furnace, distant peoples became neighbours.",
    blurb: "From the first sea crossings and copper furnaces to bronze, chariots, iron and maritime trade: the technologies and networks that bound the ancient world together.",
    layers: ["culture", "civilization", "event"],
    announcement: { src: "narration/tours/wheels-sails-and-metals-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "e9f27b3ecf" },
    closingNarration: { src: "narration/tours/wheels-sails-and-metals-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "5ba7edfd95" },
    music: { src: "music/tours/wheels-sails-and-metals-v1.mp3", credit: "Music: \"Adrift Among Infinite Stars\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    stops: [
      { entity: "sahul-seafaring" },
      { entity: "first-pottery" },
      { entity: "copper-smelting" },
      { entity: "cucuteni-trypillia", year: -4_299, site: "cucuteni-trypillia@x:scanteia" },
      { entity: "invention-of-the-wheel" },
      { entity: "bronze-age" },
      { entity: "great-pyramid" },
      { entity: "horse-domestication" },
      { entity: "sintashta", year: -1_949, site: "sintashta@x:bulanovo" },
      { entity: "minoan-civilization", year: -1_499 },
      { entity: "lapita", year: -1_399, site: "lapita@1" },
      { entity: "iron-age" },
      { entity: "sea-peoples" },
      { entity: "carthage", year: -269 },
    ],
  },
  {
    id: "first-americans",
    title: "The first Americans",
    closing: "They came from Asia over land that is now sea. Cut off from the rest of the world, their descendants invented farming, cities and writing all over again.",
    blurb: "From the first footprints in North America to the cities of Mesoamerica: how the peoples of two continents, cut off from the rest of the world, found their own way to farming, monuments and writing.",
    layers: ["culture", "civilization", "event"],
    paleo: true,
    music: { src: "music/tours/first-americans-v1.mp3", credit: "Music: \"Memories Of Stone\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    announcement: { src: "narration/tours/first-americans-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "1db51fda15" },
    closingNarration: { src: "narration/tours/first-americans-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "a58ba22355" },
    stops: [
      { entity: "peopling-of-the-americas" },
      { entity: "clovis", year: -11_050, site: "clovis@4" },
      { entity: "quaternary-megafauna-extinction", site: "quaternary-megafauna-extinction@1" },
      { entity: "maize-and-squash" },
      { entity: "andean-domestication" },
      { entity: "chinchorro-mummies" },
      { entity: "caral-supe" },
      { entity: "poverty-point" },
      { entity: "olmec-civilization", year: -599 },
      { entity: "zapotec-civilization", year: -299 },
      { entity: "mayan-city-states", year: -99 },
      { entity: "teotihuacan", year: -9 },
    ],
  },
  {
    id: "when-the-ice-melted",
    title: "When the ice melted",
    closing: "In ten thousand years the ice sheets melted and the sea rose more than a hundred metres. The shores where Ice Age people lived now lie far under the waves.",
    blurb: "From the coldest days of the last Ice Age to the coasts of today: how people lived through the great warming, as the ice sheets melted, forests spread and the rising sea drowned whole landscapes.",
    layers: ["culture", "city", "event"],
    paleo: true,
    music: { src: "music/tours/when-the-ice-melted-v1.mp3", credit: "Music: \"Permafrost\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    announcement: { src: "narration/tours/when-the-ice-melted-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "c75d236edf" },
    closingNarration: { src: "narration/tours/when-the-ice-melted-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "2a2d812d57" },
    stops: [
      { entity: "first-pottery" },
      { entity: "epigravettian", year: -16_999, site: "epigravettian@r:paglicci" },
      { entity: "magdalenian", year: -13_999, site: "magdalenian@4" },
      { entity: "dog-domestication" },
      { entity: "natufian", year: -11_999, site: "natufian@4" },
      { entity: "azilian", year: -9_999, site: "azilian@x:miron" },
      { entity: "vela-supernova" },
      { entity: "gobekli-tepe" },
      { entity: "maglemosian", year: -8_899, site: "maglemosian@x:starr-carr" },
      { entity: "jericho", year: -8_299 },
      { entity: "catalhoyuk", year: -7_099 },
      { entity: "capsian", year: -6_999, site: "capsian@x:el-mekta" },
      { entity: "ertebolle", year: -4_499, site: "ertebolle@x:erteb-lle" },
    ],
  },
  {
    id: "first-cities",
    title: "The first cities",
    closing: "From a stone tower at Jericho to the walls of Babylon took eight thousand years. Today more than half of all people live in cities.",
    blurb: "From the first walled town at Jericho to Babylon, the greatest city of the ancient world: how people first came to live together in their thousands, and what they built, wrote and worshipped there.",
    layers: ["culture", "civilization", "city", "event"],
    announcement: { src: "narration/tours/first-cities-v2.mp3", credit: "AI-generated narration", text_hash: "94ba2be449" },
    closingNarration: { src: "narration/tours/first-cities-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "76ed387ee8" },
    music: { src: "music/tours/first-cities-v2.mp3", credit: "Music: \"Memories Of Stone\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    stops: [
      { entity: "jericho", year: -8_499 },
      { entity: "catalhoyuk", year: -6_999 },
      { entity: "uruk", year: -3_099 },
      { entity: "memphis", year: -2_999 },
      { entity: "ur", year: -2_599 },
      { entity: "mohenjo-daro", year: -2_499 },
      { entity: "harappa", year: -2_399 },
      { entity: "knossos", year: -1_699 },
      { entity: "yinxu", year: -1_199 },
      { entity: "babylon", year: -599 },
    ],
  },
  {
    id: "in-the-sky",
    title: "In the sky",
    closing: "Languages, empires and even coastlines have changed beyond recognition, yet we still look up at the same sky, and wonder at the same lights in the dark.",
    blurb: "From exploding stars that dusted the ocean floor to comets, eclipses and northern lights written down in clay and stone: what our ancestors saw when they looked up.",
    music: { src: "music/tours/in-the-sky-v1.mp3", credit: "Music: \"Adrift Among Infinite Stars\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    announcement: { src: "narration/tours/in-the-sky-v2.mp3", credit: "AI-generated narration", text_hash: "704509048a" },
    closingNarration: { src: "narration/tours/in-the-sky-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "78cc3972b0" },
    stops: [
      { entity: "supernovae-late-miocene" },
      { entity: "supernovae-pliocene" },
      { entity: "geminga-supernova" },
      { entity: "aurora-laschamp" },
      { entity: "vela-supernova" },
      { entity: "miyake-7176-bce" },
      { entity: "hale-bopp-2215-bce" },
      { entity: "eclipse-mursili" },
      { entity: "eclipse-assyrian" },
      { entity: "eclipse-thales" },
      { entity: "halley-240-bce" },
      { entity: "hipparchus-nova" },
      { entity: "caesars-comet" },
      { entity: "jupiter-venus-2-bce" },
    ],
  },
  {
    id: "kindred",
    title: "Kindred",
    book: {
      title: "Kindred: Neanderthal Life, Love, Death and Art",
      author: "Rebecca Wragg Sykes",
      year: 2020,
      publisher: "Bloomsbury Sigma",
      link: "https://en.wikipedia.org/wiki/Kindred:_Neanderthal_Life,_Love,_Death_and_Art",
      cover: { url: "/images/books/kindred.webp", credit: "Cover © Bloomsbury Sigma" },
    },
    blurb: "Rebecca Wragg Sykes's portrait of the Neanderthals, told through the places where the evidence was found, from their earliest days to their last.",
    synopsis: "For over a century Neanderthals stood for the brutish cave man. In Kindred, archaeologist Rebecca Wragg Sykes pulls together a generation of new evidence to show a very different people. Across some 350,000 years, from Wales to the borders of China, they made sophisticated tools from stone, wood and birch tar, hunted everything from mammoths to seabirds, cared for the injured, handled their dead, and met and had children with our own ancestors. This tour visits the places where that evidence was found, from their earliest days to their last.",
    closing: "Not brutes and not a failed version of us: in Kindred, Neanderthals are another way of being human, and in our DNA part of them came along.",
    // Book stops (with a note) and the atlas's own cards, mixed in date order. Notes drafted from reviews and the
    // published evidence (docs/book-tours.md); Rob checks each against the book.
    synopsisNarration: { src: "narration/books/kindred/synopsis-v1.mp3", credit: "AI-generated narration", text_hash: "7ff691a095" },
    announcement: { src: "narration/tours/kindred-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "61fbdc978a" },
    music: { src: "music/tours/kindred-v1.mp3", credit: "Music: \"Hiraeth\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    closingNarration: { src: "narration/tours/kindred-closing-v1.mp3", credit: "AI-generated narration", text_hash: "83476b7474" },
    stops: [
      {
        entity: "neanderthal",
        year: -429_999,
        site: "neanderthal@1",
        note: { text: "At the bottom of a deep shaft in the Atapuerca hills lie the bones of at least twenty-eight people from about 430,000 years ago, the earliest known on the Neanderthal line. Their DNA links them to Neanderthals. How so many ended up there, and whether they were placed there on purpose, is still argued over.", narration: { src: "narration/books/kindred/stop-1-v1.mp3", credit: "AI-generated narration", text_hash: "22b26160b3" }, images: [{ url: "/images/books/kindred/1-1.webp", credit: "Dorieo, CC BY-SA 4.0, via Wikimedia Commons", caption: "Cast of a skull from the Sima de los Huesos, one of at least 28 people found at the bottom of the shaft", source: "https://commons.wikimedia.org/wiki/File:Réplicas_de_cráneo_adulto_(Agamenón)._Sima_de_los_Huesos.jpg" }, { url: "/images/books/kindred/1-2.webp", credit: "Nohemi Sala et al. (PLoS ONE 2015), CC BY 4.0, via Wikimedia Commons", caption: "Cranium 17 from the Sima de los Huesos, with two matching fractures over the left eye", source: "https://commons.wikimedia.org/wiki/File:Sima_de_los_Huesos_-_Cranium_17.png" }, { url: "/images/books/kindred/1-3.webp", credit: "Dorieo, CC BY-SA 4.0, via Wikimedia Commons", caption: "Cast of an adult man's pelvis from the Sima de los Huesos, found in 1994", source: "https://commons.wikimedia.org/wiki/File:Pelvis_masculina_(Elvis)._Sima_de_los_Huesos.jpg" }] },
      },
      { entity: "neanderthal", year: -429_999, site: "neanderthal@1" },
      {
        entity: "schoningen-spears",
        note: { text: "Wragg Sykes argues that the stone tools that survive show only part of what Neanderthals made. Most of what they made was wood, and has rotted away. Schöningen is the rare exception: spruce and pine spears some 300,000 years old, shaped and balanced for hunting horses by a lakeshore.", title: "Schöningen", narration: { src: "narration/books/kindred/stop-2-v1.mp3", credit: "AI-generated narration", text_hash: "65229ba9ac" }, images: [{ url: "/images/books/kindred/2-1.webp", credit: "P. Pfarr (Lower Saxony State Office for Heritage), CC BY-SA 3.0 de, via Wikimedia Commons", caption: "Excavator Hartmut Thieme explaining Spear VI, still lying where it was found at Schöningen", source: "https://commons.wikimedia.org/wiki/File:Schöningen_Speer_VI_©_P._Pfarr_NLD.jpg" }, { url: "/images/books/kindred/2-2.webp", credit: "Matthias Vogel, Jens Lehmann and Dirk Leder, CC BY 4.0, via Wikimedia Commons", caption: "Pointed split pieces of wood from Schöningen, with close-ups of their worked tips", source: "https://commons.wikimedia.org/wiki/File:Schöningen_pointed_split_woods_Lower_Palaeolithic.jpg" }] },
      },
      { entity: "schoningen-spears" },
      {
        entity: "neanderthal",
        year: -129_999,
        site: "neanderthal@2",
        note: { text: "Krapina has hundreds of Neanderthal bones from about 130,000 years ago, more than any other site, many with cut marks. The book takes cannibalism seriously but asks the reader to weigh other readings, including the care of the dead. Eight white-tailed eagle talons from the site, cut and polished, may have been worn as jewellery.", narration: { src: "narration/books/kindred/stop-3-v1.mp3", credit: "AI-generated narration", text_hash: "9b36f097a3" }, images: [{ url: "/images/books/kindred/3-1.webp", credit: "Luka Mjeda (Radovčić et al., PLoS ONE 2015), CC BY 4.0, via Wikimedia Commons", caption: "White-tailed eagle talons from Krapina, about 130,000 years old, with cut marks that suggest they were worn", source: "https://commons.wikimedia.org/wiki/File:Neandertal_Jewelry_(from_PLoS).jpg" }, { url: "/images/books/kindred/3-2.webp", credit: "Divna Jaksic, public domain, via Wikimedia Commons", caption: "Models of Neanderthals at the Hušnjakovo find site in Krapina, Croatia", source: "https://commons.wikimedia.org/wiki/File:Krapina_-_Hušnjakovo_01.jpg" }] },
      },
      {
        entity: "levallois-mousterian",
        year: -109_999,
        site: "levallois-mousterian@r:cueva-de-los-aviones",
        note: { text: "On the coast near Cartagena, Neanderthals collected seashells about 115,000 years ago, pierced some and coloured them with red and yellow pigments. If the dates hold, these ornaments are older than any known from our own species in Europe, a strong sign that the urge to adorn was not ours alone.", narration: { src: "narration/books/kindred/stop-4-v1.mp3", credit: "AI-generated narration", text_hash: "b0ab8a28e8" }, images: [{ url: "/images/books/kindred/4-1.webp", credit: "P4K1T0, CC BY-SA 3.0, via Wikimedia Commons", caption: "Cueva de los Aviones, a sea cave under the Fuerte de Navidad in the bay of Cartagena, Spain", source: "https://commons.wikimedia.org/wiki/File:Cueva_de_los_Aviones.JPG" }] },
      },
      { entity: "levallois-mousterian", year: -109_999, site: "levallois-mousterian@r:cueva-de-los-aviones" },
      {
        entity: "earliest-burials",
        site: "earliest-burials@1",
        note: { text: "Some of the oldest graves anywhere are here, on Mount Carmel and near Nazareth, where early modern humans buried their dead at Skhul and Qafzeh around 100,000 years ago, with antlers, a boar's jaw and red ochre. Neanderthals lived in the same hills, at Tabun and later Kebara. Wragg Sykes looks at the many ways Neanderthals treated their own dead, from cut-marked bones to graves like those at La Chapelle and Shanidar, and at how hard a burial is to prove.", narration: { src: "narration/books/kindred/stop-5-v2.mp3", credit: "AI-generated narration", text_hash: "f05d81ee1e" }, images: [{ url: "/images/books/kindred/burials-1.webp", credit: "Rama, CC BY-SA 3.0 fr, via Wikimedia Commons", caption: "Cast of the Skhul 5 skull, an early modern human buried on Mount Carmel with a boar's jaw", source: "https://commons.wikimedia.org/wiki/File:Skhul_5_cast,_norma_frontalis.jpg" }, { url: "/images/books/kindred/burials-2.webp", credit: "Velatrix, CC0, via Wikimedia Commons", caption: "Cast of the Qafzeh 6 skull, from the burials at Qafzeh Cave near Nazareth (Natural History Museum, London)", source: "https://commons.wikimedia.org/wiki/File:Qafzeh_6_cast.jpg" }, { url: "/images/books/kindred/burials-3.webp", credit: "R Yeshurun, CC BY-SA 3.0, via Wikimedia Commons", caption: "The Nahal Me'arot cliff on Mount Carmel, with the Tabun, Jamal and el-Wad caves, where Neanderthals lived", source: "https://commons.wikimedia.org/wiki/File:Tabun-jamal-elWad_caves.jpg" }] },
      },
      { entity: "earliest-burials", site: "earliest-burials@1" },
      {
        entity: "neanderthal",
        year: -69_999,
        site: "neanderthal@21",
        note: { text: "Shanidar 1 lived for years with a crushed eye socket, a withered arm and a damaged leg, which he could hardly have survived without help. Shanidar is also the cave of the \"flower burial\", now in doubt: the pollen may have been brought in by burrowing animals or bees. Wragg Sykes uses such cases to show how the record of injuries and care has been read and reread.", narration: { src: "narration/books/kindred/stop-5-v1.mp3", credit: "AI-generated narration", text_hash: "5deea95c37" }, images: [{ url: "/images/books/kindred/5-1.webp", credit: "JosephV at English Wikipedia, CC BY-SA 3.0, via Wikimedia Commons", caption: "Shanidar Cave in the Zagros Mountains of Iraqi Kurdistan, with two people crouching at its mouth for scale", source: "https://commons.wikimedia.org/wiki/File:Erbil_governorate_shanidar_cave.jpg" }, { url: "/images/books/kindred/5-2.webp", credit: "Khoshhat, CC BY-SA 4.0, via Wikimedia Commons", caption: "Shanidar Cave on Bradost Mountain, Erbil Governorate", source: "https://commons.wikimedia.org/wiki/File:Shanidar_Cave1.jpg" }] },
      },
      {
        entity: "neanderthal",
        year: -68_999,
        site: "neanderthal@20",
        note: { text: "Far to the east, in a cave in the mountains of Uzbekistan, a Neanderthal child was found in 1938 among ibex horns. Whether the horns were set around the child on purpose is still argued over. It is one of the sites that take Neanderthal country from France to Central Asia.", narration: { src: "narration/books/kindred/stop-6-v1.mp3", credit: "AI-generated narration", text_hash: "d4ab440703" }, images: [{ url: "/images/books/kindred/6-1.webp", credit: "Stanislav Kozlovskiy, CC BY 3.0, via Wikimedia Commons", caption: "Skull of the Neanderthal child from Teshik-Tash (State Museum of History of Uzbekistan)", source: "https://commons.wikimedia.org/wiki/File:Skull_of_Teshik-Tash_Boy.jpg" }, { url: "/images/books/kindred/6-2.webp", credit: "Ryan Somma, CC BY-SA 2.0, via Wikimedia Commons", caption: "Cast of the Teshik-Tash child's skull at the Smithsonian's Hall of Human Origins", source: "https://commons.wikimedia.org/wiki/File:Teshik-Task._Homo_neanderthalensis_child.jpg" }] },
      },
      {
        entity: "levallois-mousterian",
        year: -59_999,
        site: "levallois-mousterian@r:abric-romani",
        note: { text: "Under this rock shelter, layer after layer of hearths survive, with the imprints of wooden objects. The book reads homes like this from the traces of fireplaces: where people sat, worked and slept, and how often the same small band came back.", narration: { src: "narration/books/kindred/stop-7-v1.mp3", credit: "AI-generated narration", text_hash: "4bcb1cfcbb" }, images: [{ url: "/images/books/kindred/7-1.webp", credit: "Teogomez, CC BY-SA 4.0, via Wikimedia Commons", caption: "Excavation at the Abric Romaní rock shelter, Capellades, Catalonia", source: "https://commons.wikimedia.org/wiki/File:Abric_romaní.jpg" }, { url: "/images/books/kindred/7-2.webp", credit: "Thilo Parg, CC BY-SA 4.0, via Wikimedia Commons", caption: "Copy of a wooden tool from the Abric Romaní, known from the hollow its wood left in the deposit", source: "https://commons.wikimedia.org/wiki/File:Abric_Romani_wooden_tool.jpg" }] },
      },
      {
        entity: "neanderthal",
        year: -58_999,
        site: "neanderthal@7",
        note: { text: "The \"Old Man\" found here in 1908 was rebuilt as a stooped brute and fixed the cave-man image for decades. Wragg Sykes traces how mistakes like this shaped what we thought of Neanderthals. He had in fact lost most of his teeth and had arthritis, and recent digs suggest he was laid in a pit dug for him.", narration: { src: "narration/books/kindred/stop-8-v1.mp3", credit: "AI-generated narration", text_hash: "454df08a4e" }, images: [{ url: "/images/books/kindred/8-1.webp", credit: "V. Mourre, CC BY-SA 3.0, via Wikimedia Commons", caption: "The Bouffia Bonneval at La Chapelle-aux-Saints, where the Old Man was found in 1908", source: "https://commons.wikimedia.org/wiki/File:Bouffia_Bonneval_1.jpg" }, { url: "/images/books/kindred/8-2.webp", credit: "Pflege24, CC BY-SA 4.0, via Wikimedia Commons", caption: "Casts of the La Chapelle-aux-Saints skull with reconstructions of his face (Brussels)", source: "https://commons.wikimedia.org/wiki/File:Homme_de_Chapelle-aux-saints.jpg" }] },
      },
      {
        entity: "neanderthal",
        year: -54_999,
        site: "neanderthal@5",
        note: { text: "Kebara 2 kept the small hyoid bone of the throat, and its shape matches ours. The book argues that Neanderthals were very likely able to speak.", narration: { src: "narration/books/kindred/stop-9-v1.mp3", credit: "AI-generated narration", text_hash: "d9d6c8aa16" }, images: [{ url: "/images/books/kindred/9-1.webp", credit: "Velatrix, CC0, via Wikimedia Commons", caption: "Copy of the Kebara 2 skeleton as it was found in 1983 (Natural History Museum, London)", source: "https://commons.wikimedia.org/wiki/File:Kebara_2_skeleton_replica.jpg" }, { url: "/images/books/kindred/9-2.webp", credit: "Thilo Parg, CC BY-SA 4.0, via Wikimedia Commons", caption: "The hyoid bone of Kebara 2, about 60,000 years old, shaped like our own (Neanderthal Museum, Mettmann)", source: "https://commons.wikimedia.org/wiki/File:Zungenbein_Homo_neanderthalensis_Kebara_a.jpg" }] },
      },
      {
        entity: "archaic-human-admixture",
        note: { text: "Ancient DNA shows that Neanderthals and modern humans met and had children more than once. Most people outside Africa carry a little Neanderthal DNA. Wragg Sykes asks why such meetings are so often imagined as violent, and why desire or attachment should seem \"more of a fairy tale than other explanations\".", title: "Meeting our ancestors", narration: { src: "narration/books/kindred/stop-10-v1.mp3", credit: "AI-generated narration", text_hash: "b4ec148cfe" }, images: [{ url: "/images/books/kindred/10-1.webp", credit: "Hajdinjak et al. (Nature 2021), CC BY 4.0, via Wikimedia Commons", caption: "Stretches of Neanderthal DNA (blue) in the genomes of early modern humans from Bacho Kiro Cave and Peștera cu Oase", source: "https://commons.wikimedia.org/wiki/File:Geographical_distribution_of_Neanderthal_archaeological_sites_and_genome-wide_distribution_of_Neanderthal_alleles_in_the_genomes_of_ancient_modern_humans.webp" }] },
      },
      { entity: "archaic-human-admixture" },
      {
        entity: "neanderthal",
        year: -39_999,
        site: "neanderthal@r:feldhofer-grotte",
        note: { text: "In 1856 quarrymen cleared bones from a small cave here, and the Neanderthals got their name. A century and a half later, archaeologists found the old spoil heaps and pieces of the same skeleton. The book tells the story of discovery, of bones scattered, lost and found again.", narration: { src: "narration/books/kindred/stop-11-v1.mp3", credit: "AI-generated narration", text_hash: "80d48ef81a" }, images: [{ url: "/images/books/kindred/11-1.webp", credit: "Hans Weingartz, CC BY-SA 2.0 de, via Wikimedia Commons", caption: "The skullcap found in the Feldhofer Cave in 1856 (Rhineland Museum, Bonn)", source: "https://commons.wikimedia.org/wiki/File:Neander1.jpg" }, { url: "/images/books/kindred/11-2.webp", credit: "Walter Koch, CC BY-SA 3.0, via Wikimedia Commons", caption: "The river Düssel in the Neander valley, by the site of the Feldhofer Cave", source: "https://commons.wikimedia.org/wiki/File:Duessel-im-Neandertal.jpg" }] },
      },
      {
        entity: "chatelperronian",
        year: -37_999,
        site: "chatelperronian@r:arcy-sur-cure-grotte-du-renne-bison",
        note: { text: "Late in their time, Neanderthals here made Châtelperronian tools along with pierced teeth and ornaments of bone. Some researchers think they copied newly arrived modern humans. Others think the layers were mixed. Still others think these were their own ideas.", narration: { src: "narration/books/kindred/stop-12-v1.mp3", credit: "AI-generated narration", text_hash: "196650b395" }, images: [{ url: "/images/books/kindred/12-1.webp", credit: "Thilo Parg, CC BY-SA 4.0, via Wikimedia Commons", caption: "The Grotte du Renne at Arcy-sur-Cure, Burgundy", source: "https://commons.wikimedia.org/wiki/File:Grotte_du_Renne_d'Arcy-sur-Cure_1.jpg" }, { url: "/images/books/kindred/12-2.webp", credit: "Thilo Parg, CC BY-SA 4.0, via Wikimedia Commons", caption: "Neanderthal remains from Arcy-sur-Cure: two jaws from the Grotte de la Hyène (1, 2), and a tooth and ear bone from the Châtelperronian layers of the Grotte du Renne (3, 4)", source: "https://commons.wikimedia.org/wiki/File:Arcy-sur-Cure_Grotte_de_la_Hyène_Neanderthals_1.jpg" }] },
      },
      { entity: "chatelperronian", year: -37_999, site: "chatelperronian@r:arcy-sur-cure-grotte-du-renne-bison" },
      {
        entity: "neanderthal-extinction",
        year: -37_999,
        site: "neanderthal-extinction@1",
        note: { text: "On the floor of this sea cave someone cut a cross-hatched pattern into the rock. Neanderthals may have lasted here longer than in most places. Wragg Sykes sees no single cause for their end, rather \"a perfect storm\" of climate swings, a crowded continent and perhaps disease. Survival depends on \"time and babies\", not on who was cleverer. Some of them live on in us.", narration: { src: "narration/books/kindred/stop-13-v1.mp3", credit: "AI-generated narration", text_hash: "25d649ad90" }, images: [{ url: "/images/books/kindred/13-1.webp", credit: "Gibmetal77, CC BY 3.0, via Wikimedia Commons", caption: "Gorham's Cave, a sea cave in the east face of the Rock of Gibraltar", source: "https://commons.wikimedia.org/wiki/File:Gorham's_Cave.jpg" }, { url: "/images/books/kindred/13-2.webp", credit: "John Cummings, CC BY-SA 3.0, via Wikimedia Commons", caption: "Looking out to the Mediterranean from inside Gorham's Cave", source: "https://commons.wikimedia.org/wiki/File:View_from_Gorham's_Cave,_Gibraltar.JPG" }] },
      },
      { entity: "neanderthal-extinction", year: -37_999, site: "neanderthal-extinction@1" },
    ],
  },
  {
    id: "1177-bc",
    title: "1177 B.C.",
    book: {
      title: "1177 B.C.: The Year Civilization Collapsed (Revised and Updated)",
      author: "Eric H. Cline",
      year: 2021,
      publisher: "Princeton University Press",
      link: "https://en.wikipedia.org/wiki/1177_B.C.:_The_Year_Civilization_Collapsed",
      cover: { url: "/images/books/1177-bc.webp", credit: "Cover © Princeton University Press" },
    },
    blurb: "Eric Cline's account of how the great civilizations of the Late Bronze Age rose together and fell together, told through the places where it happened, from the Nile to Mycenae.",
    synopsis: "For more than three centuries the eastern Mediterranean was a world of empires and trade: Egyptians and Hittites, Minoans and Mycenaeans, Canaanites and Cypriots, Assyrians and Babylonians, bound together by diplomacy, marriage and merchant ships. Then, within a few decades around 1177 BCE, it fell apart. In 1177 B.C., archaeologist Eric Cline asks why. His answer is not a single enemy but a perfect storm of drought, earthquakes, famine, invasion and collapse, spreading through a connected world. This tour follows that world from its rise to its fall.",
    closing: "The Late Bronze Age fell not to one enemy but to many troubles at once, in a world too closely bound for any part to stand alone. Cline's warning is that ours is bound more closely still.",
    // Book stops (with a note) and the atlas's own cards, mixed in date order. Notes drafted from the book's
    // published summaries and the evidence it discusses (docs/book-tours.md); Rob checks each against the book.
    music: { src: "music/tours/1177-bc-v1.mp3", credit: "Music: \"Hiraeth\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    synopsisNarration: { src: "narration/books/1177-bc/synopsis-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "db92615e45" },
    announcement: { src: "narration/tours/1177-bc-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "16dc8e73c0" },
    closingNarration: { src: "narration/tours/1177-bc-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "9ac5995c6c" },
    stops: [
      {
        entity: "fifteenth-dynasty-of-egypt",
        year: -1_549,
        note: { text: "Cline begins around 1550 BCE, when the Egyptian king Ahmose drove the Hyksos, rulers from Canaan, out of their capital Avaris in the Nile Delta and founded the New Kingdom. In the ruins of Avaris archaeologists later found wall paintings of bull-leapers in the Minoan style, an early sign of the ties between Egypt and the Aegean that run through the whole book.", narration: { src: "narration/books/1177-bc/stop-1-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "1bee910812" }, title: "Avaris", images: [{ url: "/images/books/1177-bc/1-1.webp", credit: "Georges Daressy, Public domain, via Wikimedia Commons", caption: "The pharaoh Ahmose striking down a Hyksos enemy, on a ceremonial axe from the burial of Queen Ahhotep (drawing after Daressy)", source: "https://commons.wikimedia.org/wiki/File:Pharaoh_Ahmose_I_slaying_a_Hyksos_(axe_of_Ahmose_I,_from_the_Treasure_of_Queen_Aahhotep_II)_Colorized_per_source.jpg" }, { url: "/images/books/1177-bc/1-2.webp", credit: "Metropolitan Museum of Art, CC0, via Wikimedia Commons", caption: "Head of Ahmose I, founder of Egypt's New Kingdom (Metropolitan Museum of Art)", source: "https://commons.wikimedia.org/wiki/File:Head_of_Ahmose_I_MET_DP140854.jpg" }] },
      },
      { entity: "new-kingdom-of-egypt", year: -1_499 },
      {
        entity: "canaanite-city-states",
        year: -1_478,
        site: "canaanite-city-states@2",
        note: { text: "In 1479 BCE Thutmose III marched on a coalition of Canaanite kings gathered at Megiddo, leading his army through a narrow mountain pass that his generals thought too dangerous. His scribes carved the campaign on the walls of Karnak, the first battle in history we can follow in detail. Cline, who dug at Megiddo for years, reminds us that its name lives on as Armageddon.", narration: { src: "narration/books/1177-bc/stop-3-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "9b2adeec70" }, title: "Megiddo, 1479 BCE", images: [{ url: "/images/books/1177-bc/3-1.webp", credit: "Marsupium, CC BY 4.0, via Wikimedia Commons", caption: "Statue of Thutmose III, the victor at Megiddo in 1479 BCE (Luxor Museum)", source: "https://commons.wikimedia.org/wiki/File:Statue_of_the_Thutmosis_III_CG_42054-JE_36927_-_greywacke_-_Luxor_Museum_01.jpg" }] },
      },
      { entity: "canaanite-city-states", year: -1_478, site: "canaanite-city-states@2" },
      {
        entity: "minoan-civilization",
        year: -1_449,
        note: { text: "Egyptian tombs of this time show men called Keftiu, from Crete, bringing gifts of fine vessels, metal and cloth. In the tomb of Rekhmire, vizier to Thutmose III, the painters later redrew the Keftiu's kilts in a new style. Cline reads the change as a sign that Mycenaeans from mainland Greece had taken over Crete. For him, trade and gifts like these were the glue of the age.", narration: { src: "narration/books/1177-bc/stop-5-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "aaa196de75" }, title: "Keftiu", images: [{ url: "/images/books/1177-bc/5-1.webp", credit: "Metropolitan Museum of Art, CC0, via Wikimedia Commons", caption: "Keftiu bringing gifts, painted in the tomb of Rekhmire, vizier of Thutmose III (facsimile by Nina de Garis Davies, Metropolitan Museum of Art)", source: "https://commons.wikimedia.org/wiki/File:Cretans_Bringing_Gifts,_Tomb_of_Rekhmire_MET_DT10883.jpg" }] },
      },
      { entity: "minoan-civilization", year: -1_449 },
      {
        entity: "mycenaean-greece",
        year: -1_369,
        note: { text: "Around 1370 BCE, on statue bases in the funerary temple of Amenhotep III, whose Colossi of Memnon still stand, Egyptian carvers listed places across the Aegean: Knossos, Mycenae, Nauplion, Kythera and more, in an order that reads like a voyage around Crete and Greece. Cline suggests it records an Egyptian embassy, and plaques bearing Amenhotep's name have turned up at Mycenae.", narration: { src: "narration/books/1177-bc/stop-7-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "47d9ce5dfe" }, title: "The Aegean List", images: [{ url: "/images/books/1177-bc/7-1.webp", credit: "Diego Delso, CC BY-SA 4.0, via Wikimedia Commons", caption: "The Colossi of Memnon, which stood before the funerary temple of Amenhotep III, where the Aegean List was carved", source: "https://commons.wikimedia.org/wiki/File:Colosos_de_Memnón,_Luxor,_Egipto,_2022-04-03,_DD_132.jpg" }, { url: "/images/books/1177-bc/7-2.webp", credit: "ArchaiOptix, CC BY-SA 4.0, via Wikimedia Commons", caption: "Bull-leaper wall painting from the Mycenaean palace at Tiryns, about 1250 BCE (National Archaeological Museum, Athens)", source: "https://commons.wikimedia.org/wiki/File:Wall_painting_of_taureador_from_Tiryns_-_Athens_NAM_1595.jpg" }] },
      },
      { entity: "mycenaean-greece", year: -1_369 },
      {
        entity: "amarna-letters",
        site: "amarna-letters@1",
        note: { text: "Cline reads the Amarna letters as the correspondence of a club of great powers. The kings of Egypt, Babylon, Mitanni, Assyria and the Hittites called one another brother, exchanged gifts and princesses, and complained when the gold fell short. It was, he argues, a globalized world, bound together by diplomacy, marriage and trade, so a crisis in one corner could ripple through all the rest.", narration: { src: "narration/books/1177-bc/stop-9-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "79e925d205" }, title: "A club of great powers", images: [{ url: "/images/books/1177-bc/9-1.webp", credit: "Philip Pikart, CC BY-SA 3.0, via Wikimedia Commons", caption: "Bust of Nefertiti, Akhenaten's queen, made at Amarna (Neues Museum, Berlin)", source: "https://commons.wikimedia.org/wiki/File:Nofretete_Neues_Museum.jpg" }] },
      },
      { entity: "amarna-letters", site: "amarna-letters@1" },
      {
        entity: "late-bronze-age-cyprus",
        year: -1_319,
        note: { text: "Around 1300 BCE a merchant ship went down off Uluburun, on the south coast of Turkey. Found by a sponge diver in 1982, it carried ten tons of Cypriot copper and one ton of tin, the right mix for bronze, along with Canaanite jars, glass ingots, ebony, ivory, Mycenaean pottery and a gold scarab of Nefertiti. For Cline it is the whole interconnected age in a single cargo.", narration: { src: "narration/books/1177-bc/stop-11-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "8b522b49ea" }, title: "The Uluburun shipwreck", images: [{ url: "/images/books/1177-bc/11-1.webp", credit: "Zunkir, CC BY-SA 4.0, via Wikimedia Commons", caption: "An oxhide-shaped copper ingot from the Uluburun shipwreck, about 1300 BCE (Bodrum Museum of Underwater Archaeology)", source: "https://commons.wikimedia.org/wiki/File:Uluburun_copper_ingot_oxhide_shaped.jpg" }, { url: "/images/books/1177-bc/11-2.webp", credit: "Georges Jansoone, CC BY-SA 3.0, via Wikimedia Commons", caption: "Full-size replica of the Uluburun ship (Bodrum Museum of Underwater Archaeology)", source: "https://commons.wikimedia.org/wiki/File:Turkey.Bodrum091.jpg" }, { url: "/images/books/1177-bc/11-3.webp", credit: "Zunkir, CC BY-SA 4.0, via Wikimedia Commons", caption: "A Cypriot Base Ring bowl from the Uluburun cargo (Bodrum Museum of Underwater Archaeology)", source: "https://commons.wikimedia.org/wiki/File:Uluburun_cypriot_base_ring_bowl.jpg" }] },
      },
      { entity: "late-bronze-age-cyprus", year: -1_319 },
      { entity: "eclipse-mursili" },
      {
        entity: "hittites",
        year: -1_273,
        note: { text: "In 1274 BCE Ramesses II and the Hittite king Muwatalli II met at Kadesh in Syria, in one of the largest chariot battles ever fought. Ramesses carved his victory on temple walls across Egypt, but the battle was a draw. About fifteen years later the two empires signed the earliest peace treaty whose text survives, in Egyptian and in Akkadian, and later sealed it with a royal marriage.", narration: { src: "narration/books/1177-bc/stop-13-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "188393dc6c" }, title: "Kadesh, 1274 BCE", images: [{ url: "/images/books/1177-bc/13-1.webp", credit: "Diego Delso, CC BY-SA 4.0, via Wikimedia Commons", caption: "Ramesses II in his chariot at the Battle of Kadesh, relief in the Great Temple at Abu Simbel", source: "https://commons.wikimedia.org/wiki/File:Templo_de_Ramsés_II,_Abu_Simbel,_Egipto,_2022-04-02,_DD_74-76_HDR.jpg" }, { url: "/images/books/1177-bc/13-2.webp", credit: "Osama Shukir Muhammed Amin FRCP(Glasg), CC BY-SA 4.0, via Wikimedia Commons", caption: "The Hittite copy of the peace treaty between Ramesses II and Hattusili III, written in Akkadian, from Hattusa (Istanbul Archaeology Museums)", source: "https://commons.wikimedia.org/wiki/File:Kadesh_Treaty,_written_in_Akkadian._1269_BCE._From_Boğazköy,_Turkey._Clay_tablet._Museum_of_the_Ancient_Orient,_Istanbul,_Turkey.jpg" }] },
      },
      { entity: "hittites", year: -1_273 },
      {
        entity: "mycenaean-greece",
        year: -1_249,
        note: { text: "Hittite letters complain of a king of Ahhiyawa, most likely the Mycenaean Greeks, stirring up trouble in western Anatolia, and they name a city called Wilusa, which many scholars equate with Troy, Homer's Ilios. Cline, who has also written on the Trojan War, thinks Homer's story may hold memories of real conflicts from these years, though no text proves it.", narration: { src: "narration/books/1177-bc/stop-15-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "af7d77371a" }, title: "Ahhiyawa and Wilusa", images: [{ url: "/images/books/1177-bc/15-1.webp", credit: "Carole Raddato, CC BY-SA 2.0, via Wikimedia Commons", caption: "The walls of Troy, the city many scholars equate with the Hittites' Wilusa", source: "https://commons.wikimedia.org/wiki/File:Portion_of_the_legendary_walls_of_Troy_(VII),_Troy_(Ilion),_Turkey_(7446479164).jpg" }, { url: "/images/books/1177-bc/15-2.webp", credit: "Mark Landon, CC BY 4.0, via Wikimedia Commons", caption: "Wall of a great house of Troy VI, the Late Bronze Age city", source: "https://commons.wikimedia.org/wiki/File:Troy_VI_House_VI_M_southwest_wall_(1991).jpg" }] },
      },
      {
        entity: "assyria",
        year: -1_229,
        note: { text: "Assyria was on the rise. Its king Tukulti-Ninurta I claimed victory over the Hittites and captured Babylon. In reply the Hittite king Tudhaliya IV bound a vassal by treaty to stop Ahhiyawan ships from trading with Assyria, one of the earliest trade embargoes on record, says Cline. The great powers were straining against each other just as the troubles began.", narration: { src: "narration/books/1177-bc/stop-16-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "bab9de3d91" }, title: "Assyria on the rise", images: [{ url: "/images/books/1177-bc/16-1.webp", credit: "Marie-Lan Nguyen, Public domain, via Wikimedia Commons", caption: "Altar of Tukulti-Ninurta I from Assur, showing the king standing and kneeling before a god's emblem (Istanbul Archaeology Museums)", source: "https://commons.wikimedia.org/wiki/File:Altar_Tukulti-Ninurta_I_Assur_IAM.jpg" }] },
      },
      {
        entity: "late-bronze-age-collapse",
        year: -1_189,
        site: "late-bronze-age-collapse@1",
        note: { text: "In its last decades the Hittite court begged for grain. One letter calls a shipment from Ugarit a matter of life or death, and the pharaoh sent grain to keep the land of Hatti alive. Around 1190 BCE Hattusa burned, but Cline notes that its rulers seem to have left first, taking what they could carry. The empire that had fought Egypt to a standstill simply came to an end.", narration: { src: "narration/books/1177-bc/stop-17-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "2722c8408b" }, title: "Hattusa", images: [{ url: "/images/books/1177-bc/17-1.webp", credit: "Rita1234, CC BY-SA 3.0, via Wikimedia Commons", caption: "The Great Temple in the lower city of Hattusa", source: "https://commons.wikimedia.org/wiki/File:Hattusa_Lower_city_great_temple.JPG" }, { url: "/images/books/1177-bc/17-2.webp", credit: "Klaus-Peter Simon, CC BY 3.0, via Wikimedia Commons", caption: "Tudhaliya IV embraced by his god Sharruma, carved at Yazılıkaya beside Hattusa", source: "https://commons.wikimedia.org/wiki/File:Yazilikaya_B_Thudalija.jpg" }] },
      },
      {
        entity: "sea-peoples",
        year: -1_184,
        site: "sea-peoples@2",
        note: { text: "Ugarit, the great port of Syria, fell around 1185 BCE. Among its tablets is a letter from its last king, Ammurapi, to the king of Alashiya: enemy ships have come and burned his cities, while his own troops and ships are away serving the Hittites. Cline's revised edition also lays to rest a famous story, that the city's last letters were found still baking in a kiln, never sent.", narration: { src: "narration/books/1177-bc/stop-18-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "d8db97477c" }, title: "Ugarit", images: [{ url: "/images/books/1177-bc/18-1.webp", credit: "Dosseman, CC BY-SA 4.0, via Wikimedia Commons", caption: "Rooms of the royal palace at Ugarit where archives of tablets were found", source: "https://commons.wikimedia.org/wiki/File:Ugarit_Royal_Palace_archives_space_3912.jpg" }, { url: "/images/books/1177-bc/18-2.webp", credit: "Dosseman, CC BY-SA 4.0, via Wikimedia Commons", caption: "The main courtyard of the royal palace at Ugarit", source: "https://commons.wikimedia.org/wiki/File:Ugarit_Royal_Palace_main_courtyard_3907.jpg" }] },
      },
      {
        entity: "late-bronze-age-collapse",
        year: -1_179,
        site: "late-bronze-age-collapse@2",
        note: { text: "At Pylos, the palace of King Nestor in Homer, fire destroyed everything around 1180 BCE and baked hard the clay tablets of its final year. They record rowers being called up and watchers posted along the coast. It is tempting to read a kingdom bracing for attack, but Cline warns that the tablets never say what the watchers were watching for.", narration: { src: "narration/books/1177-bc/stop-19-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "195290007f" }, title: "Pylos", images: [{ url: "/images/books/1177-bc/19-1.webp", credit: "Synesis17, Public domain, via Wikimedia Commons", caption: "The bathtub in the Palace of Nestor at Pylos", source: "https://commons.wikimedia.org/wiki/File:Bathtub-of-nestor.jpg" }, { url: "/images/books/1177-bc/19-2.webp", credit: "Peulle, CC BY-SA 4.0, via Wikimedia Commons", caption: "The base of the throne in the Palace of Nestor", source: "https://commons.wikimedia.org/wiki/File:Palace_of_Nestor_throne_base_(1).jpg" }] },
      },
      {
        entity: "sea-peoples",
        year: -1_176,
        site: "sea-peoples@1",
        note: { text: "This is where the book begins. In the eighth year of Ramesses III, which Cline dates to 1177 BCE, the pharaoh's temple walls tell of foreign peoples who conspired in their islands and swept all before them, from Hatti to Alashiya, until Ramesses defeated them on land and in the Nile Delta. Cline takes the year as a symbol: the moment a whole world began to end.", narration: { src: "narration/books/1177-bc/stop-20-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "73e26a1596" }, title: "Medinet Habu, 1177 BCE", images: [{ url: "/images/books/1177-bc/20-1.webp", credit: "Vyacheslav Argenberg, CC BY 4.0, via Wikimedia Commons", caption: "The first pylon of Ramesses III's temple at Medinet Habu", source: "https://commons.wikimedia.org/wiki/File:Thebes,_Medinet_Habu,_Egypt,_Temple_of_Ramesses_III,_First_Pylon.jpg" }, { url: "/images/books/1177-bc/20-2.webp", credit: "Carl Richard Lepsius, Public domain, via Wikimedia Commons", caption: "Ramesses III leading captive Sea Peoples before the gods, relief at Medinet Habu (drawing by Lepsius)", source: "https://commons.wikimedia.org/wiki/File:Medinet_Habu_Ramses_III._Tempel_Erster_Hof_(Lepsius)_01.jpg" }] },
      },
      { entity: "sea-peoples", site: "sea-peoples@1" },
      {
        entity: "elam",
        year: -1_157,
        note: { text: "Even Babylon was not spared. Around 1158 BCE the Elamite king Shutruk-Nakhunte raided Mesopotamia and carried trophies home to Susa, among them the stele of Hammurabi's laws, where French archaeologists found it in 1901. Within a few years the long-ruling Kassite dynasty of Babylon had fallen.", narration: { src: "narration/books/1177-bc/stop-22-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "e562a717a8" }, title: "Elam and Babylon", images: [{ url: "/images/books/1177-bc/22-1.webp", credit: "Mbzt, CC BY 3.0, via Wikimedia Commons", caption: "The stele of Hammurabi's laws, carried off to Susa by the Elamites (Louvre)", source: "https://commons.wikimedia.org/wiki/File:P1050763_Louvre_code_Hammurabi_face_rwk.JPG" }] },
      },
      {
        entity: "late-bronze-age-collapse",
        year: -1_149,
        site: "late-bronze-age-collapse@3",
        note: { text: "So what happened? Cline rejects a single culprit. A run of earthquakes struck Mycenae, Tiryns and other cities; pollen from the Sea of Galilee points to a long drought; there were famines, raiders, and perhaps revolts. Any one of these might have been survived. Together, in a world so tightly linked, they made what he calls a perfect storm, a systems collapse that spread from kingdom to kingdom.", narration: { src: "narration/books/1177-bc/stop-23-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "7f81fc2d94" }, title: "A perfect storm", images: [{ url: "/images/books/1177-bc/23-1.webp", credit: "George E. Koronaios, CC BY-SA 4.0, via Wikimedia Commons", caption: "The Cyclopean walls of Tiryns, one of the Mycenaean citadels damaged by earthquakes", source: "https://commons.wikimedia.org/wiki/File:The_Cyclopean_Walls_of_Tiryns.jpg" }] },
      },
      { entity: "late-bronze-age-collapse", site: "late-bronze-age-collapse@3" },
      {
        entity: "phoenicia",
        year: -1_099,
        note: { text: "Not everyone lost. In the centuries that followed, Cline shows, Phoenician cities such as Byblos, Tyre and Sidon rose to carry trade and their alphabet across the Mediterranean, Neo-Hittite kingdoms ruled from cities like Carchemish, and Philistines and Israelites settled in Canaan. Greece took centuries to recover and learn to write again, but from the wreckage the Iron Age world was born.", narration: { src: "narration/books/1177-bc/stop-25-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "e4482af2a3" }, title: "Out of the ashes", images: [{ url: "/images/books/1177-bc/25-1.webp", credit: "O.Mustafin, Public domain, via Wikimedia Commons", caption: "Sarcophagus of Ahiram, king of Byblos (National Museum of Beirut)", source: "https://commons.wikimedia.org/wiki/File:Ahiram_Sarcophagus_1.JPG" }, { url: "/images/books/1177-bc/25-2.webp", credit: "Onceinawhile, CC BY-SA 4.0, via Wikimedia Commons", caption: "The inscription on Ahiram's sarcophagus, one of the earliest in the Phoenician alphabet (National Museum of Beirut)", source: "https://commons.wikimedia.org/wiki/File:National_Museum_of_Beirut_–_Ahiram_sarcophagus_inscription_2.jpg" }, { url: "/images/books/1177-bc/25-3.webp", credit: "Dosseman, CC BY-SA 4.0, via Wikimedia Commons", caption: "Warriors carved at Carchemish, capital of a Neo-Hittite kingdom, 10th–9th century BCE (Museum of Anatolian Civilizations, Ankara)", source: "https://commons.wikimedia.org/wiki/File:Ankara_Anatolian_Civilizations_Carchemish_orthostats_Long_Wall_Warriors_in_2011_01.jpg" }] },
      },
      { entity: "phoenicia", year: -1_099 },
    ],
  },
  {
    id: "against-the-grain",
    title: "Against the Grain",
    book: {
      title: "Against the Grain: A Deep History of the Earliest States",
      author: "James C. Scott",
      year: 2017,
      publisher: "Yale University Press",
      link: "https://en.wikipedia.org/wiki/Against_the_Grain:_A_Deep_History_of_the_Earliest_States",
      cover: { url: "/images/books/against-the-grain.webp", credit: "Cover © Yale University Press" },
    },
    blurb: "James C. Scott's challenge to the story of civilization: how fire, farming and the first grain states bound people, animals and crops into a fragile new order.",
    synopsis: "For generations we have been told a simple story: people invented farming, settled in villages, and happily built the first cities and states. In Against the Grain, political scientist James C. Scott turns that story upside down. Drawing on a generation of archaeology, he shows that people knew how to plant crops for thousands of years before they gave up foraging, that the crowded Neolithic camp brought harder work and new diseases, and that the first states arose only where cereal grains could be watched, measured and taxed. Those early kingdoms were fragile, sustained by walls and unfree labour, and surrounded by free peoples who traded with them, raided them, and outlived their collapse.",
    closing: "For most of human history people lived without states, and even after the first kingdoms rose on the floodplain, most of the world stayed outside them for millennia. In Scott's telling, the early state was not a destination humanity marched toward, but a fragile experiment built on grain, walls and coerced labour.",
    // Book stops (with a note) and the atlas's own cards, mixed in date order. Notes drafted from the book's
    // published summaries and the evidence it discusses (docs/book-tours.md); Rob checks each against the book.
    music: { src: "music/tours/against-the-grain-v1.mp3", credit: "Music: \"Hiraeth\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    synopsisNarration: { src: "narration/books/against-the-grain/synopsis-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "35bd4c3721" },
    announcement: { src: "narration/tours/against-the-grain-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "f04fd6dc96" },
    closingNarration: { src: "narration/tours/against-the-grain-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "78855805c1" },
    stops: [
      {
        entity: "control-of-fire",
        note: { text: "Scott begins long before farming. Our first great tool for remaking the landscape was fire. For hundreds of thousands of years hominins burned scrub and grassland to drive game and encourage fresh growth, and cooked their food over hearths. Fire outsourced digestion to the campfire, letting our guts shrink and our brains grow, and it began our long habit of shaping the world to suit ourselves.", narration: { src: "narration/books/against-the-grain/stop-1-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "4f0fa6001a" }, title: "Taming fire", images: [{ url: "/images/books/against-the-grain/1-1.webp", credit: "Olga Ernst, CC BY-SA 4.0, via Wikimedia Commons", caption: "A controlled savanna fire in southern Africa clearing thorny scrub to encourage new grass growth", source: "https://commons.wikimedia.org/wiki/File:After_savanna_management_fire,_controlling_thorny_scrub_and_new_growth_of_grass.jpg" }, { url: "/images/books/against-the-grain/1-2.webp", credit: "Prof. Israel Hershkovitz, Tel Aviv University, CC BY 4.0, via Wikimedia Commons", caption: "Hominin teeth from Qesem Cave, Israel, where regular cooking over a hearth accompanied smaller teeth", source: "https://commons.wikimedia.org/wiki/File:Fossil_Qesem_teeth.jpg" }] },
      },
      { entity: "control-of-fire" },
      {
        entity: "natufian",
        year: -10_999,
        site: "natufian@3",
        note: { text: "People did not need farming in order to settle down. At Abu Hureyra on the Euphrates and across the fertile wetlands of the Levant, Natufian hunter-gatherers lived year-round in villages long before they planted domestic crops. They harvested wild grasses, hunted gazelle on migration, and fished the rivers. Sedentism came first, built on wild abundance, not on the plough.", narration: { src: "narration/books/against-the-grain/stop-3-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "a7dead69ab" }, title: "Abu Hureyra", images: [{ url: "/images/books/against-the-grain/3-1.webp", credit: "Zunkir, CC BY-SA 4.0, via Wikimedia Commons", caption: "Basalt grinding stones and rubbers from Tell Abu Hureyra on the Euphrates (Ashmolean Museum, Oxford)", source: "https://commons.wikimedia.org/wiki/File:Abu_Hureyra_grinding_stones_Ashmolean_Museum.jpg" }, { url: "/images/books/against-the-grain/3-2.webp", credit: "Zunkir, CC BY-SA 4.0, via Wikimedia Commons", caption: "Stone and bone beads and pendants from Abu Hureyra (Ashmolean Museum, Oxford)", source: "https://commons.wikimedia.org/wiki/File:Beads_pendants_Abu_Hureyra_Ashmolean.jpg" }] },
      },
      { entity: "natufian", year: -10_999, site: "natufian@3" },
      {
        entity: "gobekli-tepe",
        note: { text: "Even great monuments did not have to wait for farming or kings. At Göbekli Tepe in southeastern Turkey, hunter-gatherers quarried and carved huge limestone pillars ten thousand years ago, decorating them with wild boars, foxes, snakes and vultures. Against the old textbook sequence in which crops lead to villages and villages to temples, the people who raised these stones still lived on wild plants and game.", narration: { src: "narration/books/against-the-grain/stop-5-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "61de0fa208" }, title: "Göbekli Tepe", images: [{ url: "/images/books/against-the-grain/5-1.webp", credit: "Dosseman, CC BY-SA 4.0, via Wikimedia Commons", caption: "Carved limestone stele from Enclosure D at Göbekli Tepe (Şanlıurfa Museum)", source: "https://commons.wikimedia.org/wiki/File:Gobekli_Tepe,_enclosure_D_stela._Şanlıurfa_Museum.jpg" }, { url: "/images/books/against-the-grain/5-2.webp", credit: "Teomancimit, CC BY-SA 3.0, via Wikimedia Commons", caption: "The excavated stone enclosures of Göbekli Tepe overlooking the Harran Plain", source: "https://commons.wikimedia.org/wiki/File:Göbekli_Tepe,_Urfa.jpg" }] },
      },
      { entity: "gobekli-tepe" },
      {
        entity: "birth-of-agriculture",
        note: { text: "Why did people ever take up full-time farming when hunting and foraging gave a richer, more varied diet for less work? Scott argues that we domesticated ourselves inside what archaeologists call the domus: the household camp of people, crops, herds and pests. The skeletons of early farmers show the price they paid: shorter stature, rotten teeth, iron deficiency from a grain diet, and bent toes and worn knees from hours spent grinding seeds.", narration: { src: "narration/books/against-the-grain/stop-7-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "0847634bc7" }, title: "The domus and the drudgery of grain", images: [{ url: "/images/books/against-the-grain/7-1.webp", credit: "Zunkir, CC BY-SA 4.0, via Wikimedia Commons", caption: "Saddle quern and rubbing stone from Neolithic Abu Hureyra, where women spent hours on their knees grinding grain (Ashmolean Museum)", source: "https://commons.wikimedia.org/wiki/File:Abu_Hureyra_-_grinding_stone.jpg" }, { url: "/images/books/against-the-grain/7-2.webp", credit: "Roger Culos, CC BY-SA 3.0, via Wikimedia Commons", caption: "Ears of domesticated barley (Hordeum vulgare), one of the founder grain crops of the Fertile Crescent (Muséum de Toulouse)", source: "https://commons.wikimedia.org/wiki/File:Hordeum_vulgare_MHNT.BOT.2015.2.39.jpg" }] },
      },
      { entity: "birth-of-agriculture" },
      {
        entity: "cattle-and-pigs",
        note: { text: "Inside the Neolithic camp, sheep, goats, pigs and cattle changed alongside their keepers. Penned, fed and bred for docility, they grew smaller, matured faster, and lost brain volume compared with their wild cousins. Scott asks whether much the same thing happened to us: crowded into village routines, our own lives narrowed compared with the wide world of the forager.", narration: { src: "narration/books/against-the-grain/stop-9-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "33c8c86cc0" }, title: "Çayönü: taming the herd", images: [{ url: "/images/books/against-the-grain/9-1.webp", credit: "Krähenstein, CC BY-SA 3.0, via Wikimedia Commons", caption: "Stone foundations of a cell-plan house at Neolithic Çayönü, southeastern Turkey, where early pigs and cattle were managed", source: "https://commons.wikimedia.org/wiki/File:Cayönü_-_Zellplangebäude.jpg" }, { url: "/images/books/against-the-grain/9-2.webp", credit: "Jörg Hempel, CC BY-SA 3.0 de, via Wikimedia Commons", caption: "The wild mouflon (Ovis gmelini), ancestor of domestic sheep, whose size and brain volume shrank inside the Neolithic domus", source: "https://commons.wikimedia.org/wiki/File:Ovis_orientalis_LC0267.jpg" }] },
      },
      {
        entity: "jericho",
        year: -8_299,
        note: { text: "The early farming town was not just a human settlement. It was a crowded multispecies camp where people, livestock, stored grain, mice, sparrows, fleas and ticks lived wall to wall for the first time. That crowding made Neolithic towns like Jericho nurseries for new infectious diseases that passed from herds and rodents to humans, a hidden tax that explains why the world's population grew so slowly for thousands of years after farming began.", narration: { src: "narration/books/against-the-grain/stop-10-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "b15e2f7a63" }, title: "Jericho: the multispecies camp", images: [{ url: "/images/books/against-the-grain/10-1.webp", credit: "Zunkir, CC BY-SA 4.0, via Wikimedia Commons", caption: "Human skull modelled in plaster with cowrie-shell eyes from Pre-Pottery Neolithic Jericho (Ashmolean Museum, Oxford)", source: "https://commons.wikimedia.org/wiki/File:Plastered_skull_from_Jericho_12741-42.jpg" }, { url: "/images/books/against-the-grain/10-2.webp", credit: "Mary Harrsch, CC BY 2.0, via Wikimedia Commons", caption: "Plastered Neolithic skull from Jericho, about 7000 BCE (British Museum)", source: "https://commons.wikimedia.org/wiki/File:A_plastered_skull_from_the_ancient_city_of_Jericho_in_Palestine_7000_BCE.jpg" }] },
      },
      { entity: "jericho", year: -8_299 },
      {
        entity: "catalhoyuk",
        year: -7_099,
        note: { text: "Between the first farming villages and the first states yawns a gap of some four thousand years. Towns like Çatalhöyük housed thousands of people in packed mud-brick rooms for over a millennium with no sign of kings, palaces, standing armies or tax collectors. Crops and towns did not automatically produce states; for dozens of generations, settled people got along without them.", narration: { src: "narration/books/against-the-grain/stop-12-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "643ed4fa0e" }, title: "Four millennia without a state", images: [{ url: "/images/books/against-the-grain/12-1.webp", credit: "Murat Özsoy 1958, CC BY-SA 4.0, via Wikimedia Commons", caption: "Looking down through the rooftop entry ladder into a reconstructed house at Çatalhöyük", source: "https://commons.wikimedia.org/wiki/File:Çatalhöyük,_7400_BC,_Konya,_Turkey_-_UNESCO_World_Heritage_Site,_02.jpg" }, { url: "/images/books/against-the-grain/12-2.webp", credit: "Murat Özsoy 1958, CC BY-SA 4.0, via Wikimedia Commons", caption: "Packed mud-brick house walls at Çatalhöyük, lived in for over a millennium without palaces or kings", source: "https://commons.wikimedia.org/wiki/File:Çatalhöyük,_7400_BC,_Konya,_Turkey_-_UNESCO_World_Heritage_Site,_09.jpg" }] },
      },
      { entity: "catalhoyuk", year: -7_099 },
      {
        entity: "new-guinea-farming",
        note: { text: "Why did states arise in some farming regions and not others? Here in the highlands of New Guinea, people cultivated taro, bananas and yams for thousands of years without ever forming a state. For Scott, the reason lies in the crop itself. Root and tuber crops ripen underground across the year, can be left safely in the soil until needed, and rot quickly once dug up. No tax collector can assess them at a glance or cart them off to a royal granary.", narration: { src: "narration/books/against-the-grain/stop-14-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "7efdcf8934" }, title: "Escape crops", images: [{ url: "/images/books/against-the-grain/14-1.webp", credit: "David Monniaux, CC BY-SA 3.0, via Wikimedia Commons", caption: "Harvested tubers of cassava (Manihot esculenta), an underground root crop that can stay hidden in the soil until needed", source: "https://commons.wikimedia.org/wiki/File:Manihot_esculenta_dsc07325.jpg" }] },
      },
      {
        entity: "rice-and-millet",
        note: { text: "Every pristine ancient state, whether in Mesopotamia, Egypt, the Indus, the Yellow River valley or the Americas, was a grain state. Wheat, barley, millet, wet rice and maize share a set of traits that made them ideal for rulers: they grow above ground in open fields, ripen all at once on a predictable schedule, and can be threshed, measured, taxed and stored for years in state granaries. History records no cassava state, no taro kingdom, no sago empire.", narration: { src: "narration/books/against-the-grain/stop-15-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "e421c9de4b" }, title: "The grain hypothesis", images: [{ url: "/images/books/against-the-grain/15-1.webp", credit: "Roger Culos, CC BY-SA 4.0, via Wikimedia Commons", caption: "Grains of broomcorn millet (Panicum miliaceum), the cereal staple of early north Chinese villages and states (Muséum de Toulouse)", source: "https://commons.wikimedia.org/wiki/File:Panicum_miliaceum_MHNT.BOT.2015.34.20.jpg" }, { url: "/images/books/against-the-grain/15-2.webp", credit: "Gary Todd, CC0, via Wikimedia Commons", caption: "Sandstone quern and cylindrical roller of the Peiligang culture for grinding millet", source: "https://commons.wikimedia.org/wiki/File:Peiligang_Culture_Stone_Roller_&_Quern,_Luoyang.jpg" }] },
      },
      { entity: "rice-and-millet" },
      {
        entity: "ubaid",
        year: -4_999,
        site: "ubaid@x:warka",
        note: { text: "The first states of southern Mesopotamia did not spring from an arid desert calling out for giant state irrigation works. During the Ubaid period the lower Tigris and Euphrates formed a vast delta wetland of marshes, reeds, fish, waterfowl and seasonal flood recession silts. People lived well here on a mix of fishing, hunting and small-scale planting; only later, as the climate dried and populations clustered along the river channels, could nascent rulers begin to corner the best grain land and the people who worked it.", narration: { src: "narration/books/against-the-grain/stop-17-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "4d6918916f" }, title: "Life on the Mesopotamian marshes", images: [{ url: "/images/books/against-the-grain/17-1.webp", credit: "Sgt. Gustavo Olgiati, Public domain, via Wikimedia Commons", caption: "A mashoof reed boat punted through the Mesopotamian Marshes of southern Iraq", source: "https://commons.wikimedia.org/wiki/File:Mashoof_12.19.08_(3).jpg" }, { url: "/images/books/against-the-grain/17-2.webp", credit: "Hassan Janali, U.S. Army Corps of Engineers, Public domain, via Wikimedia Commons", caption: "Inside a traditional vaulted mudhif built entirely of bundled giant reeds in southern Iraq", source: "https://commons.wikimedia.org/wiki/File:Iraqi_mudhif_interior.jpg" }] },
      },
      {
        entity: "uruk",
        year: -3_299,
        note: { text: "By about 3200 BCE Uruk had grown into the largest city in the world, the heartland of the earliest state. Its archaeological signature is the bevelled-rim bowl, a rough mould-made clay vessel found by the thousands, used to hand out fixed daily rations of barley and beer to labourers working for the temples and palaces. Here the state module took shape: irrigated grain fields, city walls, ration lists, and a concentrated workforce under official eyes.", narration: { src: "narration/books/against-the-grain/stop-18-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "ea499be7aa" }, title: "Uruk: the state module", images: [{ url: "/images/books/against-the-grain/18-1.webp", credit: "Osama Shukir Muhammed Amin FRCP(Glasg), CC BY-SA 4.0, via Wikimedia Commons", caption: "A mould-made Uruk bevelled-rim bowl, used in thousands to measure out daily barley rations to state workers (Sulaymaniyah Museum)", source: "https://commons.wikimedia.org/wiki/File:Beveled_rim_bowl_from_Logardan,_near_Chamchamal,_Sulaymaniyah_Governorate,_northern_Iraq._Uruk_period,_4000-3100_BCE._Sulaymaniyah_Museum,_Iraq.jpg" }, { url: "/images/books/against-the-grain/18-2.webp", credit: "Osama Shukir Muhammed Amin FRCP(Glasg), CC BY-SA 4.0, via Wikimedia Commons", caption: "The lower register of the carved alabaster Warka Vase from Uruk, showing water, barley, sheep and bearers bringing offerings (Iraq Museum, Baghdad)", source: "https://commons.wikimedia.org/wiki/File:Lower_register,_Warka_Vase,_from_Uruk,_c._3000_BCE._Iraq_Museum,_Baghdad.jpg" }] },
      },
      { entity: "uruk", year: -3_299 },
      {
        entity: "development-of-writing",
        note: { text: "Writing was not invented to record poetry, myth or philosophy. For its first five centuries in Mesopotamia, cuneiform was almost purely a bookkeeping tool for the state: lists of barley, sheep, beer rations, land plots, slave women and corvée work gangs. Like the cadastral map and the census, early writing existed to make a population and its harvest legible to the officials who taxed them.", narration: { src: "narration/books/against-the-grain/stop-20-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "bfdc56eec4" }, title: "Writing for the taxman", images: [{ url: "/images/books/against-the-grain/20-1.webp", credit: "Osama Shukir Muhammed Amin FRCP(Glasg), CC BY-SA 4.0, via Wikimedia Commons", caption: "Late Uruk clay tablet recording daily rations of barley beer issued to temple workers, about 3100–3000 BCE (British Museum)", source: "https://commons.wikimedia.org/wiki/File:Clay_tablet,_beer_for_the_workers._Temples_issued_workers_with_daily_rations_of_barely_beer,_the_staple_drink_of_Mesopotamia._Late_Uruk_period,_3000-3100_BCE._Purchased_via_Christie's_in_1989.jpg" }] },
      },
      { entity: "development-of-writing" },
      {
        entity: "ur",
        year: -2_149,
        note: { text: "Because grain states needed far more hands than volunteered to stay, warfare in early Mesopotamia was less about conquering territory than about rounding up people. Under the Third Dynasty of Ur, state workshops employed thousands of captive women and children spinning and weaving wool for barley rations, while tablets record endless lists of runaways and the guards sent to fetch them back. City walls, Scott argues, were built as much to keep taxpayers in as to keep raiders out.", narration: { src: "narration/books/against-the-grain/stop-22-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "b04e6c335a" }, title: "Ur: bondage, walls and workshops", images: [{ url: "/images/books/against-the-grain/22-1.webp", credit: "Juan Carlos Fonseca Mata, CC BY-SA 4.0, via Wikimedia Commons", caption: "The Peace panel of the Standard of Ur, showing porters, cattle, sheep and fish brought to the ruler's banquet (British Museum)", source: "https://commons.wikimedia.org/wiki/File:Standard_of_Ur_-_Peace_Panel_-_Sumer.jpg" }, { url: "/images/books/against-the-grain/22-2.webp", credit: "Public domain, via Wikimedia Commons", caption: "The War panel of the Standard of Ur, showing four-wheeled war wagons and bound captives marched before the king (British Museum)", source: "https://commons.wikimedia.org/wiki/File:Standard_of_Ur_-_War.jpg" }] },
      },
      { entity: "ur", year: -2_149 },
      {
        entity: "akkadian-empire",
        year: -2_149,
        note: { text: "Early states broke apart often, damaged by salting soils, stripped upriver forests, epidemics, war and flight. We call these episodes collapses and dark ages because the scribes stop writing and the palaces fall silent. Scott suggests a different view: when a top-heavy court broke down, its subjects often scattered into smaller villages, pastoral camps and foraging bands, escaping taxes, conscription and disease. What looked like ruin to the palace could be relief to everyone else.", narration: { src: "narration/books/against-the-grain/stop-24-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "0ea585e7ec" }, title: "Collapse as disassembly", images: [{ url: "/images/books/against-the-grain/24-1.webp", credit: "Rama, CC BY-SA 3.0 fr, via Wikimedia Commons", caption: "The Victory Stele of the Akkadian king Naram-Sin striding up a mountain over defeated Lullubi hill people (Louvre)", source: "https://commons.wikimedia.org/wiki/File:Victory_stele_of_Naram_Sin_9064.jpg" }] },
      },
      {
        entity: "code-of-hammurabi",
        note: { text: "Flight was the chronic headache of every early ruler. Read Hammurabi's famous law code with an eye on labour, and clause after clause deals with runaway slaves, soldiers who desert their service, harbouring fugitives, and families driven into debt bondage. The legal monument of Old Babylon is also a testament to how hard the state had to work to hold its population in place.", narration: { src: "narration/books/against-the-grain/stop-25-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "7283452f38" }, title: "Laws against flight", images: [{ url: "/images/books/against-the-grain/25-1.webp", credit: "Georgezhao, CC BY-SA 3.0, via Wikimedia Commons", caption: "Upper part of the stele of Hammurabi's laws, where dozens of clauses deal with runaway slaves, harbouring fugitives, and debt bondage (Louvre)", source: "https://commons.wikimedia.org/wiki/File:Code_of_Hammurabi_Louvre_Sb8_-_08a.jpg" }] },
      },
      {
        entity: "unification-of-china",
        note: { text: "Scott ends with what he calls the Golden Age of the Barbarians. From the rise of the first states until only a few centuries ago, mobile peoples in the hills, steppes, marshes and seas lived in constant motion alongside the grain kingdoms. They were not backward leftovers waiting to be civilized; many were state fugitives who found they could live freer, healthier lives outside the walls, trading with the empires, even selling them captives, or raiding their granaries. The Great Walls of the ancient world marked the tense frontier between those two worlds: the grain state and the peoples beyond its reach.", narration: { src: "narration/books/against-the-grain/stop-26-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "0d731de27b" }, title: "The Golden Age of the Barbarians", images: [{ url: "/images/books/against-the-grain/26-1.webp", credit: "Hiroki Ogawa, CC BY 3.0, via Wikimedia Commons", caption: "Rammed-earth remains of the early Great Wall near Dunhuang in Gansu, built to police the frontier between agrarian taxpayers and steppe nomads", source: "https://commons.wikimedia.org/wiki/File:Western_End_of_the_Great_Wall_Hanchangcheng_Dunhuang_Jiuquan_Gansu_China_敦煌_汉长城遗址_-_panoramio_(3).jpg" }, { url: "/images/books/against-the-grain/26-2.webp", credit: "Daderot, CC0, via Wikimedia Commons", caption: "Bronze belt buckle of the Xiongnu horse nomads, 2nd century BCE (Museum of Far Eastern Antiquities, Stockholm)", source: "https://commons.wikimedia.org/wiki/File:Belt_hook_depicting_animal_fight,_Xiongnu,_200-100_BC,_bronze_-_Östasiatiska_museet,_Stockholm_-_DSC09561.JPG" }] },
      },
    ],
  },
  {
    id: "horse-wheel-language",
    title: "The Horse, the Wheel, and Language",
    book: {
      title: "The Horse, the Wheel, and Language: How Bronze-Age Riders from the Eurasian Steppes Shaped the Modern World",
      author: "David W. Anthony",
      year: 2007,
      publisher: "Princeton University Press",
      link: "https://en.wikipedia.org/wiki/The_Horse,_the_Wheel,_and_Language",
      cover: { url: "/images/books/horse-wheel-language.webp", credit: "Cover © Princeton University Press" },
    },
    blurb: "David W. Anthony's sweeping detective story of how horseback riding, ox-wagons and spoked-wheel chariots carried the Indo-European mother tongue from the Black Sea steppes across Eurasia.",
    synopsis: "Nearly half the people on Earth speak an Indo-European language, from English, Spanish and Russian to Persian and Hindi. Where did their shared mother tongue come from, and how did it spread so far? In The Horse, the Wheel, and Language, archaeologist David W. Anthony weaves historical linguistics with decades of excavation on the grasslands north of the Black and Caspian seas. He shows how steppe herders who tamed the horse, harnessed the wheeled wagon, and later invented the spoked-wheel war chariot turned an impassable sea of grass into a transcontinental highway, reshaping Europe, Anatolia, Iran and India.",
    closing: "Through reconstructed words, worn horse teeth, wagon burials and spoked chariot wheels, Anthony traces half the modern world's languages back to the Bronze Age steppes. Years after he wrote, ancient DNA confirmed the vast migrations he mapped.",
    dna: "y",
    // Book stops (with a note) and the atlas's own cards, mixed in date order. Notes drafted from the book's
    // published summaries and the evidence it discusses (docs/book-tours.md); Rob checks each against the book.
    music: { src: "music/tours/horse-wheel-language-v1.mp3", credit: "Music: \"Path Through The Mountains\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    synopsisNarration: { src: "narration/books/horse-wheel-language/synopsis-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "651d38eb9f" },
    announcement: { src: "narration/tours/horse-wheel-language-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "d60d2e5284" },
    closingNarration: { src: "narration/tours/horse-wheel-language-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "8eec3e9170" },
    stops: [
      {
        entity: "starcevo-koros-cris",
        year: -5_599,
        site: "starcevo-koros-cris@x:parta-2",
        note: { text: "Anthony begins with a linguistic puzzle: how did languages from Ireland to India grow from one unwritten mother tongue? His archaeological story opens around 5600 BCE along the rivers west of the Black Sea steppes, where Neolithic farmers of the Criș culture met indigenous steppe hunter-gatherers. Across that frontier, foragers adopted domesticated cattle and sheep, setting a new pastoral world in motion.", narration: { src: "narration/books/horse-wheel-language/stop-1-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "9306af75e4" }, title: "The steppe frontier", images: [{ url: "/images/books/horse-wheel-language/1-1.webp", credit: "Максим Яковлєв, CC BY-SA 4.0, via Wikimedia Commons", caption: "Feather-grass steppe in southern Ukraine near the Black Sea, along the ancient frontier between early Balkan farmers and steppe foragers", source: "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%BE%D0%B2%D0%B8%D0%BB%D0%B0,_%D0%A2%D0%B0%D1%80%D1%83%D1%82%D0%B8%D0%BD%D1%81%D1%8C%D0%BA%D0%B8%D0%B9_%D1%81%D1%82%D0%B5%D0%BF,_%D0%A3%D0%BA%D1%80%D0%B0%D1%97%D0%BD%D0%B0.jpg" }] },
      },
      { entity: "dairying", year: -5_499, site: "dairying@1" },
      {
        entity: "copper-smelting",
        year: -4_999,
        site: "copper-smelting@1",
        note: { text: "West of the steppes, the villages of what archaeologists call Old Europe blossomed into the world's first great copper-mining civilization. At sites like Pločnik and the dazzling gold-filled cemetery of Varna, chiefs displayed dazzling wealth. Anthony traces how Balkan copper flowed east onto the grasslands, where exotic metal and growing cattle herds created the first ranked steppe chiefs.", narration: { src: "narration/books/horse-wheel-language/stop-3-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "11c2ddff86" }, title: "Cows, copper, and chiefs", images: [{ url: "/images/books/horse-wheel-language/3-1.webp", credit: "Gabriele Burchielli, CC BY 2.0, via Wikimedia Commons", caption: "Grave 43 of the Varna Necropolis in Bulgaria, the richest gold burial of fifth-millennium BCE Old Europe (Varna Archaeological Museum)", source: "https://commons.wikimedia.org/wiki/File:Grave_43_(Varna_Archaeology_Museum)_(36755886415).jpg" }, { url: "/images/books/horse-wheel-language/3-2.webp", credit: "Zde, CC BY-SA 4.0, via Wikimedia Commons", caption: "Copper Age gold ornaments and scepter fittings from the Varna Necropolis, 4600–4200 BCE (Varna Archaeological Museum)", source: "https://commons.wikimedia.org/wiki/File:Gold_treasure,_4600-4200_BC,_AM_Varna,_Varm24.jpg" }] },
      },
      { entity: "copper-smelting" },
      {
        entity: "cucuteni-trypillia",
        year: -3_699,
        site: "cucuteni-trypillia@x:talianki",
        note: { text: "On the western edge of the steppe, Cucuteni–Trypillia farmers built vast planned towns like Talianki, housing more than ten thousand people in concentric rings of painted clay houses. Anthony argues that after 4200 BCE, cooler, drier climates and raids by newly mounted steppe riders helped bring Old Europe's towns to an end, pushing early Anatolian-speaking migrants south toward the Danube and Turkey.", narration: { src: "narration/books/horse-wheel-language/stop-5-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "ef3a436244" }, title: "The mega-towns of Old Europe", images: [{ url: "/images/books/horse-wheel-language/5-1.webp", credit: "CristianChirita, CC BY-SA 3.0, via Wikimedia Commons", caption: "Scale reconstruction of a planned Cucuteni–Trypillia settlement on the forest-steppe frontier", source: "https://commons.wikimedia.org/wiki/File:ScaleRepoductionOfaCucutenivillage.JPG" }, { url: "/images/books/horse-wheel-language/5-2.webp", credit: "CristianChirita, CC BY-SA 3.0, via Wikimedia Commons", caption: "Reconstructed interior of a painted Cucuteni–Trypillia clay house", source: "https://commons.wikimedia.org/wiki/File:CucuteniInteriorReconstruction.JPG" }] },
      },
      { entity: "cucuteni-trypillia", year: -3_699, site: "cucuteni-trypillia@x:talianki" },
      {
        entity: "horse-domestication",
        year: -3_599,
        site: "horse-domestication@2",
        note: { text: "How do you prove people rode horses before saddles or metal bits existed? Anthony solved the puzzle with a microscope: horses that chew on a leather or bone bit develop distinctive bevelled wear on their front premolars. At Botai in northern Kazakhstan and across the steppes, he found bit-wear dating back to around 3500 BCE, showing that riding transformed herding and raiding millennia before chariots.", narration: { src: "narration/books/horse-wheel-language/stop-7-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "a2b87d31a8" }, title: "The tale of the teeth", images: [{ url: "/images/books/horse-wheel-language/7-1.webp", credit: "TheGreatSteppeWiki, CC BY-SA 4.0, via Wikimedia Commons", caption: "Horses grazing on the Ishim River steppe in northern Kazakhstan, close to the Botai heartland", source: "https://commons.wikimedia.org/wiki/File:Horses_in_Ishim_basin_near_Novoishimskoye.jpg" }, { url: "/images/books/horse-wheel-language/7-2.webp", credit: "Montanabw, CC BY-SA 4.0, via Wikimedia Commons", caption: "Horse skull showing the lower premolars where a bit leaves microscopic bevelled wear", source: "https://commons.wikimedia.org/wiki/File:Horse_teeth_skull_05.jpg" }] },
      },
      {
        entity: "funnelbeaker",
        year: -3_499,
        site: "funnelbeaker@x:bronocice",
        note: { text: "How can an unwritten language be dated? Anthony uses a word-clock. Proto-Indo-European has a shared vocabulary for axles, yokes, thills and wheels, alongside words for woolly sheep — technologies that appear together only after 3500 BCE. This ceramic pot from Bronocice in Poland carries the oldest known drawing of a four-wheeled wagon, giving the mother tongue a firm archaeological date.", narration: { src: "narration/books/horse-wheel-language/stop-8-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "e65cfc5242" }, title: "Wool, wheels, and a word-clock", images: [{ url: "/images/books/horse-wheel-language/8-1.webp", credit: "Ulamm, Public domain, via Wikimedia Commons", caption: "Drawing of the incised four-wheeled wagon motif on the Bronocice pot from Poland, about 3500–3350 BCE", source: "https://commons.wikimedia.org/wiki/File:Bronocice_drawn.png" }, { url: "/images/books/horse-wheel-language/8-2.webp", credit: "Gary Todd, CC0, via Wikimedia Commons", caption: "Neolithic spindle whorls used to spin yarn, a craft paired with the spread of woolly sheep", source: "https://commons.wikimedia.org/wiki/File:Neolithic_Spindle_Whorls,_Sickle,_and_Fish_Net_Weights.jpg" }] },
      },
      {
        entity: "invention-of-the-wheel",
        year: -3_499,
        site: "invention-of-the-wheel@1",
        note: { text: "Solid-wheeled wagons appeared almost simultaneously from Mesopotamia to northern Europe around 3500 to 3350 BCE, from Uruk's earliest clay pictographs to wagon ruts preserved under a burial mound at Flintbek. Wherever the first axle turned, Anthony argues it was on the treeless steppes that the wagon changed history, turning heavy ox-carts into mobile homes that unlocked the deep grasslands.", narration: { src: "narration/books/horse-wheel-language/stop-9-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "47f5341339" }, title: "Who invented the wheel?", images: [{ url: "/images/books/horse-wheel-language/9-1.webp", credit: "Public domain, via Wikimedia Commons", caption: "Early Mesopotamian solid-wheeled battle wagon inlaid in shell and lapis lazuli from Ur (British Museum)", source: "https://commons.wikimedia.org/wiki/File:Ur_chariot.jpg" }] },
      },
      { entity: "invention-of-the-wheel" },
      {
        entity: "bronze-age",
        year: -3_299,
        site: "bronze-age@1",
        note: { text: "Why did neighbouring peoples adopt Indo-European speech? Not only by conquest, Anthony argues, but through social institutions preserved in the language itself: guest-host hospitality, oath-bound alliances, and competitive funeral feasts where patrons distributed bronze daggers and cattle. Outsiders who wanted access to those prestige networks spoke the language of the feast.", narration: { src: "narration/books/horse-wheel-language/stop-11-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "f1bf232826" }, title: "Oaths, feasts, and bronze", images: [{ url: "/images/books/horse-wheel-language/11-1.webp", credit: "Яцюк Денис Анатольевич, CC BY-SA 4.0, via Wikimedia Commons", caption: "Excavated fourth-millennium BCE Maykop burial in the North Caucasus, where steppe herders encountered Near Eastern bronze and prestige goods", source: "https://commons.wikimedia.org/wiki/File:%D0%9F%D0%BE%D0%B3%D1%80%D0%B5%D0%B1%D0%B5%D0%BD%D0%B8%D0%B5_%D0%9C%D0%B0%D0%B9%D0%BA%D0%BE%D0%BF%D1%81%D0%BA%D0%BE%D0%B9_%D0%BA%D1%83%D0%BB%D1%8C%D1%82%D1%83%D1%80%D1%8B_(IV_%D1%82%D1%8B%D1%81._%D0%B4%D0%BE_%D0%BD.%D1%8D.)_%D0%B8_%D1%81%D1%80%D0%B5%D0%B4%D0%BD%D0%B5%D0%B2%D0%B5%D0%BA%D0%BE%D0%B2%D0%BE%D0%B5_%D0%BF%D0%BE%D0%B3%D1%80%D0%B5%D0%B1%D0%B5%D0%BD%D0%B8%D0%B5_(VIII-X_%D0%B2%D0%B2._%D0%BD.%D1%8D.).JPG" }, { url: "/images/books/horse-wheel-language/11-2.webp", credit: "Gary Todd, CC0, via Wikimedia Commons", caption: "Early Bronze Age European metal daggers, spears and blades, prestige objects exchanged in patron-client networks", source: "https://commons.wikimedia.org/wiki/File:Bronze_Age_Europe_Daggers,_Spears,_Knives_(28471823850).jpg" }] },
      },
      { entity: "bronze-age" },
      {
        entity: "cucuteni-trypillia",
        year: -3_099,
        site: "cucuteni-trypillia@x:usatovo",
        note: { text: "Near modern Odesa on the Black Sea coast, the Usatovo culture shows Anthony's model of language shift in action. Steppe chiefs buried under kurgan mounds with arsenical-bronze daggers presided over Trypillian-style villages making fine painted pottery. Through patron-client ties like these, steppe dialects spread across the old agricultural frontier without wiping out local communities.", narration: { src: "narration/books/horse-wheel-language/stop-13-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "b548fd97e5" }, title: "Usatovo: steppe patrons, village potters", images: [{ url: "/images/books/horse-wheel-language/13-1.webp", credit: "Iwona Dembicz et al., CC BY 4.0, via Wikimedia Commons", caption: "Prehistoric kurgan burial mounds rising over the southern Ukrainian steppe near the Black Sea", source: "https://commons.wikimedia.org/wiki/File:Kurgans_in_southern_Ukraine.png" }, { url: "/images/books/horse-wheel-language/13-2.webp", credit: "CryolophosaurusEllioti, CC BY 4.0, via Wikimedia Commons", caption: "Early Bronze Age bronze dagger from southeastern Europe (Archaeological Museum, Tirana)", source: "https://commons.wikimedia.org/wiki/File:Bronze_dagger_-_Archaeological_Museum_in_Tirana_1207.jpg" }] },
      },
      {
        entity: "yamnaya",
        year: -2_999,
        site: "yamnaya@x:lopatino",
        note: { text: "Around 3300 BCE the Yamnaya horizon united the steppes from the Urals to the Danube. Combining horseback riding with heavy four-wheeled ox-wagons, herders could now live year-round in the dry interior far from river valleys. In the Samara Valley, where Anthony himself excavated, Yamnaya graves under earthen kurgans mark the core homeland of late Proto-Indo-European.", narration: { src: "narration/books/horse-wheel-language/stop-14-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "82a36a19b3" }, title: "Wagon dwellers of the steppe", images: [{ url: "/images/books/horse-wheel-language/14-1.webp", credit: "Cseh, Molnár, Makó & Sümegi, CC0, via Wikimedia Commons", caption: "An earthen Yamnaya kurgan burial mound rising above the grasslands", source: "https://commons.wikimedia.org/wiki/File:Yamnaya_kurgan_in_Hungary.png" }] },
      },
      { entity: "yamnaya", year: -2_999, site: "yamnaya@x:lopatino" },
      {
        entity: "afanasievo",
        year: -2_979,
        site: "afanasievo@x:river-kuyum",
        note: { text: "One of the most astonishing leaps in prehistory carried Yamnaya-style herders over two thousand kilometres east across the Kazakh steppe to the Altai Mountains. Their Afanasievo culture kept the same kurgans, ochre burials, cattle and sheep. Anthony links this early eastward breakaway to the ancestors of the Tocharians, who left Indo-European manuscripts in western China's desert oases three millennia later.", narration: { src: "narration/books/horse-wheel-language/stop-16-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "3f3902bdb9" }, title: "East to the Altai: the Tocharians", images: [{ url: "/images/books/horse-wheel-language/16-1.webp", credit: "Alexandr frolov, CC BY-SA 4.0, via Wikimedia Commons", caption: "A horse on the high steppe of the Altai Mountains, eastern destination of the Afanasievo migration", source: "https://commons.wikimedia.org/wiki/File:Horse_Altai_05.jpg" }, { url: "/images/books/horse-wheel-language/16-2.webp", credit: "Public domain, via Wikimedia Commons", caption: "Tocharian B manuscript from the Tarim Basin, a descendant of the easternmost branch of Indo-European", source: "https://commons.wikimedia.org/wiki/File:Tocharian_B_Love_Poem.jpg" }] },
      },
      { entity: "afanasievo", year: -2_979, site: "afanasievo@x:river-kuyum" },
      {
        entity: "yamnaya",
        year: -2_879,
        site: "yamnaya@x:ketegyhaza",
        note: { text: "Moving west, Yamnaya herders poured up the Danube valley into the grasslands of eastern Hungary, raising thousands of burial mounds across the Great Hungarian Plain around 2900 BCE. Anthony suggests these migrants carried the dialects that eventually grew into Italic and Celtic, planting steppe customs and speech deep inside central Europe.", narration: { src: "narration/books/horse-wheel-language/stop-18-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "a43f03000d" }, title: "Kurgans on the Danube", images: [{ url: "/images/books/horse-wheel-language/18-1.webp", credit: "Andrew69., CC BY-SA 3.0, via Wikimedia Commons", caption: "A kunhalom steppe burial mound on the Great Hungarian Plain, where Yamnaya herders settled around 2900 BCE", source: "https://commons.wikimedia.org/wiki/File:Kunhalom_F%C3%BCl%C3%B6psz%C3%A1ll%C3%A1s.jpg" }] },
      },
      {
        entity: "corded-ware",
        year: -2_499,
        site: "corded-ware@x:esperstedt",
        note: { text: "Across northern Europe from the Rhine to the Volga, the Corded Ware horizon spread single graves under mounds, stone battle-axes and cord-impressed beakers. Anthony traces how steppe pastoralists mixed with local forest farmers to forge the ancestors of the Germanic and Balto-Slavic languages, a migration dramatically confirmed by ancient DNA eight years after the book appeared.", narration: { src: "narration/books/horse-wheel-language/stop-19-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "0efc720736" }, title: "The Corded Ware transformation", images: [{ url: "/images/books/horse-wheel-language/19-1.webp", credit: "Paul Höfer, Public domain, via Wikimedia Commons", caption: "Corded Ware beakers, amphorae and stone battle-axes excavated from a burial mound in central Germany", source: "https://commons.wikimedia.org/wiki/File:Schneiderberg_Funde.jpg" }] },
      },
      { entity: "corded-ware", year: -2_499, site: "corded-ware@x:esperstedt" },
      {
        entity: "bell-beaker",
        year: -2_299,
        site: "bell-beaker@x:amesbury",
        note: { text: "Soon after, the Bell Beaker package of drinking vessels, copper daggers and archery gear swept across western Europe all the way to Britain and Ireland. Alongside Corded Ware, it completed the transformation of Europe's Atlantic fringe, carrying steppe ancestry, feasting rituals and Indo-European speech to the edge of the ocean.", narration: { src: "narration/books/horse-wheel-language/stop-21-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "9fe0583431" }, title: "Beakers to the Atlantic", images: [{ url: "/images/books/horse-wheel-language/21-1.webp", credit: "Rijksmuseum van Oudheden, Leiden, CC BY 3.0, via Wikimedia Commons", caption: "Polished stone archer's wristguard of the Bell Beaker culture from the Netherlands (Rijksmuseum van Oudheden)", source: "https://commons.wikimedia.org/wiki/File:Stone_wristguard,_Bell_Beaker_culture,_Netherlands.png" }, { url: "/images/books/horse-wheel-language/21-2.webp", credit: "Tylwyth Eldar, CC BY-SA 4.0, via Wikimedia Commons", caption: "Tanged copper daggers of the Bell Beaker package", source: "https://commons.wikimedia.org/wiki/File:Bell_Beaker_copper_daggers_1.jpg" }] },
      },
      { entity: "bell-beaker", year: -2_299, site: "bell-beaker@x:amesbury" },
      {
        entity: "horse-domestication",
        year: -2_199,
        site: "horse-domestication@1",
        note: { text: "Ancient DNA has added a striking postscript to Anthony's tale. While Botai herders tamed horses early in Kazakhstan, every modern domestic horse descends from a population bred here on the Volga–Don steppes around 2200 BCE, selected for stronger backs and calmer temperaments just in time to pull the first light war chariots.", narration: { src: "narration/books/horse-wheel-language/stop-23-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "ef2d873d8d" }, title: "The steppe horse", images: [{ url: "/images/books/horse-wheel-language/23-1.webp", credit: "Игорь Шпиленок, CC BY-SA 3.0, via Wikimedia Commons", caption: "Free-ranging steppe horses in the Rostovsky Nature Reserve on the Don–Volga grasslands", source: "https://commons.wikimedia.org/wiki/File:Wild_horses_in_Rostovsky_nature_reserve.jpg" }, { url: "/images/books/horse-wheel-language/23-2.webp", credit: "Le.Loup.Gris, CC BY-SA 3.0, via Wikimedia Commons", caption: "Feather-grass steppe of the Pontic–Caspian grasslands, homeland of the modern domestic horse", source: "https://commons.wikimedia.org/wiki/File:Stipa_lessingiana_habitat.jpg" }] },
      },
      { entity: "horse-domestication", site: "horse-domestication@1" },
      {
        entity: "sintashta",
        year: -1_979,
        site: "sintashta@x:stepnoe",
        note: { text: "East of the Ural Mountains around 2100 BCE, the Sintashta people built circular fortified towns, smelted vast quantities of copper, and invented the light spoked-wheel war chariot. In graves like Krivoe Ozero and Sintashta, warriors were buried with paired horses, bone cheek-pieces, bronze weapons and chariot wheels, funeral rites that Anthony compares directly to the oldest hymns of the Rigveda.", narration: { src: "narration/books/horse-wheel-language/stop-25-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "cc1e1cbc39" }, title: "Chariot warriors of the Urals", images: [{ url: "/images/books/horse-wheel-language/25-1.webp", credit: "ZolanPro, CC BY 4.0, via Wikimedia Commons", caption: "Aerial view of the circular fortified Sintashta settlement of Arkaim in the southern Urals", source: "https://commons.wikimedia.org/wiki/File:%D0%9F%D0%BE%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%90%D1%80%D0%BA%D0%B0%D0%B8%D0%BC._%D0%90%D1%8D%D1%80%D0%BE%D1%84%D0%BE%D1%82%D0%BE%D1%81%D0%BD%D0%B8%D0%BC%D0%BE%D0%BA.jpg" }, { url: "/images/books/horse-wheel-language/25-2.webp", credit: "Stanislav Grigoriev, CC BY-SA 4.0, via Wikimedia Commons", caption: "Ground plans of the circular fortified Sintashta settlements of Arkaim and Sintashta", source: "https://commons.wikimedia.org/wiki/File:Sintashta_culture,_Arkaim_and_Sintashta_settlement_ground_plans.png" }] },
      },
      { entity: "sintashta", year: -1_949, site: "sintashta@x:bulanovo" },
      {
        entity: "andronovo",
        year: -1_599,
        site: "andronovo@x:kytmanovo",
        note: { text: "From the Sintashta heartland, the Andronovo horizon spread east and south across Central Asia, turning the steppes into a Bronze Age bridge linking China, Iran and the Near East. Its herders traded tin and horses with the oasis cities of Bactria and Margiana, carrying early Indo-Iranian speech toward Persia and northern India.", narration: { src: "narration/books/horse-wheel-language/stop-27-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "0162a6d46e" }, title: "Across the Eurasian bridge", images: [{ url: "/images/books/horse-wheel-language/27-1.webp", credit: "John Pavelka, CC BY 2.0, via Wikimedia Commons", caption: "Horse burial excavated at Gonur Depe in the Bactria–Margiana oasis zone, where steppe herders met Central Asian towns", source: "https://commons.wikimedia.org/wiki/File:Horse_Burial_at_Gonur_Depe_(41653787354).jpg" }, { url: "/images/books/horse-wheel-language/27-2.webp", credit: "David Stanley, CC BY 2.0, via Wikimedia Commons", caption: "Mud-brick ruins of Gonur Depe in Turkmenistan, a Bronze Age oasis hub linked to the Andronovo steppe", source: "https://commons.wikimedia.org/wiki/File:Gonur_ruins.jpg" }] },
      },
      { entity: "andronovo", year: -1_599, site: "andronovo@x:kytmanovo" },
      {
        entity: "hittites",
        year: -1_549,
        note: { text: "When Indo-European finally enters written history on clay tablets in Anatolia, it is in the archives of the Hittites. Because Hittite lacks several grammatical changes shared by all other branches, linguists conclude Anatolian split off earliest, showing how steppe languages had already branched across western Asia centuries before the first empires wrote them down.", narration: { src: "narration/books/horse-wheel-language/stop-29-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "a86385a84b" }, title: "The oldest written voices", images: [{ url: "/images/books/horse-wheel-language/29-1.webp", credit: "Mx. Granger, CC0, via Wikimedia Commons", caption: "Hittite cuneiform clay tablet, preserving the oldest attested Indo-European language", source: "https://commons.wikimedia.org/wiki/File:Hittite_Cuneiform_Tablet-_Legal_Deposition(%3F).jpg" }, { url: "/images/books/horse-wheel-language/29-2.webp", credit: "Bernard Gagnon, CC BY-SA 3.0, via Wikimedia Commons", caption: "The King's Gate at Hattusa, capital of the Hittite Empire in central Anatolia", source: "https://commons.wikimedia.org/wiki/File:King%27s_Gate,_Hattusa.jpg" }] },
      },
      { entity: "hittites", year: -1_549 },
      {
        entity: "mitanni",
        year: -1_399,
        note: { text: "One of Anthony's most vivid proofs comes from northern Syria, where the kingdom of Mitanni was ruled by kings with Indo-Aryan names who swore treaties by the Vedic gods Indra, Mitra, Varuna and the Nasatyas. Their master horse-trainer, Kikkuli, wrote a chariot-training manual using Old Indic numbers for laps, showing how steppe chariot elites rode far south into the Near East.", narration: { src: "narration/books/horse-wheel-language/stop-31-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "ad598ab67b" }, title: "Vedic gods in Syria", images: [{ url: "/images/books/horse-wheel-language/31-1.webp", credit: "Osama Shukir Muhammed Amin FRCP(Glasg), CC BY-SA 4.0, via Wikimedia Commons", caption: "Clay tablet of Kikkuli's chariot-horse training manual, using Indo-Aryan terms (Pergamon Museum, Berlin)", source: "https://commons.wikimedia.org/wiki/File:Kikkuli_text._Clay_tablet,_a_training_program_for_chariot_horses._Purchase,_provenance_unknown._14th_century_BCE._Pergamon_Museum,_Berlin,_Germany.jpg" }, { url: "/images/books/horse-wheel-language/31-2.webp", credit: "Dosseman, CC BY-SA 4.0, via Wikimedia Commons", caption: "Cylinder seal of the Mitanni period from upper Mesopotamia (Diyarbakır Museum)", source: "https://commons.wikimedia.org/wiki/File:Diyarbak%C4%B1r_Thematic_Exhibitions_in_Gendarmerie_Building_Cylinder_seal_Mitanni_Period_2000-1550_BC_in_2024_6786.jpg" }] },
      },
      {
        entity: "mycenaean-greece",
        year: -1_299,
        note: { text: "Across the Aegean, Mycenaean palaces kept inventories in Linear B, the earliest written Greek, counting bronze-rimmed chariot wheels and horses by the hundreds. From the shaft graves of Mycenae to the royal courts of Anatolia and Egypt, the light spoked-wheel chariot born on the Ural steppes had become the signature status symbol of Bronze Age kings.", narration: { src: "narration/books/horse-wheel-language/stop-32-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "0be2d83b00" }, title: "Chariots and Linear B", images: [{ url: "/images/books/horse-wheel-language/32-1.webp", credit: "Zde, CC BY-SA 4.0, via Wikimedia Commons", caption: "Mycenaean painted krater depicting a horse-drawn spoked-wheel chariot, from Tiryns (Archaeological Museum of Nafplio)", source: "https://commons.wikimedia.org/wiki/File:Krater_with_chariot_scene,_Tiryns,_14th_c_BC,_AM_of_Nafplio,_202144.jpg" }, { url: "/images/books/horse-wheel-language/32-2.webp", credit: "Zde, CC BY-SA 4.0, via Wikimedia Commons", caption: "Mycenaean chariot krater found at Enkomi, 14th century BCE (British Museum)", source: "https://commons.wikimedia.org/wiki/File:Mycenaean_potery_krater,_horse-drawn_chariot,_1350-1300_BC,_Enkomi,_BM_Cat_Vases_C340,_142833.jpg" }] },
      },
      { entity: "mycenaean-greece", year: -1_299 },
      {
        entity: "scythia",
        year: -599,
        note: { text: "Only after 1000 BCE, with iron bits, compound bows and true cavalry, did horseback warriors finally displace the chariot and turn the steppes into the realm of full nomads like the Scythians. By then, Anthony concludes, the Bronze Age revolution of horse, wheel and language had already reshaped Eurasia from the Atlantic to the Ganges.", narration: { src: "narration/books/horse-wheel-language/stop-34-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "a25fd3c266" }, title: "Riders of the Iron Age steppe", images: [{ url: "/images/books/horse-wheel-language/34-1.webp", credit: "Elekes Andor, CC BY 4.0, via Wikimedia Commons", caption: "Scythian gold stag plaque, emblem of the Iron Age nomadic horsemen of the steppes", source: "https://commons.wikimedia.org/wiki/File:Scythian_gold_stag.jpg" }, { url: "/images/books/horse-wheel-language/34-2.webp", credit: "Gary Todd, CC0, via Wikimedia Commons", caption: "Scythian gold plaques from the Eurasian steppes", source: "https://commons.wikimedia.org/wiki/File:Scythian_Gold_(28620979442).jpg" }] },
      },
    ],
  },
  {
    id: "who-we-are",
    title: "Who We Are and How We Got Here",
    book: {
      title: "Who We Are and How We Got Here: Ancient DNA and the New Science of the Human Past",
      author: "David Reich",
      year: 2018,
      publisher: "Oxford University Press",
      link: "https://en.wikipedia.org/wiki/Who_We_Are_and_How_We_Got_Here",
      cover: { url: "/images/books/who-we-are.webp", credit: "Cover © Oxford University Press" },
    },
    blurb: "David Reich's inside account of the ancient DNA revolution: how genomes extracted from long-dead bones overturned the myth of pure populations and rewrote the human story on every continent.",
    synopsis: "For decades archaeologists and geneticists had to guess at the deep human past from stone tools, pots and the DNA of living people alone. Then, beginning around 2010, scientists learned how to sequence whole genomes from bones tens of thousands of years old. In Who We Are and How We Got Here, Harvard geneticist David Reich tells the story of that revolution from inside one of the labs that led it. Again and again, ancient DNA overturned long-held certainties: revealing vanished ghost populations, interbreeding with Neanderthals and Denisovans, and vast, repeated migrations that remade Europe, India, East Asia, the Americas, the Pacific and Africa. No human population is pure, Reich shows; every one of us is a recent mixture of peoples who were once far apart.",
    closing: "If the ancient DNA revolution teaches one overarching lesson, Reich concludes, it is that there has never been a single, static purity in human history. Over hundreds of thousands of years, branches of the human family separated, met again, and mixed — and in our genomes, all of those journeys survive.",
    dna: "y",
    paleo: true,
    // Book stops (with a note) and the atlas's own cards, mixed in date order. Notes drafted from the book's
    // published summaries and the evidence it discusses (docs/book-tours.md); Rob checks each against the book.
    music: { src: "music/tours/who-we-are-v1.mp3", credit: "Music: \"Passage Of Time\" by Scott Buckley (scottbuckley.com.au), CC BY 4.0" },
    announcement: { src: "narration/tours/who-we-are-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "1fcaf17836" },
    closingNarration: { src: "narration/tours/who-we-are-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "6b574acd6f" },
    synopsisNarration: { src: "narration/books/who-we-are/synopsis-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "7d054f1933" },
    stops: [
      {
        entity: "neanderthal",
        year: -429_999,
        site: "neanderthal@1",
        note: { text: "In a deep cave shaft in the Atapuerca hills of northern Spain lie the bones of at least twenty-eight hominins from about 430,000 years ago, the oldest human remains ever to yield ancient DNA. Reich recalls the surprise when their mitochondrial DNA first looked Denisovan, before nuclear DNA proved they were already early Neanderthals — showing that Neanderthals and Denisovans shared a common Eurasian root that had already split from our own ancestors.", narration: { src: "narration/books/who-we-are/stop-1-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "e504f03913" }, title: "Sima de los Huesos: the oldest human DNA", images: [{ url: "/images/books/who-we-are/1-1.webp", credit: "Jl FilpoC, CC BY-SA 4.0, via Wikimedia Commons", caption: "Skull and mandible from the Sima de los Huesos in the Atapuerca hills, Spain, about 430,000 years old", source: "https://commons.wikimedia.org/wiki/File:Cr%C3%A1neo_y_mand%C3%ADbula_de_Homo_heidelbergensis_(Atapuerca).jpg" }, { url: "/images/books/who-we-are/1-2.webp", credit: "Dorieo, CC BY-SA 4.0, via Wikimedia Commons", caption: "Cast of an adult man's pelvis from the Sima de los Huesos, found in 1994", source: "https://commons.wikimedia.org/wiki/File:Pelvis_masculina_(Elvis)._Sima_de_los_Huesos.jpg" }] },
      },
      {
        entity: "homo-sapiens",
        year: -313_050,
        site: "homo-sapiens@1",
        note: { text: "For a generation, popular science told human origins through Mitochondrial Eve, a single maternal line out of thousands. Reich opens by explaining why the whole genome is far richer: because our chromosomes snip and recombine at every generation, each of us carries a mosaic of tens of thousands of independent ancestral trees, reaching back across Africa past 300,000 years ago, when early modern humans lived at sites like Jebel Irhoud.", narration: { src: "narration/books/who-we-are/stop-2-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "be343b273b" }, title: "More than Mitochondrial Eve", images: [{ url: "/images/books/who-we-are/2-1.webp", credit: "Ryan Somma, CC BY-SA 2.0, via Wikimedia Commons", caption: "Cast of the Jebel Irhoud 1 cranium from Morocco, dated to around 315,000 years ago (Smithsonian National Museum of Natural History)", source: "https://commons.wikimedia.org/wiki/File:Jebel_Irhoud_1-Homo_Sapiens.jpg" }, { url: "/images/books/who-we-are/2-2.webp", credit: "Andreas Bolzer et al. (PLoS Biology 2005), CC BY 2.5, via Wikimedia Commons", caption: "Human chromosomes under fluorescence microscopy: unlike mitochondrial DNA, the nuclear genome carries thousands of independent ancestral lines shuffled at every generation", source: "https://commons.wikimedia.org/wiki/File:PLoSBiol3.5.Fig7ChromosomesAluFish.jpg" }] },
      },
      { entity: "modern-humans-emerge" },
      {
        entity: "denisovan",
        year: -159_999,
        site: "denisovan@1",
        note: { text: "In 2010 DNA extracted from a tiny fragment of a child's pinky bone in Denisova Cave in the Altai Mountains revealed a human group no fossil hunter had predicted. Neither Neanderthal nor modern human, the Denisovans were the first hominin population discovered from a genome alone — and their DNA also held traces of a still older 'super-archaic' human lineage that had branched off more than a million years earlier.", narration: { src: "narration/books/who-we-are/stop-4-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "1ab93f3df5" }, title: "A new human from a pinky bone", images: [{ url: "/images/books/who-we-are/4-1.webp", credit: "Thilo Parg, CC BY-SA 4.0, via Wikimedia Commons", caption: "The Denisova 4 upper molar excavated in Denisova Cave, whose enormous roots and ancient DNA confirmed the Denisovans as a distinct human population", source: "https://commons.wikimedia.org/wiki/File:Denisova_4_molar_1.jpg" }, { url: "/images/books/who-we-are/4-2.webp", credit: "Igor Savin, Public domain, via Wikimedia Commons", caption: "The Anuy River valley in the Altai Mountains of southern Siberia, where Denisova Cave overlooks the river", source: "https://commons.wikimedia.org/wiki/File:Anuy_001.jpg" }] },
      },
      { entity: "denisovan", year: -159_999, site: "denisovan@1" },
      {
        entity: "sahul-seafaring",
        note: { text: "The biggest shock from the Denisova genome came when Reich and his colleagues tested who carries Denisovan DNA today. Almost none turned up in Europe, and only a fraction of a percent in mainland China — yet Indigenous New Guineans, Aboriginal Australians and Philippine Ayta carry four to six percent Denisovan ancestry, proving their ancestors met and mixed with southern Denisovans thousands of kilometres from Siberia before crossing the sea to Sahul.", narration: { src: "narration/books/who-we-are/stop-6-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "9ab1e29138" }, title: "Denisovan legacies in Sahul", images: [{ url: "/images/books/who-we-are/6-1.webp", credit: "Sherwin John Carlquist, CC BY 4.0, via Wikimedia Commons", caption: "Forested valleys of the Central Highlands of Papua New Guinea, whose Indigenous peoples carry four to six percent Denisovan DNA", source: "https://commons.wikimedia.org/wiki/File:(Aerial_view_of_Central_Highlands,_Papua_New_Guinea)_-_DPLA_-_41b64ff8aab91bdbd6f8fad149905c27.jpg" }, { url: "/images/books/who-we-are/6-2.webp", credit: "Rueparadis, CC BY-SA 4.0, via Wikimedia Commons", caption: "The eroded lunette at Lake Mungo in Australia, where early modern humans lived forty thousand years ago after their ancestors mixed with Denisovans on the way to Sahul", source: "https://commons.wikimedia.org/wiki/File:Lake_Mungo_lunette.jpg" }] },
      },
      {
        entity: "archaic-human-admixture",
        site: "archaic-human-admixture@1",
        note: { text: "Before 2010 most specialists doubted that Neanderthals and modern humans had left any lasting children together. Using bones from Vindija Cave in Croatia, Svante Pääbo's team and Reich's consortium proved that everyone with ancestry outside sub-Saharan Africa carries roughly two percent Neanderthal DNA — alongside vast 'Neanderthal deserts' on our X chromosomes where natural selection weeded out genes that caused hybrid male infertility.", narration: { src: "narration/books/who-we-are/stop-7-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "11e42962b3" }, title: "The Neanderthal within", images: [{ url: "/images/books/who-we-are/7-1.webp", credit: "Thilo Parg, CC BY-SA 4.0, via Wikimedia Commons", caption: "Entrance to Vindija Cave in northern Croatia, where three small Neanderthal bone fragments yielded the draft Neanderthal nuclear genome", source: "https://commons.wikimedia.org/wiki/File:Vindija_Cave_1.jpg" }, { url: "/images/books/who-we-are/7-2.webp", credit: "Hajdinjak et al. (Nature 2021), CC BY 4.0, via Wikimedia Commons", caption: "Stretches of Neanderthal DNA (blue) across the chromosomes of early modern humans in Eurasia", source: "https://commons.wikimedia.org/wiki/File:Geographical_distribution_of_Neanderthal_archaeological_sites_and_genome-wide_distribution_of_Neanderthal_alleles_in_the_genomes_of_ancient_modern_humans.webp" }] },
      },
      { entity: "archaic-human-admixture" },
      {
        entity: "homo-sapiens",
        year: -39_999,
        site: "homo-sapiens@9",
        note: { text: "Because chromosomes shuffle at every generation, the length of Neanderthal DNA segments acts like a stopwatch. A 45,000-year-old femur from Ust'-Ishim in Siberia clocked the main Neanderthal interbreeding to roughly 54,000 to 49,000 years ago, while a 40,000-year-old jaw from Peștera cu Oase in Romania carried giant Neanderthal blocks spanning third-chromosomes — from a Neanderthal ancestor just four to six generations back, on a pioneer branch that died out without leaving descendants in later Europeans.", narration: { src: "narration/books/who-we-are/stop-9-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "e51a9040f8" }, title: "Peștera cu Oase and Ust'-Ishim", images: [{ url: "/images/books/who-we-are/9-1.webp", credit: "Daniela Hitzemann, CC BY-SA 4.0, via Wikimedia Commons", caption: "Facial reconstruction of the early modern human from Peștera cu Oase in Romania, who had a Neanderthal ancestor just four to six generations back", source: "https://commons.wikimedia.org/wiki/File:Homo_sapiens_sapiens,_Oase,_Rum%C3%A4nien_(Daniela_Hitzemann).jpg" }, { url: "/images/books/who-we-are/9-2.webp", credit: "CRamosAcosta, CC BY-SA 4.0, via Wikimedia Commons", caption: "The 45,000-year-old femur of Ust'-Ishim man from western Siberia, whose long segments of Neanderthal DNA dated the main interbreeding between Neanderthals and modern humans", source: "https://commons.wikimedia.org/wiki/File:Femur_ust-ishim_2.jpg" }] },
      },
      {
        entity: "homo-sapiens",
        year: -38_999,
        site: "homo-sapiens@10",
        note: { text: "Just southwest of Beijing, a 40,000-year-old skeleton from Tianyuan Cave yielded the earliest nuclear genome from eastern Asia. Reich notes that even at that early date, the Tianyuan hunter was already genetically closer to present-day East Asians and Native Americans than to ancient Europeans — showing how quickly modern human bands split into eastern and western Eurasian lineages after leaving Africa.", narration: { src: "narration/books/who-we-are/stop-10-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "3301756306" }, title: "Tianyuan Cave: the East Asian branch", images: [{ url: "/images/books/who-we-are/10-1.webp", credit: "Jonathan Chen, CC BY 4.0, via Wikimedia Commons", caption: "Casts of the 40,000-year-old Tianyuan Cave fossils from near Beijing, the oldest nuclear genome sequenced from eastern Asia (Paleozoological Museum of China)", source: "https://commons.wikimedia.org/wiki/File:Tianyuan_Man_IVPP.jpg" }, { url: "/images/books/who-we-are/10-2.webp", credit: "Mutt, CC BY-SA 4.0, via Wikimedia Commons", caption: "Limestone hills at Zhoukoudian near Tianyuan Cave, southwest of Beijing", source: "https://commons.wikimedia.org/wiki/File:Zhoukoudian_Upper_Cave.jpg" }] },
      },
      {
        entity: "gravettian",
        year: -29_999,
        site: "gravettian@1",
        note: { text: "One of Reich's proudest detective stories began with a statistical anomaly: living Europeans and Native Americans shared genetic drift that could only be explained by a vanished northern 'ghost population' he named the Ancient North Eurasians. A year later, DNA from a 24,000-year-old boy buried with ivory ornaments at Mal'ta near Lake Baikal confirmed the ghost in the flesh — a mammoth-steppe lineage related to the Ice Age hunters of Russia that contributed heavily to both Europe and the Americas.", narration: { src: "narration/books/who-we-are/stop-11-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "5548fe7e9f" }, title: "Ghost of the mammoth steppe", images: [{ url: "/images/books/who-we-are/11-1.webp", credit: "José-Manuel Benito Álvarez, Public domain, via Wikimedia Commons", caption: "Upper Paleolithic burial at Sunghir, Russia, about 30,000 years old, adorned with thousands of mammoth-ivory beads", source: "https://commons.wikimedia.org/wiki/File:Sunghir-tumba_paleol%C3%ADtica.jpg" }, { url: "/images/books/who-we-are/11-2.webp", credit: "Robert G. Bednarik, CC BY-SA 3.0, via Wikimedia Commons", caption: "Carved mammoth-ivory figurines from Mal'ta near Lake Baikal in Siberia, where a 24,000-year-old boy's genome confirmed Reich's predicted Ancient North Eurasian ghost population", source: "https://commons.wikimedia.org/wiki/File:Figurines_from_central_Siberia_Mal%27ta_No._13_(left)_and_Mal%27ta_No._27_(right).jpg" }] },
      },
      { entity: "gravettian", year: -29_999, site: "gravettian@1" },
      {
        entity: "peopling-of-the-americas",
        note: { text: "Ancient DNA shows that the founders of the Americas formed in Ice Age Siberia when an East Asian population mixed with Ancient North Eurasians, inheriting about one-third of their genome from that northern steppe lineage before crossing Beringia. Yet in Amazonia, Reich's lab uncovered a further puzzle: a subtle extra affinity to Indigenous Australians and New Guineans, which he dubs 'Population Y', pointing to more than one ancestral stream entering the Americas.", narration: { src: "narration/books/who-we-are/stop-13-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "ba18febfcc" }, title: "Beringia and Population Y", images: [{ url: "/images/books/who-we-are/13-1.webp", credit: "U.S. National Park Service, Public domain, via Wikimedia Commons", caption: "Bathymetric map of the Beringia land bridge that linked Siberia and Alaska during the Last Glacial Maximum", source: "https://commons.wikimedia.org/wiki/File:Beringia-Map_Bathymetry_web72_final.png" }, { url: "/images/books/who-we-are/13-2.webp", credit: "Iriarte et al. (Philosophical Transactions B 2022), CC BY 4.0, via Wikimedia Commons", caption: "Early rock paintings at Serranía de la Lindosa on the edge of the Colombian Amazon, where some Indigenous groups carry the Australasian-related 'Population Y' ancestry signal", source: "https://commons.wikimedia.org/wiki/File:Serrania_de_la_Lindosa_rock_paintings_-_Iriarte_et_al_2022.jpg" }] },
      },
      { entity: "peopling-of-the-americas" },
      {
        entity: "homo-sapiens",
        year: -11_999,
        site: "homo-sapiens@34",
        note: { text: "Even during the Ice Age, Europe's population was repeatedly overturned. Around 14,000 years ago, as the glaciers began to retreat, a new hunter-gatherer lineage represented by the burial at Ripari Villabruna in northern Italy swept across western Europe, largely replacing the older Magdalenian cave painters. These Western Hunter-Gatherers — including Britain's famous Cheddar Man — combined dark skin with blue eyes and held the continent for the next six millennia.", narration: { src: "narration/books/who-we-are/stop-15-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "2ad80dbe8f" }, title: "Villabruna: Europe's blue-eyed foragers", images: [{ url: "/images/books/who-we-are/15-1.webp", credit: "Emőke Dénes, CC BY-SA 4.0, via Wikimedia Commons", caption: "The skeleton of Cheddar Man from Gough's Cave in Somerset, a member of the Western Hunter-Gatherer lineage that spread across Europe after 14,000 years ago with dark skin and blue eyes (Natural History Museum, London)", source: "https://commons.wikimedia.org/wiki/File:Em_-_Cheddar_Man_-_2.jpg" }, { url: "/images/books/who-we-are/15-2.webp", credit: "Geni, CC BY-SA 4.0, via Wikimedia Commons", caption: "Cranium of Cheddar Man, whose genome was extracted from the dense petrous bone of his inner ear (Natural History Museum, London)", source: "https://commons.wikimedia.org/wiki/File:Cheddar_man_skull.jpg" }] },
      },
      {
        entity: "natufian",
        year: -11_999,
        site: "natufian@1",
        note: { text: "Heat destroys DNA, so the Near East stayed a genomic blank until researchers discovered that the dense petrous bone of the inner ear preserves up to a hundred times more ancient DNA. Sequencing the first genomes from the Fertile Crescent revealed a shock: Natufian foragers in the Levant, early farmers in Anatolia, and early herders in Iran's Zagros Mountains were as genetically distinct from one another as Europeans and East Asians are today, and all carried heavy ancestry from a deep 'Basal Eurasian' ghost lineage that lacked Neanderthal DNA.", narration: { src: "narration/books/who-we-are/stop-16-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "21c9fe5f27" }, title: "Three roots of Near Eastern farming", images: [{ url: "/images/books/who-we-are/16-1.webp", credit: "Welleschik, CC BY-SA 3.0, via Wikimedia Commons", caption: "The petrous pyramid of the human temporal bone (highlighted in green), whose dense bone preserves up to a hundred times more ancient DNA in warm climates like the Near East", source: "https://commons.wikimedia.org/wiki/File:Temporal_bone3.jpg" }, { url: "/images/books/who-we-are/16-2.webp", credit: "DmitTrix, CC0, via Wikimedia Commons", caption: "Entrance to El-Wad Cave on Mount Carmel, where Natufian hunter-gatherers lived before agriculture began in the Levant", source: "https://commons.wikimedia.org/wiki/File:El-Wad_Cave,_Nahal_Me%27arot,_Israel_-_2019-12-21_-_DSCN6888.jpg" }] },
      },
      { entity: "natufian", year: -11_999, site: "natufian@1" },
      {
        entity: "clovis",
        year: -10_999,
        site: "clovis@4",
        note: { text: "At the Anzick rock shelter in Montana, a 12,600-year-old toddler buried beneath red ochre and more than a hundred Clovis stone and bone tools yielded the oldest complete genome from the Americas. The child's DNA proved that the makers of fluted Clovis points were directly ancestral to Indigenous peoples across Central and South America, while showing that First Peoples had already split into northern and southern branches during the Ice Age.", narration: { src: "narration/books/who-we-are/stop-18-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "a9c6b8e1af" }, title: "Anzick: the Clovis child", images: [{ url: "/images/books/who-we-are/18-1.webp", credit: "Mike Peel, CC BY-SA 4.0, via Wikimedia Commons", caption: "Fluted stone Clovis spear point, about 13,000 years old (British Museum)", source: "https://commons.wikimedia.org/wiki/File:Clovis_spear_point,_British_Museum.jpg" }, { url: "/images/books/who-we-are/18-2.webp", credit: "Montanabw, CC BY-SA 4.0, via Wikimedia Commons", caption: "The Crazy Mountains rising above the Shields River valley region of southwestern Montana, near the Anzick rock shelter burial", source: "https://commons.wikimedia.org/wiki/File:Crazies_2019_01.jpg" }] },
      },
      { entity: "clovis", year: -10_999, site: "clovis@4" },
      {
        entity: "homo-sapiens",
        year: -10_999,
        site: "homo-sapiens@32",
        note: { text: "At Iwo Eleru in Nigeria, a 13,000-year-old skull combines modern human anatomy with archaic-looking traits, a physical clue to what Reich calls Africa's deep, vanished population structure. Before farming and herding expansions swept the continent over the last few millennia, Africa held deeply diverged forager lineages — including ghost populations that separated before Neanderthals and mixed back into West Africans.", narration: { src: "narration/books/who-we-are/stop-20-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "853a2833b5" }, title: "Iwo Eleru: Africa's vanished diversity", images: [{ url: "/images/books/who-we-are/20-1.webp", credit: "Frederick E. Grine, CC BY-SA 3.0, via Wikimedia Commons", caption: "The Late Pleistocene Hofmeyr skull from South Africa, part of the fossil record of Africa's deep hunter-gatherer diversity before agricultural expansions", source: "https://commons.wikimedia.org/wiki/File:Hofmeyr_Skull.jpg" }, { url: "/images/books/who-we-are/20-2.webp", credit: "Aaron P. Ragsdale et al. (Nature 2023), CC BY 4.0, via Wikimedia Commons", caption: "Genomic diversity across African populations, preserving deep lineages and ancient mixtures older than the Out-of-Africa expansion", source: "https://commons.wikimedia.org/wiki/File:Genetic_diversity_across_Africa.webp" }] },
      },
      {
        entity: "homo-sapiens",
        year: -6_599,
        site: "homo-sapiens@42",
        note: { text: "When an 8,500-year-old skeleton washed out of the Columbia River bank at Kennewick in 1996, anthropologists measuring his skull claimed he looked unlike modern Native Americans, sparking a twenty-year court battle. Whole-genome sequencing proved the skull measurements wrong: the Ancient One was closely related to local Native American tribes, who reburied him in 2017. Reich uses the case to show how thoroughly genomes outstrip skull typology — and why geneticists must work respectfully with Indigenous communities.", narration: { src: "narration/books/who-we-are/stop-21-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "257f219660" }, title: "Kennewick Man (the Ancient One)", images: [{ url: "/images/books/who-we-are/21-1.webp", credit: "formulanone, CC BY-SA 2.0, via Wikimedia Commons", caption: "Aerial view of the Columbia River at Kennewick, Washington, where the 8,500-year-old remains of the Ancient One eroded from the riverbank in 1996", source: "https://commons.wikimedia.org/wiki/File:Kennewick-ColumbiaRiverAerial_(31695765421).jpg" }, { url: "/images/books/who-we-are/21-2.webp", credit: "Šarūnas Burdulis, CC BY-SA 2.0, via Wikimedia Commons", caption: "Basalt cliffs along the Washington side of the Columbia River corridor, ancestral homeland of the Columbia Plateau tribes confirmed by DNA as direct relatives of the Ancient One", source: "https://commons.wikimedia.org/wiki/File:Columbia_Gorge,_Washington_side_(4332510177).jpg" }] },
      },
      {
        entity: "linear-pottery",
        year: -5_299,
        site: "linear-pottery@x:bylany",
        note: { text: "Although three distinct populations invented farming across the Fertile Crescent, ancient DNA showed it was specifically the farmers of Anatolia who carried agriculture into Europe. Expanding up the Danube with the Linear Pottery culture, these first European farmers initially kept almost completely apart from the surrounding hunter-gatherers, carrying ninety-five percent Anatolian DNA before the two groups slowly blended over the next two millennia.", narration: { src: "narration/books/who-we-are/stop-22-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "6185280532" }, title: "The Anatolian farmer wave", images: [{ url: "/images/books/who-we-are/22-1.webp", credit: "Zde, CC BY-SA 4.0, via Wikimedia Commons", caption: "Incised ceramic vessel of the Linear Pottery culture from Bohemia, made by the first wave of Anatolian-descended farmers in central Europe (Museum of Western Bohemia, Pilsen)", source: "https://commons.wikimedia.org/wiki/File:Linear_pottery,_Museum_of_Western_Bohemia,_187681.jpg" }, { url: "/images/books/who-we-are/22-2.webp", credit: "Wolfgang Sauber, CC BY-SA 4.0, via Wikimedia Commons", caption: "Polished stone shoe-last adzes (Schuhleistenkeile) used by Linear Pottery farmers to fell and split oak timber for their longhouses (Museum of Prehistory, Weimar)", source: "https://commons.wikimedia.org/wiki/File:MUFT_-_Werkzeug_Schuhleistenkeil.jpg" }] },
      },
      { entity: "linear-pottery", year: -5_299, site: "linear-pottery@x:bylany" },
      {
        entity: "yangshao",
        year: -4_499,
        site: "yangshao@2",
        note: { text: "In East Asia, Reich argues that much of today's genetic map was forged by two expanding farming populations that grew up along the Yellow River — at millet-farming villages like Banpo — and along the Yangtze River to the south. As these northern and southern agricultural streams spread and mixed, they absorbed mainland hunter-gatherers, while offshore on the Japanese archipelago the pottery-making Jōmon foragers remained genetically isolated for ten thousand years.", narration: { src: "narration/books/who-we-are/stop-24-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "2272ae3c7f" }, title: "China's farming heartlands and Jōmon Japan", images: [{ url: "/images/books/who-we-are/24-1.webp", credit: "Anagoria, CC BY-SA 4.0, via Wikimedia Commons", caption: "Yangshao painted pottery jar with fish and bird motifs from the Yellow River millet-farming heartland (National Museum of China, Beijing)", source: "https://commons.wikimedia.org/wiki/File:-5000_-3000_Painted_Pottery_Jar_with_Fish_and_Bird_Design_National_Museum_of_China_anagoria.jpg" }, { url: "/images/books/who-we-are/24-2.webp", credit: "Daderot, CC0, via Wikimedia Commons", caption: "Middle Jōmon flame-style ceramic vessel from Niigata, crafted by the hunter-gatherers of the Japanese archipelago during their long genetic isolation from mainland Asia (Tokyo National Museum)", source: "https://commons.wikimedia.org/wiki/File:Jomon_Vessel_with_Flame-like_Ornamentation,_attributed_provenance_Umataka,_Nagaoka-shi,_Niigata,_Jomon_period,_3000-2000_BC_-_Tokyo_National_Museum_-_DSC05620.JPG" }] },
      },
      {
        entity: "yamnaya",
        year: -2_999,
        site: "yamnaya@x:lopatino",
        note: { text: "Around 3000 BCE, Yamnaya pastoralists — themselves a mixture of Eastern European hunter-gatherers and people related to Iranian farmers — rolled across the Pontic–Caspian steppes with ox-wagons and herds. Reich tells how ancient DNA settled a century-old debate overnight, proving that modern Europeans are a three-way mixture of Ice Age hunter-gatherers, Anatolian farmers, and a massive Bronze Age wave from the steppe.", narration: { src: "narration/books/who-we-are/stop-25-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "b3a357c62d" }, title: "Yamnaya and the steppe revolution", images: [{ url: "/images/books/who-we-are/25-1.webp", credit: "Cseh, Molnár, Makó & Sümegi, CC0, via Wikimedia Commons", caption: "An earthen Yamnaya kurgan burial mound rising above the grasslands", source: "https://commons.wikimedia.org/wiki/File:Yamnaya_kurgan_in_Hungary.png" }, { url: "/images/books/who-we-are/25-2.webp", credit: "Stefan Alexandrov & Piotr Włodarczak, CC BY 4.0, via Wikimedia Commons", caption: "Silver and gold hair-ring ornaments from Yamnaya kurgan burials on the western steppe margin", source: "https://commons.wikimedia.org/wiki/File:Yamnaya_culture_silver_and_gold_jewellery,_Bulgaria.png" }] },
      },
      { entity: "yamnaya", year: -2_999, site: "yamnaya@x:lopatino" },
      {
        entity: "bantu-farmers",
        year: -2_499,
        site: "bantu-farmers@1",
        note: { text: "Beginning around four thousand years ago from the Grassfields borderland of Cameroon and Nigeria near Shum Laka, Bantu-speaking farmers expanded across sub-Saharan Africa, carrying agriculture and later ironworking all the way to eastern and southern Africa. Reich stresses that Africa's genetic map was remade by sweeping migrations — Bantu farmers as well as Nilotic, Cushitic and back-to-Africa pastoralists — just as dramatically as Europe's and Asia's.", narration: { src: "narration/books/who-we-are/stop-27-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "fc6c907d3e" }, title: "Shum Laka and the remaking of Africa", images: [{ url: "/images/books/who-we-are/27-1.webp", credit: "Wouter van Beek, CC BY-SA 4.0, via Wikimedia Commons", caption: "Volcanic peaks of the Cameroon highlands, along the Nigeria–Cameroon borderland where the Bantu expansion began around four thousand years ago", source: "https://commons.wikimedia.org/wiki/File:ASC_Leiden_-_W.E.A._van_Beek_Collection_-_Thuis_in_Afrika_-_01.1_-_A_hazy_day_in_Kapsiki_country_with_the_Mandara_Mountains_-_Mogod%C3%A9,_Cameroon_-_2008.jpg" }, { url: "/images/books/who-we-are/27-2.webp", credit: "Ann Porteus, CC BY 2.0, via Wikimedia Commons", caption: "Carved wooden double blacksmith's bellows from west-central Africa, emblem of the ironworking technology that accompanied Bantu-speaking farmers across the continent", source: "https://commons.wikimedia.org/wiki/File:0910_6290m_Blacksmith_bellows,_Fang,_Gabon_(5618236012).jpg" }] },
      },
      { entity: "bantu-farmers", year: -2_499, site: "bantu-farmers@1" },
      {
        entity: "corded-ware",
        year: -2_499,
        site: "corded-ware@x:esperstedt",
        note: { text: "When Reich's lab sequenced Corded Ware skeletons from Esperstedt and across Germany around 2500 BCE, the numbers stunned their archaeological collaborators: fully three-quarters of their DNA came directly from the Yamnaya steppe herders. Whether aided by horse mobility, wheels, or early forms of plague bacteria detected in steppe teeth, the newcomers transformed northern and central Europe's gene pool and spread Indo-European languages.", narration: { src: "narration/books/who-we-are/stop-29-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "42c3ed5569" }, title: "Corded Ware: a continent remade", images: [{ url: "/images/books/who-we-are/29-1.webp", credit: "Paul Höfer, Public domain, via Wikimedia Commons", caption: "Corded Ware beakers, amphorae and stone battle-axes excavated from a burial mound in central Germany", source: "https://commons.wikimedia.org/wiki/File:Schneiderberg_Funde.jpg" }, { url: "/images/books/who-we-are/29-2.webp", credit: "Zde, CC BY-SA 4.0, via Wikimedia Commons", caption: "Shell-bead necklaces and copper hair-spirals from Corded Ware burials in Bohemia (City of Prague Museum)", source: "https://commons.wikimedia.org/wiki/File:Necklaces,_Corded_Ware_culture,_City_of_Prague_Museum,_175609.jpg" }] },
      },
      { entity: "corded-ware", year: -2_499, site: "corded-ware@x:esperstedt" },
      {
        entity: "harappa",
        year: -2_399,
        note: { text: "In one of the book's central chapters, Reich shows that modern South Asia grew from a collision between two ancestral populations he names Ancestral North Indians and Ancestral South Indians. Long before steppe pastoralists arrived, people related to ancient Iranian farmers mixed with indigenous South Asian hunter-gatherers — distant cousins of today's Andaman Islanders — to build the great cities of the Indus Valley Civilization.", narration: { src: "narration/books/who-we-are/stop-31-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "5555456032" }, title: "The Indus and Ancestral South India", images: [{ url: "/images/books/who-we-are/31-1.webp", credit: "SpeakingArch, CC BY-SA 4.0, via Wikimedia Commons", caption: "Carved steatite Indus seal showing a unicorn before a sacred pipal tree, from the urban world forged by Iranian farmer-related and indigenous South Asian ancestors (National Museum, New Delhi)", source: "https://commons.wikimedia.org/wiki/File:The_Unicorn_and_Pipal_Tree_Seal_found_from_Mohenjo-Daro_in_1920_by_Sir_Mortimer_Wheeler,_Indus_Valley_Civilisation,_National_Museum,_New_Delhi.jpg" }, { url: "/images/books/who-we-are/31-2.webp", credit: "Umair Shaikh, CC BY-SA 2.0, via Wikimedia Commons", caption: "The steatite Priest-King sculpture of the Indus Valley Civilization", source: "https://commons.wikimedia.org/wiki/File:The_Priest_King_of_Moenjo_Daro.jpg" }] },
      },
      { entity: "harappa", year: -2_399 },
      {
        entity: "bell-beaker",
        year: -2_299,
        site: "bell-beaker@x:amesbury",
        note: { text: "The Neolithic farmers who hauled and raised the great stones of Stonehenge left almost no descendants in Britain. Within a few centuries after 2400 BCE, Bell Beaker migrants arriving from the continent replaced ninety percent of Britain's gene pool with steppe-rich ancestry. In Bronze Age Iberia, Reich highlights an even starker social clue: incoming steppe men replaced nearly all local Y chromosomes while marrying local farmer women, a genomic signature of extreme male-driven inequality.", narration: { src: "narration/books/who-we-are/stop-33-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "061baea935" }, title: "Stonehenge replaced and Bronze Age inequality", images: [{ url: "/images/books/who-we-are/33-1.webp", credit: "Alan Hunt, CC BY-SA 2.0, via Wikimedia Commons", caption: "Stonehenge on Salisbury Plain near Amesbury: within a few centuries after the stones were raised, Bell Beaker migrants from the continent replaced ninety percent of Britain's Neolithic gene pool", source: "https://commons.wikimedia.org/wiki/File:Stonehenge,_Salisbury_Plain_-_geograph.org.uk_-_4520197.jpg" }, { url: "/images/books/who-we-are/33-2.webp", credit: "Dorieo, CC BY-SA 4.0, via Wikimedia Commons", caption: "Incised Bell Beaker vessel from Ciempozuelos near Madrid: in Bronze Age Iberia, incoming steppe men replaced nearly all local Y chromosomes while marrying local farmer women (National Archaeological Museum, Madrid)", source: "https://commons.wikimedia.org/wiki/File:Vaso_campaniforme_procedente_de_la_necr%C3%B3polis_de_Ciempozuelos_-_M.A.N.jpg" }] },
      },
      { entity: "bell-beaker", year: -2_299, site: "bell-beaker@x:amesbury" },
      {
        entity: "andronovo",
        year: -1_599,
        site: "andronovo@x:kytmanovo",
        note: { text: "After 2000 BCE, steppe pastoralists from the Sintashta and Andronovo horizon moved south through Central Asia into the Indian subcontinent, bringing Indo-European speech and mixing with the Indus population to form the Ancestral North Indians. For centuries these populations mixed across India — with steppe ancestry entering disproportionately through male lines — before strict caste endogamy set in and froze India's thousands of groups in place for two to three thousand years.", narration: { src: "narration/books/who-we-are/stop-35-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "218f1e109a" }, title: "The collision that formed India", images: [{ url: "/images/books/who-we-are/35-1.webp", credit: "Ms Sarah Welch, CC BY-SA 4.0, via Wikimedia Commons", caption: "Manuscript page of the Rigveda in Vedic Sanskrit, composed as steppe pastoralists carrying Andronovo-related ancestry entered northern India and mixed with the descendants of the Indus population", source: "https://commons.wikimedia.org/wiki/File:1500-1200_BCE,_Rigveda_manuscript_page_sample_iii,_Sanskrit,_Devanagari.jpg" }, { url: "/images/books/who-we-are/35-2.webp", credit: "Brungild, CC BY-SA 4.0, via Wikimedia Commons", caption: "Excavated circular ramparts on the southern Ural steppe at Arkaim, heartland of the Sintashta–Andronovo chariot pastoralists", source: "https://commons.wikimedia.org/wiki/File:Arkaim.JPG" }] },
      },
      { entity: "andronovo", year: -1_599, site: "andronovo@x:kytmanovo" },
      {
        entity: "lapita",
        year: -1_199,
        site: "lapita@2",
        note: { text: "At the 3,000-year-old Lapita cemetery of Teouma in Vanuatu, ancient DNA solved a classic Pacific riddle. Present-day Vanuatuans have mostly Papuan ancestry, yet the first Lapita mariners buried at Teouma carried almost purely East Asian DNA tracing back to Taiwan's Austronesian seafarers. Only centuries later did a second wave of Papuan voyagers follow their sea lanes out into the islands and mix with them — one final proof that human populations are never frozen in place.", narration: { src: "narration/books/who-we-are/stop-37-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "eaf7f512c6" }, title: "Teouma: the first Pacific islanders", images: [{ url: "/images/books/who-we-are/37-1.webp", credit: "Phillip Capper, CC BY 2.0, via Wikimedia Commons", caption: "The south coast of Efate Island in Vanuatu, near the 3,000-year-old Teouma cemetery where ancient DNA showed the first Lapita settlers had almost purely East Asian ancestry", source: "https://commons.wikimedia.org/wiki/File:South_Efate_coast,_Vanuatu,_June_2009_-_Flickr_-_PhillipC.jpg" }, { url: "/images/books/who-we-are/37-2.webp", credit: "Tudor Washington Collins, CC BY 4.0, via Wikimedia Commons", caption: "Pacific outrigger canoes, descendant craft of the Austronesian and Lapita voyaging tradition that carried settlers across Remote Oceania", source: "https://commons.wikimedia.org/wiki/File:Group_of_five_Polynesian_males_with_canoes_in_the_water_(AM_75185-1).jpg" }] },
      },
      { entity: "lapita", year: -1_199, site: "lapita@2" },
    ],
  },
  {
    // The first deep dive (docs/deep-dives.md): the 16 civilizations under Ancient Egypt in date order, with
    // interludes between. Draft: interludes are text only (their voice is still to be chosen).
    id: "ancient-egypt",
    title: "Ancient Egypt",
    blurb: "Three thousand years on the Nile, one civilization at a time: unification, the pyramid age, collapse and recovery, foreign kings, empire, and the slow end of the pharaohs.",
    synopsis: "Three thousand years on the Nile, one civilization at a time: unification, the pyramid age, collapse and recovery, foreign kings, empire, and the slow end of the pharaohs.",
    deepDive: true,
    closing: "Egypt was never one thing. It split, healed, was conquered and conquered others, and through all of it the Nile kept rising. Its long story survives because its people wrote it down.",
    layers: ["civilization", "event", "city"],
    closingNarration: { src: "narration/tours/ancient-egypt-closing-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "7352becf52" },
    announcement: { src: "narration/tours/ancient-egypt-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "c183ca882c" },
    music: { src: "music/tours/ancient-egypt-v1.mp3", credit: "Music: Ancient Egypt backing track (credit to be confirmed)" },
    synopsisNarration: { src: "narration/books/ancient-egypt/synopsis-v1.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "b05e50b367" },
    stops: [
      { entity: "early-dynastic-period-of-egypt", year: -2_899 },
      {
        entity: "great-pyramid",
        year: -2_599,
        note: { text: "The Great Pyramid, built for King Khufu around 2600 BCE, was the tallest human-made structure on Earth for nearly four thousand years. What it shows best is the state behind it: one that could gather food, stone and labour on that scale. Excavated workers' towns beside the plateau suggest the builders were fed and housed by the crown.", narration: { src: "narration/books/ancient-egypt/stop-2-v3.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "8ee1be13a0" }, kind: "Place", title: "Giza", images: [{ url: "/images/deep-dives/ancient-egypt/giza-1.webp", credit: "Eduard Spelterini, Public domain, via Wikimedia Commons", caption: "Aerial view of the Giza plateau and pyramids taken from a balloon in 1904 by Eduard Spelterini", source: "https://commons.wikimedia.org/wiki/File:Spelterini_Pyramids.jpg" }, { url: "/images/deep-dives/ancient-egypt/giza-2.webp", credit: "Richard Mortel, CC BY 2.0, via Wikimedia Commons", caption: "Ivory statuette of King Khufu, builder of the Great Pyramid; the only complete three-dimensional depiction of him known (Egyptian Museum, Cairo)", source: "https://commons.wikimedia.org/wiki/File:Ivory_statuette_of_Khufu_from_Abydos,_2551-2528_BCE;_Egyptian_Museum,_Cairo_(1).jpg" }] },
      },
      { entity: "old-kingdom-of-egypt", year: -2_449 },
      {
        entity: "old-kingdom-of-egypt",
        year: -2_249,
        note: { text: "Egypt lived by the Nile's yearly flood, and a few poor floods could mean hunger. Around 2200 BCE the Old Kingdom broke up, and many researchers link it to a spell of drought across the region. Others stress weaker kings and provincial governors who stopped answering to the crown. Most likely it was both: a river that failed and a state that could no longer cope.", narration: { src: "narration/books/ancient-egypt/stop-4-v2.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "cf50cd7a68" }, kind: "Thread", title: "The Nile and the end of the Old Kingdom", images: [{ url: "/images/deep-dives/ancient-egypt/nile-1.webp", credit: "B. Livadas & Coutsicos, CC BY-SA 2.5, via Wikimedia Commons", caption: "The Nile inundation submerging the plain in front of the Giza pyramids before modern dams controlled the river", source: "https://commons.wikimedia.org/wiki/File:EGYPT._-_Pyramids_during_the_inundation_(n.d.)_-_front_-_TIMEA.jpg" }, { url: "/images/deep-dives/ancient-egypt/nile-2.webp", credit: "Olaf Tausch, CC BY 3.0, via Wikimedia Commons", caption: "Ancient Nilometer stairs on Elephantine Island, Aswan, carved with scale markings used for millennia to measure the height of the flood", source: "https://commons.wikimedia.org/wiki/File:Assuan_Elephantine_Nilometer_04.JPG" }] },
      },
      { entity: "lower-egypt", year: -2_149 },
      { entity: "upper-egypt", year: -2_049 },
      { entity: "middle-kingdom-of-egypt", year: -1_949 },
      {
        entity: "alphabetic-script",
        year: -1_799,
        note: { text: "At the Egyptian turquoise mines of Serabit el-Khadim in Sinai, workers who spoke a Semitic language scratched short inscriptions around 1800 BCE. Many scholars think they borrowed the shapes of Egyptian hieroglyphs to write their own sounds, an early step toward the alphabet. Egypt gave the world its letters indirectly, through the people it employed.", narration: { src: "narration/books/ancient-egypt/stop-8-v2.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "8dfa45ae5e" }, kind: "Object", title: "Letters from hieroglyphs", images: [{ url: "/images/deep-dives/ancient-egypt/sinai-1.webp", credit: "Onceinawhile, CC BY-SA 4.0, via Wikimedia Commons", caption: "Red sandstone sphinx from Serabit el-Khadim bearing a bilingual inscription in Egyptian hieroglyphs and early Proto-Sinaitic script (British Museum)", source: "https://commons.wikimedia.org/wiki/File:Serabit_sphinx_(EA41748).png" }, { url: "/images/deep-dives/ancient-egypt/sinai-2.webp", credit: "Karl Richard Lepsius, Public domain, via Wikimedia Commons", caption: "Ruins of the Mountaintop Temple of Hathor at Serabit el-Khadim in Sinai, documented by the Lepsius expedition", source: "https://commons.wikimedia.org/wiki/File:Lepsius-Projekt_tw_1-1-10_Serabit_el-Khadim.jpg" }] },
      },
      { entity: "hyksos", year: -1_749 },
      { entity: "fifteenth-dynasty-of-egypt", year: -1_549 },
      { entity: "sixteenth-dynasty-of-egypt", year: -1_549 },
      { entity: "seventeenth-dynasty-of-egypt", year: -1_549 },
      {
        entity: "hyksos",
        year: -1_549,
        note: { text: "The Hyksos are often credited with bringing the horse-drawn chariot, the composite bow and better bronze weapons to Egypt. Whoever introduced them, the Thebans learned fast. The rulers who drove the Hyksos out, around 1550 BCE, used the same weapons, and within a few generations they were turning them on Nubia and the Levant to build an empire.", narration: { src: "narration/books/ancient-egypt/stop-13-v3.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "db1896cf87" }, kind: "Thread", title: "Chariots and bronze", images: [{ url: "/images/deep-dives/ancient-egypt/chariot-1.webp", credit: "Khruner, CC BY-SA 3.0, via Wikimedia Commons", caption: "Ancient Egyptian light wooden chariot from an 18th Dynasty Theban tomb (National Archaeological Museum, Florence)", source: "https://commons.wikimedia.org/wiki/File:Egyptian_chariot_Florence.JPG" }, { url: "/images/deep-dives/ancient-egypt/chariot-2.webp", credit: "Olaf Tausch, CC BY 3.0, via Wikimedia Commons", caption: "The Second Victory Stele of Pharoah Kamose from Karnak, detailing the Theban military campaigns to expel the Hyksos (Luxor Museum)", source: "https://commons.wikimedia.org/wiki/File:Kamose_Siegesstele_Luxor_Museum_01.jpg" }, { url: "/images/deep-dives/ancient-egypt/chariot-3.webp", credit: "Metropolitan Museum of Art, CC0, via Wikimedia Commons", caption: "Sections of an ancient Egyptian composite bow, engineered with wood, horn, and sinew for high penetration power (Metropolitan Museum of Art)", source: "https://commons.wikimedia.org/wiki/File:Two_Sections_of_a_Composite_Bow_MET_LC-28_9_9_EGDP026967.jpg" }] },
      },
      {
        entity: "amarna-letters",
        year: -1_349,
        note: { text: "Clay tablets found at Amarna are the diplomatic mail of Egypt's great age. Kings of Babylon, Mitanni and Hatti write to the pharaoh as brothers, haggle over gold and marriages, and complain of being short-changed. Egypt was no longer alone on the Nile but one of a small club of great powers, tied together by gifts, treaties and envoys.", narration: { src: "narration/books/ancient-egypt/stop-14-v2.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "1e2676eafc" }, kind: "Compare", title: "Egypt among the great powers", images: [{ url: "/images/deep-dives/ancient-egypt/amarna-1.webp", credit: "CaptMondo, CC BY 2.5, via Wikimedia Commons", caption: "Amarna letter (EA 19) in Akkadian cuneiform: King Tushratta of Mitanni writes to Amenhotep III negotiating royal marriage gifts (British Museum)", source: "https://commons.wikimedia.org/wiki/File:AmarnaLetterOfMarriageNegotiation-BritishMuseum-August19-08.jpg" }, { url: "/images/deep-dives/ancient-egypt/amarna-2.webp", credit: "Osama Shukir Muhammed Amin, CC BY-SA 4.0, via Wikimedia Commons", caption: "Letter from Abdi-Heba, ruler of Jerusalem, pleading to the Pharaoh for archers to defend his lands against Habiru raiders (Vorderasiatisches Museum Berlin)", source: "https://commons.wikimedia.org/wiki/File:One_of_the_Amarna_letters._A_letter_from_Abdi-Heba_of_Jerusalem_to_the_Egyptian_Pharaoh_Amenhotep_III._1st_half_of_the_14th_century_BCE._From_Tell_el-Amarna,_Egypt._Vorderasiatisches_Museum,_Berlin.jpg" }] },
      },
      { entity: "new-kingdom-of-egypt", year: -1_279 },
      {
        entity: "sea-peoples",
        year: -1_174,
        site: "sea-peoples@1",
        note: { text: "Around 1177 BCE Ramesses III fought off the Sea Peoples at the edge of the Delta and recorded it on his temple at Medinet Habu. Egypt survived when many neighbours fell, but the cost was high. Its empire in Canaan faded, the treasury weakened, and over the next century the power of the pharaohs slowly gave way to rival rulers.", narration: { src: "narration/books/ancient-egypt/stop-16-v2.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "e6a578c1d6" }, kind: "Transition", title: "Medinet Habu", images: [{ url: "/images/deep-dives/ancient-egypt/medinet-1.webp", credit: "Antonio Beato, CC0, via Wikimedia Commons", caption: "Relief of the naval battle against the Sea Peoples on the north exterior wall of the Mortuary Temple of Ramesses III at Medinet Habu", source: "https://commons.wikimedia.org/wiki/File:Theban_region,_Medinet_Habu,_19th_century_pictures,_1870-1896,_photo_45_of_51_-_Archivio_fotografico_Museo_Egizio,_Turin_INV10_008.jpg" }, { url: "/images/deep-dives/ancient-egypt/medinet-2.webp", credit: "Vyacheslav Argenberg, CC BY 4.0, via Wikimedia Commons", caption: "The grand fortified entrance pylon and courtyard of Ramesses III's funerary temple at Medinet Habu, western Thebes", source: "https://commons.wikimedia.org/wiki/File:Thebes,_Medinet_Habu,_Egypt,_Temple_of_Ramesses_III.jpg" }] },
      },
      { entity: "twenty-second-dynasty-of-egypt", year: -799 },
      { entity: "twenty-third-dynasty-of-egypt", year: -749 },
      {
        entity: "kingdom-of-kush",
        year: -719,
        note: { text: "Egypt's southern neighbour had long been its rival, partner and subject. With the country split among rival rulers, the Kushite king Piye marched north from Napata around 744 BCE. His successors ruled the whole of Egypt as the Twenty-fifth Dynasty, restoring old temples and even building pyramids. Kush was an equal that had learned from Egypt, not a copy of it.", narration: { src: "narration/books/ancient-egypt/stop-19-v2.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "5745b89c7a" }, kind: "Compare", title: "Egypt and Kush", images: [{ url: "/images/deep-dives/ancient-egypt/kush-1.webp", credit: "Fabrizio Demartis, CC BY-SA 2.0, via Wikimedia Commons", caption: "The royal pyramids of the Kingdom of Kush rising above the sands at Meroë, Sudan", source: "https://commons.wikimedia.org/wiki/File:Sudan_Meroe_Pyramids_30sep2005.jpg" }, { url: "/images/deep-dives/ancient-egypt/kush-2.webp", credit: "Petr Adam Dohnálek, CC BY-SA 3.0, via Wikimedia Commons", caption: "Jebel Barkal at Napata, the sacred mountain of Amun where King Piye launched his conquest of Egypt", source: "https://commons.wikimedia.org/wiki/File:Gebel_Barkal.jpg" }] },
      },
      { entity: "assyrian-egypt", year: -649 },
      {
        entity: "twenty-sixth-dynasty-of-egypt",
        year: -604,
        note: { text: "Psamtik I began as an Assyrian vassal in the Delta. While Assyria was distracted elsewhere, he united Egypt under his own rule, around 656 BCE. To hold it he hired Greek and Carian soldiers and let Greek merchants settle at Naukratis. It was a revival that looked back to the Old Kingdom for its art, and outward to the Mediterranean for its strength.", narration: { src: "narration/books/ancient-egypt/stop-21-v2.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "3964401146" }, kind: "Transition", title: "Psamtik and the Saite revival", images: [{ url: "/images/deep-dives/ancient-egypt/saite-1.webp", credit: "Metropolitan Museum of Art, CC0, via Wikimedia Commons", caption: "Greywacke portrait bust of King Psamtik I, displaying the crisp archaising craftsmanship of the Saite Renaissance (Metropolitan Museum of Art)", source: "https://commons.wikimedia.org/wiki/File:Bust_from_Statue_of_a_King_MET_267763.jpg" }, { url: "/images/deep-dives/ancient-egypt/saite-2.webp", credit: "British Museum, Public domain, via Wikimedia Commons", caption: "East Greek painted ceramic plate with a sphinx, excavated from the Greek trading emporium at Naukratis in the Nile Delta (British Museum)", source: "https://commons.wikimedia.org/wiki/File:Plate_sphinx_BM_GR1965.9-30.705.jpg" }] },
      },
      { entity: "twenty-sixth-dynasty-of-egypt", year: -579 },
      { entity: "thirtieth-dynasty-of-egypt", year: -359 },
      {
        entity: "macedonian-empire",
        year: -331,
        note: { text: "The Thirtieth Dynasty fell when Persia took Egypt back around 343 BCE. A decade later Alexander of Macedon arrived and was welcomed by many Egyptians as a liberator. After his death his general Ptolemy kept Egypt and founded a Greek-speaking dynasty. It ruled from Alexandria for three centuries, and its last ruler was Cleopatra.", narration: { src: "narration/books/ancient-egypt/stop-24-v2.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "efe516e906" }, kind: "Transition", title: "Persians, Alexander and the Ptolemies", images: [{ url: "/images/deep-dives/ancient-egypt/ptolemy-1.webp", credit: "Khruner, CC BY-SA 3.0, via Wikimedia Commons", caption: "Relief inside the granite sanctuary at Luxor Temple depicting Alexander the Great as an Egyptian Pharaoh before Amun-Ra", source: "https://commons.wikimedia.org/wiki/File:Luxor_temple7.JPG" }, { url: "/images/deep-dives/ancient-egypt/ptolemy-2.webp", credit: "Olaf Tausch, CC BY 3.0, via Wikimedia Commons", caption: "The magnificent Ptolemaic Temple of Horus at Edfu, built between 237 and 57 BCE", source: "https://commons.wikimedia.org/wiki/File:The_Temple_of_Edfu_at_a_Distance.jpg" }] },
      },
      { entity: "ankhwennefer", year: -189 },
      {
        entity: "memphis",
        year: -169,
        note: { text: "In 196 BCE the priests of Egypt met at Memphis and issued a decree honouring the young Ptolemy the Fifth, just as his armies were crushing rebels like Ankhwennefer. It was cut in stone in hieroglyphs, in demotic and in Greek. Found by French soldiers in 1799, the Rosetta Stone let Champollion read hieroglyphs by 1822, and Egypt's own voice was heard again.", narration: { src: "narration/books/ancient-egypt/stop-26-v2.mp3", credit: "AI-generated narration (ElevenLabs)", text_hash: "2301b3ef5a" }, kind: "Object", title: "The Rosetta Stone", images: [{ url: "/images/deep-dives/ancient-egypt/rosetta-1.webp", credit: "Gawain78, CC BY-SA 3.0, via Wikimedia Commons", caption: "The Rosetta Stone displayed in the British Museum, bearing the bilingual decree of 196 BCE that unlocked hieroglyphic translation", source: "https://commons.wikimedia.org/wiki/File:Rosetta_Stone,_British_Museum_005.JPG" }, { url: "/images/deep-dives/ancient-egypt/rosetta-2.webp", credit: "Madame de Rumilly, Public domain, via Wikimedia Commons", caption: "Portrait of young Jean-François Champollion, who announced the decipherment of the Egyptian hieroglyphs in 1822", source: "https://commons.wikimedia.org/wiki/File:Portrait_de_Champollion_Le_Jeune_par_Madame_de_Rumilly_cropped.jpg" }] },
      },
    ],
  },
];

export const tourById = (id: string) => TOURS.find((t) => t.id === id);

export interface TourStopRef {
  tour: Tour;
  /** 0-based stop index in `tour.stops`. */
  index: number;
}

/** Guided tours that stop at `entityId`, with the stop index for each. */
export function toursOfEntity(entityId: string): TourStopRef[] {
  const hits: TourStopRef[] = [];
  for (const tour of TOURS) {
    // Book stops are about a place, not the entity's card.
    const index = tour.stops.findIndex((s) => s.entity === entityId && !s.note);
    if (index >= 0) hits.push({ tour, index });
  }
  return hits;
}
