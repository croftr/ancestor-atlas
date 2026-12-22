import { describe, expect, it } from "vitest";
import { filterStories, matches, matchesEntity, matchesEra, matchesOutlet, newsHash, parseNewsHash, sectionsOf, storiesForEntity } from "./news";
import type { NewsStory } from "./types";

const STORIES: NewsStory[] = [
  {
    id: "a",
    title: "Early footprints in New Mexico",
    url: "https://example.com/a",
    source: "Nature",
    published: "2026-10-28T10:00:00Z",
    summary: "New radiocarbon dates support Ice Age human presence.",
    topic: "cultures",
    period: { from: -21_000, to: -19_000, text: "c. 21,000–19,000 BCE" },
    place: "White Sands, New Mexico",
    entities: ["peopling-of-the-americas", "homo-sapiens"],
    doi: "10.1038/example-a",
    also: [{ source: "ScienceDaily", url: "https://sd.example/a", title: "Footprints", published: "2026-10-29T10:00:00Z" }],
  },
  {
    id: "b",
    title: "Neanderthal tooth found in Spain",
    url: "https://example.com/b",
    source: "Phys.org",
    published: "2026-10-15T10:00:00Z",
    summary: "Ancient DNA from a cave in Iberia reveals late survival.",
    topic: "dna",
    period: { from: -45_000, to: -40_000, text: "c. 45,000–40,000 BCE" },
    place: "Iberia, Spain",
    entities: ["neanderthal"],
  },
  {
    id: "c",
    title: "Early Dynastic tomb uncovered",
    url: "https://example.com/c",
    source: "Archaeology Magazine",
    published: "2026-09-20T10:00:00Z",
    summary: "Excavations reveal royal grave goods along the Nile.",
    topic: "civilizations",
    period: { from: -3_000, to: -2_700, text: "c. 3000–2700 BCE" },
    place: "Abydos, Egypt",
    entities: ["early-dynastic-period-of-egypt"],
    doi: "10.1000/example-c",
  },
];

const NAMES: Record<string, string> = {
  "peopling-of-the-americas": "Peopling of the Americas",
  "homo-sapiens": "Homo sapiens",
  neanderthal: "Neanderthal",
  "early-dynastic-period-of-egypt": "Early Dynastic Period of Egypt",
};

describe("news filtering and search", () => {
  it("matches multi-word queries across fields and entity names", () => {
    const name = (id: string) => NAMES[id] ?? "";
    expect(matches(STORIES[1], "neanderthal spain", name)).toBe(true);
    expect(matches(STORIES[0], "americas radiocarbon", name)).toBe(true);
    expect(matches(STORIES[0], "sciencedaily mexico", name)).toBe(true);
    expect(matches(STORIES[1], "neanderthal mexico", name)).toBe(false);
  });

  it("matches direct entity links and group child links", () => {
    expect(matchesEntity(STORIES[0], "peopling-of-the-americas")).toBe(true);
    expect(matchesEntity(STORIES[1], "peopling-of-the-americas")).toBe(false);
    expect(matchesEntity(STORIES[2], "ancient-egypt", ["early-dynastic-period-of-egypt"])).toBe(true);
    expect(storiesForEntity(STORIES, "ancient-egypt", ["early-dynastic-period-of-egypt"]).map((s) => s.id)).toEqual(["c"]);
  });

  it("matches eras and outlets (including Also in)", () => {
    expect(matchesEra(STORIES[0], { label: "Late Ice Age", start: -49_999, end: -9_999 })).toBe(true);
    expect(matchesEra(STORIES[2], { label: "Late Ice Age", start: -49_999, end: -9_999 })).toBe(false);
    expect(matchesEra(STORIES[2], { label: "Civilizations", start: -3_499, end: 1 })).toBe(true);
    expect(matchesOutlet(STORIES[0], "Nature")).toBe(true);
    expect(matchesOutlet(STORIES[0], "ScienceDaily")).toBe(true);
    expect(matchesOutlet(STORIES[1], "ScienceDaily")).toBe(false);
  });

  it("combines filters and sorts stories", () => {
    const name = (id: string) => NAMES[id] ?? "";
    const byPaper = filterStories(STORIES, { paper: true, sort: "period-oldest" }, { entityName: name });
    expect(byPaper.map((s) => s.id)).toEqual(["a", "c"]);

    const byPeriodNewest = filterStories(STORIES, { sort: "period-newest" }, { entityName: name });
    expect(byPeriodNewest.map((s) => s.id)).toEqual(["c", "a", "b"]);

    const byOldest = filterStories(STORIES, { sort: "oldest" }, { entityName: name });
    expect(byOldest.map((s) => s.id)).toEqual(["c", "b", "a"]);
  });

  it("round-trips filters through the URL hash", () => {
    const hash = newsHash({
      entity: "peopling-of-the-americas",
      topic: "cultures",
      era: "Late Ice Age",
      outlet: "Nature",
      paper: true,
      sort: "period-oldest",
      q: "footprints",
    });
    expect(hash).toBe(
      "#/news?entity=peopling-of-the-americas&topic=cultures&era=Late+Ice+Age&outlet=Nature&paper=1&sort=period-oldest&q=footprints",
    );
    expect(parseNewsHash(hash)).toEqual({
      entity: "peopling-of-the-americas",
      topic: "cultures",
      era: "Late Ice Age",
      outlet: "Nature",
      paper: true,
      sort: "period-oldest",
      q: "footprints",
    });
    expect(newsHash({ sort: "newest" })).toBe("#/news");
    expect(parseNewsHash("#/events/bronze-age")).toEqual({});
  });

  it("groups sections according to sort mode", () => {
    const now = new Date("2026-10-30T00:00:00Z");
    expect(sectionsOf(STORIES, now, "newest").map((s) => s.label)).toEqual(["This week", "October 2026", "September 2026"]);
    expect(sectionsOf(STORIES, now, "period-oldest").map((s) => s.label)).toEqual(["Oldest period first"]);
  });
});
