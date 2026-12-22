import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CATEGORY_STYLE, TIMELINE_ERAS } from "../config";
import { useData, type Data } from "../map/data";
import { navigate, PAGE_OF, useHash } from "../route";
import { formatYear, MAX_YEAR, MIN_YEAR, yearToPos } from "../time/scale";
import { erasFor } from "../timeline/layout";
import type { Category, Entity } from "../types";
import { CategoryBadge, SINGULAR } from "../ui/CategoryIcon";
import { NewsIcon } from "../ui/SideNav";
import Totals from "../browse/Totals";
import {
  filterStories,
  matchesEra,
  navigateToNews,
  NEWS_SORTS,
  parseNewsHash,
  replaceNewsHash,
  sectionsOf,
  shortDay,
  SORT_LABELS,
  TOPIC_LABELS,
  useFeed,
  type NewsFilters,
  type NewsSort,
} from "./news";
import { TopicIcon, TopicTile } from "./TopicIcon";
import { NEWS_TOPICS, type NewsStory, type NewsTopic } from "./types";
import SaveButton from "../auth/SaveButton";
import NewsAlertsCard from "../auth/NewsAlertsCard";
import { useAuthStore } from "../auth/store";
import { useUserDataStore } from "../auth/userData";

const ACCENT = "#f0b86e";
const CATEGORY_ORDER: Category[] = ["event", "species", "culture", "civilization", "city"];

/** Marks on the deep-time strip, on the time slider's own scale. */
const STRIP_TICKS = [-999_999, -99_999, -9_999, -2_999, 1];
const tickLabel = (y: number) => (y === 1 ? "1 CE" : y <= -999_999 ? "1 Ma" : y <= -99_999 ? "100 ka" : y <= -9_999 ? "10 ka" : "3000 BCE");

/** Where this month's stories fall in time: each one a mark on the slider's scale, tap to go to it. */
function DeepTimeStrip({ stories, onPick }: { stories: NewsStory[]; onPick: (id: string) => void }) {
  if (!stories.length) return null;
  const from = Math.min(...STRIP_TICKS, ...stories.map((s) => s.period.from));
  const lo = Math.min(yearToPos(from), yearToPos(STRIP_TICKS[0]));
  const at = (y: number) => `${((yearToPos(y) - lo) / (1 - lo)) * 100}%`;
  return (
    <figure className="nw-strip" aria-label="When the stories are set">
      <figcaption className="muted">When the stories are set</figcaption>
      <div className="nw-strip-track">
        {STRIP_TICKS.map((y) => (
          <span key={y} className="nw-strip-tick" style={{ left: at(y) }}>
            <span>{tickLabel(y)}</span>
          </span>
        ))}
        {stories.map((s) => {
          const left = yearToPos(s.period.from);
          const right = yearToPos(Math.max(s.period.from, s.period.to));
          return (
            <button
              key={s.id}
              className={`nw-strip-mark topic-${s.topic}`}
              style={{ left: at(s.period.from), width: `max(8px, ${((right - left) / (1 - lo)) * 100}%)` }}
              title={`${s.title} (${s.period.text})`}
              aria-label={`${s.title}, ${s.period.text}`}
              onClick={() => onPick(s.id)}
            />
          );
        })}
      </div>
    </figure>
  );
}

/** The slider's scale in miniature: where in deep time a story is set, with the eras marked. */
const RULER_TICKS: { year: number; label: string }[] = [
  { year: -999_999, label: "1 Ma" },
  { year: -99_999, label: "100 ka" },
  { year: -9_999, label: "10 ka" },
  { year: -2_999, label: "3000 BCE" },
];

