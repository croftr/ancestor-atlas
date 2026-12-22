import { useMemo } from "react";
import { useData } from "../map/data";
import type { Entity } from "../types";
import { CardSection } from "../ui/CardParts";
import { NewsIcon } from "../ui/SideNav";
import { navigateToNews, shortDay, storiesForEntity, useFeed } from "./news";

const MAX_PREVIEW = 2;

/**
 * "In the news" section on an entity's info card or detail page: shows the latest linked stories
 * and a button that opens #/news filtered to this entity. Hidden when there are no matching stories.
 */
export default function NewsLinks({ entity }: { entity: Entity }) {
  const feed = useFeed();
  const data = useData();

  const stories = useMemo(() => {
    if (!feed?.stories.length) return [];
    const childIds = entity.group ? data?.childrenOf.get(entity.id)?.map((c) => c.id) : undefined;
    return storiesForEntity(feed.stories, entity.id, childIds);
  }, [feed, data, entity.id, entity.group]);

  if (stories.length === 0) return null;

  const preview = stories.slice(0, MAX_PREVIEW);
  const label = stories.length === 1 ? "View in News" : `View all ${stories.length} articles in News`;

  return (
    <CardSection title="In the news" count={stories.length} className="news-links">
      <ul className="card-news-list">
        {preview.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              className={`card-news-item topic-${s.topic}`}
              onClick={() => navigateToNews({ entity: entity.id, story: s.id })}
              title={`Open "${s.title}" on the News page`}
            >
              <span className="card-news-dot" aria-hidden="true" />
              <span className="card-news-body">
                <span className="card-news-title">{s.title}</span>
                <span className="card-news-meta">
                  {s.source} · {shortDay(s.published)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="chip news-all-chip"
        onClick={() => navigateToNews({ entity: entity.id })}
        title={`Filter the News page to stories about ${entity.name}`}
      >
        <span className="news-chip-icon" aria-hidden="true">
          {NewsIcon}
        </span>
        <span>{label}</span>
        <span className="news-chip-arrow" aria-hidden="true">→</span>
      </button>
    </CardSection>
  );
}
