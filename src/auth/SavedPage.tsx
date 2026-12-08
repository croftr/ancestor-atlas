import { useMemo, useState, type CSSProperties } from "react";
import { BASEMAP_THEMES } from "../config";
import Totals from "../browse/Totals";
import { useData } from "../map/data";
import { shortDay, TOPIC_LABELS, useFeed } from "../news/news";
import { TopicTile } from "../news/TopicIcon";
import { navigate, PAGE_OF } from "../route";
import { useStore } from "../store";
import { formatRange } from "../time/scale";
import { stopsOf } from "../tours/summary";
import { tourById } from "../tours/tours";
import { watchTour } from "../tours/watchTour";
import { CardIcon } from "../ui/CardParts";
import { CategoryBadge, SINGULAR } from "../ui/CategoryIcon";
import DataLoading from "../ui/DataLoading";
import NewsAlertsCard from "./NewsAlertsCard";
import AdminSection from "./AdminSection";
import { useAuthStore } from "./store";
import type { FavouriteItemType } from "./types";
import { useUserDataStore } from "./userData";

type Filter = "all" | FavouriteItemType;

const ACCENT = "#f0c46e";

const AccountTitleIcon = (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 19.5c1.5-3.5 4-5 7-5s5.5 1.5 7 5" />
  </svg>
);

/**
 * Signed-in user's account page (#/account, also aliased at #/saved):
 * favourites, tour progress, news email alerts, and synced globe settings.
 */