function TimeRuler({ period }: { period: NewsStory["period"] }) {
  const from = yearToPos(Math.max(MIN_YEAR, period.from));
  const to = yearToPos(Math.min(MAX_YEAR, Math.max(period.from, period.to)));
  const range = `${formatYear(period.from)}${period.to !== period.from ? ` – ${formatYear(period.to)}` : ""}`;
  return (
    <div className="nw-ruler" role="img" aria-label={`Set ${period.text} on the atlas's time scale`} title={range}>
      <div className="nw-ruler-track">
        {RULER_TICKS.map((t) => (
          <span key={t.year} className="nw-ruler-tick" style={{ left: `${yearToPos(t.year) * 100}%` }}>
            <span>{t.label}</span>
          </span>
        ))}
        <span className="nw-ruler-mark" style={{ left: `${from * 100}%`, width: `${(to - from) * 100}%` }} />
      </div>
    </div>
  );
}

function Story({ story, data, flash }: { story: NewsStory; data: Data | null; flash: boolean }) {
  const entities = story.entities.map((id) => data?.entityById.get(id)).filter((e) => e !== undefined);
  return (
    <article id={`news-${story.id}`} className={`nw-story topic-${story.topic}${flash ? " flash" : ""}`}>
      <div className="nw-meta">
        <TopicTile topic={story.topic} />
        <span className="nw-meta-text">
          <span className="nw-topic">{TOPIC_LABELS[story.topic]}</span>
          <span className="muted">
            {story.source} · <time dateTime={story.published}>{shortDay(story.published)}</time>
          </span>
        </span>
        <SaveButton itemType="news" itemId={story.id} variant="compact" name={story.title} />
      </div>
      <h3>
        <a href={story.url} target="_blank" rel="noopener noreferrer">
          {story.title}
        </a>
      </h3>
      <p className="nw-summary">{story.summary}</p>
      <footer className="nw-foot">
        <div className="nw-when">
          <TimeRuler period={story.period} />
          <div className="nw-when-text">
            <span className="nw-period">{story.period.text}</span>
            {story.place && <span className="nw-place">{story.place}</span>}
          </div>
        </div>
        {(entities.length > 0 || story.doi || story.also?.length) && (
          <div className="nw-links">
            {entities.map((e) => (
              <button key={e.id} className="chip nw-entity" onClick={() => navigate(PAGE_OF[e.category], e.id)}>
                <CategoryBadge category={e.category} decorative size={16} />
                {e.name}
              </button>
            ))}
            {story.doi && (
              <a className="nw-doi" href={`https://doi.org/${story.doi}`} target="_blank" rel="noopener noreferrer">
                The paper
              </a>
            )}
            {story.also && story.also.length > 0 && (
              <span className="nw-also muted">
                Also in{" "}
                {story.also.map((c, i) => (
                  <span key={c.url}>
                    {i > 0 && ", "}
                    <a href={c.url} target="_blank" rel="noopener noreferrer" title={c.title}>
                      {c.source}
                    </a>
                  </span>
                ))}
              </span>
            )}
          </div>
        )}
      </footer>
    </article>
  );
}

/**
 * News page (#/news): recent research and finds on human evolution and the world before 1 CE, newest first, from
 * the feed `npm run news:update` publishes to the media bucket (docs/news-feed.md). Supports URL-backed filtering
 * by atlas entity (events, species, cultures, civilizations, cities), topic, era, outlet, research paper (DOI),
 * sort order and multi-word search.
 */
