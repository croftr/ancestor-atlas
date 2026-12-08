import { describe, expect, it } from "vitest";
import type { NewsStory } from "../../src/news/types";
import { isSubscriberDue, matchStoriesForSubscriber, renderAlertEmail } from "./notify";

const story = (overrides: Partial<NewsStory> = {}): NewsStory => ({
  id: "s1",
  title: "New Denisovan jawbone found in Tibet",
  url: "https://example.com/denisovan",
  source: "Nature",
  published: "2026-12-07T10:00:00Z",
  summary: "Researchers identified a Denisovan mandible dated to 160,000 years ago.",
  topic: "hominins",
  period: { from: -160000, to: -160000, text: "c. 160,000 years ago" },
  place: "Xiahe, China",
  entities: ["denisovan"],
  ...overrides,
});

describe("news alert scheduling and matching", () => {
  it("evaluates daily, weekly, and off cadences", () => {
    const sunday = new Date("2026-12-06T03:00:00Z"); // Sunday
    const monday = new Date("2026-12-07T03:00:00Z"); // Monday

    expect(isSubscriberDue({ cadence: "off", last_notified_at: null }, sunday)).toBe(false);
    expect(isSubscriberDue({ cadence: "daily", last_notified_at: null }, monday)).toBe(true);
    expect(isSubscriberDue({ cadence: "weekly", last_notified_at: null }, monday)).toBe(false);
    expect(isSubscriberDue({ cadence: "weekly", last_notified_at: null }, sunday)).toBe(true);
    expect(
      isSubscriberDue({ cadence: "weekly", last_notified_at: "2026-12-06T01:00:00Z" }, sunday),
    ).toBe(false);
    expect(
      isSubscriberDue({ cadence: "weekly", last_notified_at: "2026-11-29T03:00:00Z" }, sunday),
    ).toBe(true);
  });

  it("matches by topic, favourites, deduplicates sent stories, and respects age window", () => {
    const now = new Date("2026-12-08T03:00:00Z");
    const stories = [
      story({ id: "s1", topic: "hominins", entities: ["denisovan"], published: "2026-12-07T10:00:00Z" }),
      story({ id: "s2", topic: "dna", entities: ["neanderthal"], published: "2026-12-07T12:00:00Z" }),
      story({ id: "s3", topic: "cultures", entities: ["gobekli-tepe"], published: "2026-12-07T14:00:00Z" }),
      story({ id: "s4", topic: "dna", entities: [], published: "2026-11-01T10:00:00Z" }), // too old
    ];

    const matched = matchStoriesForSubscriber(
      stories,
      { topics: ["dna"], entity_ids: [], include_favourites: true, cadence: "daily" },
      new Set(["denisovan"]),
      new Set(["s2"]),
      now,
    );

    expect(matched.map((s) => s.id)).toEqual(["s1"]);
  });

  it("renders escaped HTML and plain-text email with entity and unsubscribe links", () => {
    const { subject, html, text } = renderAlertEmail({
      stories: [story({ title: "A <script> & 'test'" })],
      cadence: "weekly",
      unsubscribeUrl: "https://ancestoratlas.org/api/unsubscribe?token=tok-1",
      entityMeta: new Map([["denisovan", { name: "Denisovan", category: "species" }]]),
    });

    expect(subject).toContain("Ancestor Atlas");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("https://ancestoratlas.org/#/species/denisovan");
    expect(html).toContain("https://ancestoratlas.org/api/unsubscribe?token=tok-1");
    expect(text).toContain("Unsubscribe: https://ancestoratlas.org/api/unsubscribe?token=tok-1");
  });
});