export default function SavedPage() {
  const status = useAuthStore((s) => s.status);
  const email = useAuthStore((s) => s.user?.email);
  const favourites = useUserDataStore((s) => s.favourites);
  const loading = useUserDataStore((s) => s.loading);
  const tourProgress = useUserDataStore((s) => s.tourProgress);
  const newsSub = useUserDataStore((s) => s.newsSub);

  const data = useData();
  const feed = useFeed();
  const focusEntity = useStore((s) => s.focusEntity);
  const basemap = useStore((s) => s.basemap);
  const paleo = useStore((s) => s.paleo);
  const geography = useStore((s) => s.geography);
  const routes = useStore((s) => s.routes);
  const geneFlow = useStore((s) => s.geneFlow);
  const dna = useStore((s) => s.dna);
  const dnaColour = useStore((s) => s.dnaColour);
  const climatePanel = useStore((s) => s.climatePanel);
  const legendPanel = useStore((s) => s.legendPanel);
  const [filter, setFilter] = useState<Filter>("all");

  const storyById = useMemo(() => {
    const m = new Map<string, NonNullable<typeof feed>["stories"][number]>();
    for (const s of feed?.stories ?? []) m.set(s.id, s);
    return m;
  }, [feed]);

  const counts = useMemo(() => {
    const c = { entity: 0, tour: 0, news: 0 };
    for (const f of favourites) c[f.item_type]++;
    return c;
  }, [favourites]);

  const progressList = useMemo(() => {
    return Object.values(tourProgress)
      .map((p) => {
        const tour = tourById(p.tour_id);
        if (!tour) return null;
        const stops = data ? stopsOf(tour, data) : [];
        return { progress: p, tour, totalStops: stops.length || tour.stops.length };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.progress.updated_at.localeCompare(a.progress.updated_at));
  }, [tourProgress, data]);

  if (status === "loading") {
    return (
      <div className="events-page">
        <div className="ev-loading muted">
          <DataLoading />
        </div>
      </div>
    );
  }

  if (status !== "signed_in") {
    return (
      <div className="events-page br-page sv-page" style={{ "--accent": ACCENT } as CSSProperties}>
        <header className="ev-header br-intro">
          <div className="ev-title">
            <h1 className="cat-title">
              <span className="sv-title-icon">{AccountTitleIcon}</span>
              Your account
            </h1>
            <span className="muted ev-count">your favourites, tour progress, news alerts and synced settings</span>
          </div>
        </header>
        <main className="ev-main sv-main">
          <div className="sv-empty">
            <p>Sign in via the left rail to save favourite places, resume guided tours, and manage email news alerts.</p>
            <button type="button" className="tl-btn" onClick={() => navigate("globe")}>
              Back to globe
            </button>
          </div>
        </main>
      </div>
    );
  }

  const shown = filter === "all" ? favourites : favourites.filter((f) => f.item_type === filter);
  const alertsActive = newsSub && newsSub.cadence !== "off";

  return (
    <div className="events-page br-page sv-page" style={{ "--accent": ACCENT } as CSSProperties}>
      <header className="ev-header br-intro">
        <div className="ev-title">
          <h1 className="cat-title">
            <span className="sv-title-icon">{AccountTitleIcon}</span>
            Your account
          </h1>
          <span className="muted ev-count">
            {email
              ? `${email} · news alerts ${alertsActive ? newsSub.cadence : "off"} · settings sync automatically`
              : "your favourites, tour progress, news alerts and synced settings"}
          </span>
        </div>
        <Totals
          items={[
            { label: "Saved", value: favourites.length },
            { label: "Tours started", value: progressList.length },
            { label: "Tours watched", value: progressList.filter((p) => p.progress.completed).length },
          ]}
        />
      </header>

      <main className="ev-main sv-main">
        <section className="sv-section" aria-labelledby="sv-favs-heading">
          <div className="sv-section-head">
            <h2 id="sv-favs-heading">Favourites</h2>
            {favourites.length > 0 && (
              <div className="ev-filters" role="group" aria-label="Filter saved items">
                <button className={`chip${filter === "all" ? " active" : ""}`} onClick={() => setFilter("all")}>
                  All <span className="ev-chip-count">{favourites.length}</span>
                </button>
                {counts.entity > 0 && (
                  <button className={`chip${filter === "entity" ? " active" : ""}`} onClick={() => setFilter("entity")}>
                    Atlas entries <span className="ev-chip-count">{counts.entity}</span>
                  </button>
                )}
                {counts.tour > 0 && (
                  <button className={`chip${filter === "tour" ? " active" : ""}`} onClick={() => setFilter("tour")}>
                    Tours <span className="ev-chip-count">{counts.tour}</span>
                  </button>
                )}
                {counts.news > 0 && (
                  <button className={`chip${filter === "news" ? " active" : ""}`} onClick={() => setFilter("news")}>
                    News <span className="ev-chip-count">{counts.news}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {loading && favourites.length === 0 ? (
            <p className="muted">Loading saved items…</p>
          ) : favourites.length === 0 ? (
            <div className="sv-empty">
              <p>Nothing saved yet. Click <strong>Save</strong> on any species, culture, civilization, city, event, tour, or news story to keep it here.</p>
            </div>
          ) : (
            <ul className="sv-list">
              {shown.map((fav) => {
                const key = `${fav.item_type}:${fav.item_id}`;
                const remove = () => void useUserDataStore.getState().toggleFavourite(fav.item_type, fav.item_id);

                if (fav.item_type === "entity") {
                  const e = data?.entityById.get(fav.item_id);
                  if (!e) return null;
                  return (
                    <li key={key} className="sv-item">
                      <button
                        type="button"
                        className="sv-item-main"
                        onClick={() => navigate(PAGE_OF[e.category], e.id)}
                      >
                        <CategoryBadge category={e.category} size={30} decorative />
                        <span className="sv-item-text">
                          <span className="sv-item-title">{e.name}</span>
                          <span className="sv-item-sub muted">
                            {SINGULAR[e.category]} · {e.date_text ?? formatRange(e.start_year, e.end_year)}
                          </span>
                        </span>
                      </button>
                      <div className="sv-item-actions">
                        <button
                          type="button"
                          className="sv-mini-btn"
                          onClick={() => {
                            focusEntity(e.id);
                            navigate("globe");
                          }}
                          title="Show on the globe"
                        >
                          <CardIcon name="globe" size={14} />
                          Globe
                        </button>
                        <button type="button" className="sv-remove" onClick={remove} aria-label={`Remove ${e.name}`} title="Remove from saved">
                          <CardIcon name="close" size={14} />
                        </button>
                      </div>
                    </li>
                  );
                }

                if (fav.item_type === "tour") {
                  const tour = tourById(fav.item_id);
                  if (!tour) return null;
                  const prog = tourProgress[tour.id];
                  const canResume = prog && !prog.completed && prog.stop_index > 0 && prog.stop_index < tour.stops.length;
                  return (
                    <li key={key} className="sv-item">
                      <button
                        type="button"
                        className="sv-item-main"
                        onClick={() => watchTour(tour.id, canResume ? prog.stop_index : undefined)}
                      >
                        <span className="sv-item-badge tour" aria-hidden>
                          <svg viewBox="0 0 16 16" width="15" height="15">
                            <path d="M4.5 2.5v11L13.5 8z" fill="currentColor" />
                          </svg>
                        </span>
                        <span className="sv-item-text">
                          <span className="sv-item-title">{tour.title}</span>
                          <span className="sv-item-sub muted">
                            Guided tour · {tour.stops.length} stops
                            {prog?.completed ? " · Watched" : canResume ? ` · At stop ${prog.stop_index + 1}` : ""}
                          </span>
                        </span>
                      </button>
                      <div className="sv-item-actions">
                        <button
                          type="button"
                          className="sv-mini-btn"
                          onClick={() => watchTour(tour.id, canResume ? prog.stop_index : undefined)}
                        >
                          {canResume ? `Resume (${prog.stop_index + 1})` : "Watch"}
                        </button>
                        <button type="button" className="sv-remove" onClick={remove} aria-label={`Remove ${tour.title}`} title="Remove from saved">
                          <CardIcon name="close" size={14} />
                        </button>
                      </div>
                    </li>
                  );
                }

                const story = storyById.get(fav.item_id);
                if (!story) {
                  return (
                    <li key={key} className="sv-item">
                      <div className="sv-item-main">
                        <span className="sv-item-text">
                          <span className="sv-item-title muted">Saved news story ({fav.item_id})</span>
                          <span className="sv-item-sub muted">No longer in the current feed</span>
                        </span>
                      </div>
                      <div className="sv-item-actions">
                        <button type="button" className="sv-remove" onClick={remove} aria-label="Remove saved news story" title="Remove from saved">
                          <CardIcon name="close" size={14} />
                        </button>
                      </div>
                    </li>
                  );
                }

                return (
                  <li key={key} className="sv-item">
                    <a
                      className="sv-item-main"
                      href={story.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <TopicTile topic={story.topic} />
                      <span className="sv-item-text">
                        <span className="sv-item-title">{story.title}</span>
                        <span className="sv-item-sub muted">
                          {TOPIC_LABELS[story.topic]} · {story.source} · {shortDay(story.published)} · {story.period.text}
                        </span>
                      </span>
                    </a>
                    <div className="sv-item-actions">
                      <button type="button" className="sv-remove" onClick={remove} aria-label={`Remove ${story.title}`} title="Remove from saved">
                        <CardIcon name="close" size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {progressList.length > 0 && (
          <section className="sv-section" aria-labelledby="sv-tours-heading">
            <h2 id="sv-tours-heading">Tour progress</h2>
            <ul className="sv-list">
              {progressList.map(({ progress, tour, totalStops }) => {
                const canResume = !progress.completed && progress.stop_index > 0 && progress.stop_index < totalStops;
                return (
                  <li key={tour.id} className="sv-item">
                    <button
                      type="button"
                      className="sv-item-main"
                      onClick={() => watchTour(tour.id, canResume ? progress.stop_index : undefined)}
                    >
                      <span className="sv-item-badge tour" aria-hidden>
                        <svg viewBox="0 0 16 16" width="15" height="15">
                          <path d="M4.5 2.5v11L13.5 8z" fill="currentColor" />
                        </svg>
                      </span>
                      <span className="sv-item-text">
                        <span className="sv-item-title">
                          {tour.title}
                          {progress.completed && <span className="tp-watched-badge">Watched</span>}
                        </span>
                        <span className="sv-item-sub muted">
                          {progress.completed
                            ? `Completed all ${totalStops} stops`
                            : `Stop ${Math.min(progress.stop_index + 1, totalStops)} of ${totalStops}`}
                        </span>
                      </span>
                    </button>
                    <div className="sv-item-actions">
                      <button
                        type="button"
                        className="sv-mini-btn"
                        onClick={() => watchTour(tour.id, canResume ? progress.stop_index : undefined)}
                      >
                        {canResume ? `Resume (${progress.stop_index + 1}/${totalStops})` : "Watch again"}
                      </button>
                      <button
                        type="button"
                        className="sv-remove"
                        onClick={() => void useUserDataStore.getState().clearTourProgress(tour.id)}
                        aria-label={`Clear progress for ${tour.title}`}
                        title="Clear progress"
                      >
                        <CardIcon name="close" size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="sv-section" aria-labelledby="sv-alerts-heading">
          <h2 id="sv-alerts-heading">News alerts</h2>
          <NewsAlertsCard />
        </section>

        <section className="sv-section" aria-labelledby="sv-settings-heading">
          <h2 id="sv-settings-heading">Synced globe settings</h2>
          <div className="sv-settings-card">
            <p className="muted">
              Changes you make in the Settings menu on the left rail automatically sync across every device you sign in on.
            </p>
            <dl className="sv-settings-grid">
              <div>
                <dt>Globe theme</dt>
                <dd>{BASEMAP_THEMES[basemap]?.label ?? basemap}</dd>
              </div>
              <div>
                <dt>Coastlines &amp; ice</dt>
                <dd>{paleo ? "On" : "Off"}</dd>
              </div>
              <div>
                <dt>Terrain &amp; rivers</dt>
                <dd>{geography ? "On" : "Off"}</dd>
              </div>
              <div>
                <dt>Migration routes</dt>
                <dd>{routes ? "On" : "Off"}</dd>
              </div>
              <div>
                <dt>Interbreeding</dt>
                <dd>{geneFlow ? "On" : "Off"}</dd>
              </div>
              <div>
                <dt>Ancient DNA</dt>
                <dd>{dna ? `On (${dnaColour === "y" ? "Y-DNA" : dnaColour === "mt" ? "mtDNA" : "Plain"})` : "Off"}</dd>
              </div>
              <div>
                <dt>Legend panel</dt>
                <dd>{legendPanel ? "On" : "Off"}</dd>
              </div>
              <div>
                <dt>Climate panel</dt>
                <dd>{climatePanel ? "On" : "Off"}</dd>
              </div>
            </dl>
          </div>
        </section>

        <AdminSection />
      </main>
    </div>
  );
}