export default function NewsPage() {
  const feed = useFeed();
  const data = useData();
  const hash = useHash();
  const [filters, setFilters] = useState<NewsFilters>(() => parseNewsHash(window.location.hash));
  const [flash, setFlash] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const signedIn = useAuthStore((s) => s.status === "signed_in");
  const alertsActive = useUserDataStore((s) => s.newsSub !== null && s.newsSub.cadence !== "off");

  // Keep filters synced when navigating via hash (e.g. from an event card, or browser Back/Forward).
  useEffect(() => {
    setFilters(parseNewsHash(hash));
  }, [hash]);

  const updateFilters = (patch: Partial<NewsFilters>, opts?: { push?: boolean; scrollTop?: boolean }) => {
    setFilters((prev) => {
      const next: NewsFilters = { ...prev, ...patch, story: undefined };
      if (!next.q) delete next.q;
      if (!next.topic) delete next.topic;
      if (!next.entity) delete next.entity;
      if (!next.era) delete next.era;
      if (!next.outlet) delete next.outlet;
      if (!next.paper) delete next.paper;
      if (!next.sort || next.sort === "newest") delete next.sort;
      if (opts?.push) navigateToNews(next);
      else replaceNewsHash(next);
      return next;
    });
    if (opts?.scrollTop) pageRef.current?.scrollTo({ top: 0 });
  };

  const clearAll = () => {
    setFilters({});
    navigateToNews({});
    pageRef.current?.scrollTo({ top: 0 });
  };

  const stories = feed?.stories ?? [];
  const eras = useMemo(() => (data ? erasFor(data.entities, TIMELINE_ERAS) : []), [data]);
  const eraByLabel = useMemo(() => new Map(eras.map((e) => [e.label, e])), [eras]);
  const entityName = (id: string) => data?.entityById.get(id)?.name ?? "";
  const childIdsOf = (id: string) => {
    const ent = data?.entityById.get(id);
    if (!ent?.group) return undefined;
    return data?.childrenOf.get(id)?.map((c) => c.id);
  };

  const shown = useMemo(
    () =>
      filterStories(stories, filters, {
        entityName,
        childIdsOf,
        eraByLabel: (label) => eraByLabel.get(label),
      }),
    // entityName / childIdsOf only read data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stories, filters, data, eraByLabel],
  );

  // Scroll to and highlight a specific story when arriving from a card preview link (#/news?entity=...&story=...).
  const targetStory = filters.story;
  useEffect(() => {
    if (!targetStory || !shown.some((s) => s.id === targetStory)) return;
    const id = window.setTimeout(() => {
      document.getElementById(`news-${targetStory}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      setFlash(targetStory);
      window.setTimeout(() => setFlash((f) => (f === targetStory ? null : f)), 1800);
      const { story: _drop, ...rest } = filters;
      replaceNewsHash(rest);
    }, 60);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetStory, shown.length]);

  const sort: NewsSort = filters.sort ?? "newest";
  const sections = useMemo(() => sectionsOf(shown, new Date(), sort), [shown, sort]);

  // Topic counts reflect all non-topic filters so counts stay helpful when narrowed to an event or era.
  const withoutTopic = useMemo(
    () =>
      filterStories(
        stories,
        { ...filters, topic: undefined },
        { entityName, childIdsOf, eraByLabel: (label) => eraByLabel.get(label) },
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stories, filters, data, eraByLabel],
  );
  const topicCounts = useMemo(() => {
    const c = new Map<NewsTopic, number>();
    for (const s of withoutTopic) c.set(s.topic, (c.get(s.topic) ?? 0) + 1);
    return c;
  }, [withoutTopic]);

  // Entities present in the feed, grouped by category, for the Atlas item filter dropdown.
  const entityOptions = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    for (const s of stories) {
      const seen = new Set<string>();
      for (const id of s.entities) {
        if (!seen.has(id)) {
          seen.add(id);
          counts.set(id, (counts.get(id) ?? 0) + 1);
        }
        const parentId = data.entityById.get(id)?.parent_id;
        if (parentId && !seen.has(parentId)) {
          seen.add(parentId);
          counts.set(parentId, (counts.get(parentId) ?? 0) + 1);
        }
      }
    }
    if (filters.entity && !counts.has(filters.entity) && data.entityById.has(filters.entity)) {
      counts.set(filters.entity, 0);
    }
    const groups: { category: Category; label: string; items: { entity: Entity; count: number }[] }[] = [];
    for (const category of CATEGORY_ORDER) {
      const items: { entity: Entity; count: number }[] = [];
      for (const [id, count] of counts) {
        const entity = data.entityById.get(id);
        if (entity?.category === category) items.push({ entity, count });
      }
      if (items.length) {
        items.sort((a, b) => a.entity.name.localeCompare(b.entity.name));
        groups.push({ category, label: CATEGORY_STYLE[category].label, items });
      }
    }
    return groups;
  }, [stories, data, filters.entity]);

  // Outlets present in the feed, with story counts.
  const outletOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of stories) {
      const seen = new Set([s.source, ...(s.also ?? []).map((c) => c.source)]);
      for (const o of seen) counts.set(o, (counts.get(o) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [stories]);

  const eraCounts = useMemo(
    () => eras.map((era) => ({ era, count: stories.filter((s) => matchesEra(s, era)).length })),
    [eras, stories],
  );
  const paperCount = useMemo(() => stories.filter((s) => Boolean(s.doi)).length, [stories]);

  // The strip shows the last 30 days of what is listed (or all filtered stories when filtered to a specific item).
  const stripStories = useMemo(() => {
    if (filters.entity || filters.era || filters.q) return shown;
    const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
    return shown.filter((s) => s.published >= since);
  }, [shown, filters.entity, filters.era, filters.q]);

  const pick = (id: string) => {
    document.getElementById(`news-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    setFlash(id);
    window.setTimeout(() => setFlash((f) => (f === id ? null : f)), 1600);
  };

  const activeEntity = filters.entity ? data?.entityById.get(filters.entity) : undefined;
  const advancedCount =
    (filters.entity ? 1 : 0) +
    (filters.era ? 1 : 0) +
    (filters.outlet ? 1 : 0) +
    (filters.paper ? 1 : 0) +
    (filters.sort && filters.sort !== "newest" ? 1 : 0);
  const hasAnyFilter = Boolean(filters.q?.trim() || filters.topic || advancedCount > 0);

  return (
    <div ref={pageRef} className="events-page br-page nw-page" style={{ "--accent": ACCENT } as CSSProperties}>
      <header className="ev-header br-intro">
        <div className="ev-title">
          <h1 className="cat-title">
            <span className="nw-title-icon">{NewsIcon}</span>
            News
          </h1>
          <span className="muted ev-count">
            new research on human origins and the world before 1 CE
            {feed?.updated && <> · updated {shortDay(feed.updated)}</>}
          </span>
        </div>
        {stories.length > 0 && (
          <Totals
            items={[
              { label: "Stories", value: stories.length },
              { label: "This month", value: stories.filter((s) => s.published >= new Date(Date.now() - 30 * 86_400_000).toISOString()).length },
              { label: "Outlets", value: outletOptions.length },
            ]}
          />
        )}
      </header>
      <div className="br-sticky">
        <div className="br-search">
          <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden>
            <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={filters.q ?? ""}
            onChange={(e) => updateFilters({ q: e.target.value }, { scrollTop: true })}
            onKeyDown={(e) => {
              if (e.key === "Escape" && filters.q) {
                e.stopPropagation();
                updateFilters({ q: "" });
              }
            }}
            placeholder="Search news"
            aria-label="Search news by headline, summary, place, period or atlas item"
          />
        </div>
        <nav className="ev-filters" aria-label="Filter news">
          <button
            className={`chip${!filters.topic ? " active" : ""}`}
            aria-pressed={!filters.topic}
            onClick={() => updateFilters({ topic: undefined }, { scrollTop: true })}
          >
            All <span className="ev-chip-count">{withoutTopic.length}</span>
          </button>
          {NEWS_TOPICS.filter((t) => topicCounts.get(t) || filters.topic === t).map((t) => (
            <button
              key={t}
              className={`chip${filters.topic === t ? " active" : ""}`}
              aria-pressed={filters.topic === t}
              onClick={() => updateFilters({ topic: filters.topic === t ? undefined : t }, { scrollTop: true })}
            >
              <span className={`nw-chip-icon topic-${t}`} aria-hidden>
                <TopicIcon topic={t} size={13} />
              </span>
              {TOPIC_LABELS[t]} <span className="ev-chip-count">{topicCounts.get(t) ?? 0}</span>
            </button>
          ))}
          <button
            type="button"
            className={`chip nw-filters-toggle${filtersOpen || advancedCount > 0 ? " active" : ""}`}
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((o) => !o)}
          >
            <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" className="nw-filter-icon">
              <path d="M2 3.5h12M4.5 8h7M6.5 12.5h3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            Filters
            {advancedCount > 0 && <span className="ev-chip-count">{advancedCount}</span>}
          </button>
          {signedIn && (
            <button
              type="button"
              className={`chip nw-alerts-toggle${alertsOpen || alertsActive ? " active" : ""}`}
              aria-expanded={alertsOpen}
              onClick={() => setAlertsOpen((o) => !o)}
            >
              {alertsActive ? "Email alerts: On" : "Email alerts"}
            </button>
          )}
        </nav>
      </div>

      <main className="ev-main nw-main">
        {filtersOpen && (
          <section className="nw-filter-tray" aria-label="Advanced news filters">
            <div className="nw-filter-grid">
              <label className="nw-field">
                <span className="nw-field-label">Atlas item</span>
                <select
                  value={filters.entity ?? ""}
                  onChange={(e) => updateFilters({ entity: e.target.value || undefined }, { push: true, scrollTop: true })}
                >
                  <option value="">All events, species &amp; items</option>
                  {entityOptions.map((g) => (
                    <optgroup key={g.category} label={g.label}>
                      {g.items.map(({ entity, count }) => (
                        <option key={entity.id} value={entity.id}>
                          {entity.name} ({count})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>

              <label className="nw-field">
                <span className="nw-field-label">Time period</span>
                <select
                  value={filters.era ?? ""}
                  onChange={(e) => updateFilters({ era: e.target.value || undefined }, { scrollTop: true })}
                >
                  <option value="">All eras</option>
                  {eraCounts
                    .filter((e) => e.count > 0 || filters.era === e.era.label)
                    .map(({ era, count }) => (
                      <option key={era.label} value={era.label}>
                        {era.label} ({count})
                      </option>
                    ))}
                </select>
              </label>

              <label className="nw-field">
                <span className="nw-field-label">Outlet</span>
                <select
                  value={filters.outlet ?? ""}
                  onChange={(e) => updateFilters({ outlet: e.target.value || undefined }, { scrollTop: true })}
                >
                  <option value="">All outlets</option>
                  {outletOptions.map(([name, count]) => (
                    <option key={name} value={name}>
                      {name} ({count})
                    </option>
                  ))}
                </select>
              </label>

              <label className="nw-field">
                <span className="nw-field-label">Sort by</span>
                <select
                  value={sort}
                  onChange={(e) => updateFilters({ sort: e.target.value as NewsSort }, { scrollTop: true })}
                >
                  {NEWS_SORTS.map((s) => (
                    <option key={s} value={s}>
                      {SORT_LABELS[s]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="nw-filter-foot">
              <label className="nw-check">
                <input
                  type="checkbox"
                  checked={Boolean(filters.paper)}
                  onChange={(e) => updateFilters({ paper: e.target.checked || undefined }, { scrollTop: true })}
                />
                <span>With research paper (DOI)</span>
                <span className="muted">({paperCount})</span>
              </label>
              {hasAnyFilter && (
                <button type="button" className="nw-clear-link" onClick={clearAll}>
                  Clear all filters
                </button>
              )}
            </div>
          </section>
        )}

        {hasAnyFilter && stories.length > 0 && (
          <div className="nw-active-bar" role="region" aria-label="Active news filters">
            <div className="nw-active-chips">
              {filters.entity && (
                <span className="nw-active-pill nw-active-entity">
                  {activeEntity && <CategoryBadge category={activeEntity.category} size={16} decorative />}
                  <span>{activeEntity ? activeEntity.name : filters.entity}</span>
                  {activeEntity && (
                    <button
                      type="button"
                      className="nw-pill-goto"
                      onClick={() => navigate(PAGE_OF[activeEntity.category], activeEntity.id)}
                      title={`Open ${activeEntity.name} (${SINGULAR[activeEntity.category]} page)`}
                    >
                      View {SINGULAR[activeEntity.category].toLowerCase()} →
                    </button>
                  )}
                  <button
                    type="button"
                    className="nw-pill-x"
                    aria-label={`Remove ${activeEntity?.name ?? filters.entity} filter`}
                    onClick={() => updateFilters({ entity: undefined }, { push: true })}
                  >
                    ✕
                  </button>
                </span>
              )}
              {filters.topic && (
                <span className="nw-active-pill">
                  <span>{TOPIC_LABELS[filters.topic]}</span>
                  <button type="button" className="nw-pill-x" aria-label="Remove topic filter" onClick={() => updateFilters({ topic: undefined })}>
                    ✕
                  </button>
                </span>
              )}
              {filters.era && (
                <span className="nw-active-pill">
                  <span>Era: {filters.era}</span>
                  <button type="button" className="nw-pill-x" aria-label="Remove era filter" onClick={() => updateFilters({ era: undefined })}>
                    ✕
                  </button>
                </span>
              )}
              {filters.outlet && (
                <span className="nw-active-pill">
                  <span>Outlet: {filters.outlet}</span>
                  <button type="button" className="nw-pill-x" aria-label="Remove outlet filter" onClick={() => updateFilters({ outlet: undefined })}>
                    ✕
                  </button>
                </span>
              )}
              {filters.paper && (
                <span className="nw-active-pill">
                  <span>Has research paper</span>
                  <button type="button" className="nw-pill-x" aria-label="Remove research paper filter" onClick={() => updateFilters({ paper: undefined })}>
                    ✕
                  </button>
                </span>
              )}
              {filters.sort && filters.sort !== "newest" && (
                <span className="nw-active-pill">
                  <span>{SORT_LABELS[filters.sort]}</span>
                  <button type="button" className="nw-pill-x" aria-label="Reset sort order" onClick={() => updateFilters({ sort: undefined })}>
                    ✕
                  </button>
                </span>
              )}
              {filters.q?.trim() && (
                <span className="nw-active-pill">
                  <span>“{filters.q.trim()}”</span>
                  <button type="button" className="nw-pill-x" aria-label="Clear search text" onClick={() => updateFilters({ q: "" })}>
                    ✕
                  </button>
                </span>
              )}
            </div>
            <div className="nw-active-meta">
              <span className="muted">
                Showing {shown.length} of {stories.length}
              </span>
              <button type="button" className="nw-clear-link" onClick={clearAll}>
                Clear all
              </button>
            </div>
          </div>
        )}

        {signedIn && alertsOpen && (
          <div className="nw-alerts-tray">
            <NewsAlertsCard compact />
          </div>
        )}
        {feed === undefined && <p className="muted">Loading…</p>}
        {feed === null && <p className="nw-empty muted">The news could not be loaded just now.</p>}
        {feed && stories.length === 0 && <p className="nw-empty muted">No news yet. The first stories will appear here.</p>}
        {stories.length > 0 && <DeepTimeStrip stories={stripStories} onPick={pick} />}
        {stories.length > 0 && shown.length === 0 && (
          <div className="cu-empty">
            <p>
              {activeEntity
                ? `No news stories match ${activeEntity.name} with the current filters.`
                : "No story matches these filters."}
            </p>
            <button className="chip" onClick={clearAll}>
              Show all stories
            </button>
          </div>
        )}
        {sections.map((sec) => (
          <section key={sec.label} className="nw-section" aria-labelledby={`nw-${sec.label}`}>
            <h2 id={`nw-${sec.label}`}>
              {sec.label} <span className="muted">· {sec.stories.length}</span>
            </h2>
            {sec.stories.map((s) => (
              <Story key={s.id} story={s} data={data} flash={flash === s.id} />
            ))}
          </section>
        ))}
        {stories.length > 0 && (
          <p className="nw-about muted">
            Headlines link to the outlets that published them. Stories are picked and summarised automatically by Claude
            (an AI model) from the outlets' news feeds, so a summary can miss a nuance: the article and the paper are the
            sources.
          </p>
        )}
      </main>
    </div>
  );
}
