import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdminStatsPayload } from "../../api/admin-stats";
import { isAnalyticsDisabled, setAnalyticsDisabled } from "../analytics";
import { useData } from "../map/data";
import { TOPIC_LABELS, useFeed } from "../news/news";
import { navigate, PAGE_OF } from "../route";
import { tourById } from "../tours/tours";
import { CategoryBadge } from "../ui/CategoryIcon";
import { useAuthStore } from "./store";
import type { FavouriteItemType } from "./types";

const DATE_FMT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const TIME_FMT = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

function formatShortDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const ageDays = (Date.now() - d.getTime()) / 86_400_000;
  if (ageDays < 1) return `Today, ${TIME_FMT.format(d)}`;
  if (ageDays < 2) return `Yesterday`;
  return DATE_FMT.format(d);
}

const ADMIN_TRACK_OVERRIDE_KEY = "umami.admin-track";

function readAdminTrackOverride(): boolean {
  try {
    return window.localStorage.getItem(ADMIN_TRACK_OVERRIDE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeAdminTrackOverride(track: boolean) {
  try {
    if (track) window.localStorage.setItem(ADMIN_TRACK_OVERRIDE_KEY, "1");
    else window.localStorage.removeItem(ADMIN_TRACK_OVERRIDE_KEY);
  } catch {
    // Private browsing or storage blocked.
  }
}

/**
 * Admin-only analytics section rendered at the bottom of `#/account`.
 * Completely invisible to non-admin users (server returns `{ isAdmin: false }`).
 */
export default function AdminSection() {
  const token = useAuthStore((s) => s.session?.access_token ?? null);
  const data = useData();
  const feed = useFeed();

  const [stats, setStats] = useState<AdminStatsPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [umamiIgnored, setUmamiIgnored] = useState(() => isAnalyticsDisabled());

  const storyTitleById = useMemo(() => {
    const m = new Map<string, string>();
    for (const s of feed?.stories ?? []) m.set(s.id, s.title);
    return m;
  }, [feed]);

  const load = useCallback(async (accessToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin-stats", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) {
        // Stay hidden if not configured locally or unauthorised.
        if (res.status === 401 || res.status === 404 || res.status === 503) {
          setStats(null);
        } else {
          setError("Could not load admin stats.");
        }
        return;
      }
      const body = (await res.json()) as { isAdmin: boolean } & Partial<AdminStatsPayload>;
      if (!body.isAdmin) {
        setStats(null);
        return;
      }
      setStats(body as AdminStatsPayload);
      // Automatically exclude confirmed admin browsers from Umami unless explicitly opted back in.
      if (!isAnalyticsDisabled() && !readAdminTrackOverride()) {
        setAnalyticsDisabled(true);
        setUmamiIgnored(true);
      } else {
        setUmamiIgnored(isAnalyticsDisabled());
      }
    } catch {
      // Network or local dev without Vercel API routes: keep hidden.
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setStats(null);
      return;
    }
    void load(token);
  }, [token, load]);

  if (!stats) return null;

  const { summary } = stats;
  const q = filter.trim().toLowerCase();
  const visibleUsers = q ? stats.users.filter((u) => u.email.toLowerCase().includes(q)) : stats.users;

  const labelFor = (itemType: FavouriteItemType, itemId: string): string => {
    if (itemType === "entity") return data?.entityById.get(itemId)?.name ?? itemId;
    if (itemType === "tour") return tourById(itemId)?.title ?? itemId;
    return storyTitleById.get(itemId) ?? itemId;
  };

  const toggleUmamiIgnored = () => {
    const nextIgnored = !umamiIgnored;
    setAnalyticsDisabled(nextIgnored);
    writeAdminTrackOverride(!nextIgnored);
    setUmamiIgnored(nextIgnored);
  };

  return (
    <section className="sv-section admin-section" aria-labelledby="sv-admin-heading">
      <div className="admin-head">
        <div>
          <h2 id="sv-admin-heading">
            Admin <span className="admin-badge">Only visible to you</span>
          </h2>
          <p className="muted admin-sub">Updated {formatShortDate(stats.generatedAt)}</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="sv-mini-btn"
            onClick={toggleUmamiIgnored}
            aria-pressed={umamiIgnored}
            title={
              umamiIgnored
                ? "This browser is excluded from Umami analytics. Click to re-enable for testing."
                : "This browser is currently tracked by Umami. Click to exclude it."
            }
          >
            {umamiIgnored ? "Umami: Ignored" : "Umami: Tracking"}
          </button>
          <button
            type="button"
            className="sv-mini-btn"
            onClick={() => token && void load(token)}
            disabled={loading}
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <p className="account-error" role="alert">
          {error}
        </p>
      )}

      <div className="admin-kpis">
        <div className="admin-kpi">
          <span className="admin-kpi-label muted">Users</span>
          <span className="admin-kpi-val">{summary.totalUsers}</span>
          <span className="admin-kpi-sub muted">
            +{summary.newUsers7d} (7d) · +{summary.newUsers30d} (30d)
          </span>
        </div>
        <div className="admin-kpi">
          <span className="admin-kpi-label muted">Active</span>
          <span className="admin-kpi-val">{summary.activeUsers7d}</span>
          <span className="admin-kpi-sub muted">in 7d · {summary.activeUsers30d} in 30d</span>
        </div>
        <div className="admin-kpi">
          <span className="admin-kpi-label muted">Favourites</span>
          <span className="admin-kpi-val">{summary.totalFavourites}</span>
          <span className="admin-kpi-sub muted">
            {summary.favouritesByType.entity} entries · {summary.favouritesByType.tour} tours · {summary.favouritesByType.news} news
          </span>
        </div>
        <div className="admin-kpi">
          <span className="admin-kpi-label muted">News alerts</span>
          <span className="admin-kpi-val">{summary.alertsActive}</span>
          <span className="admin-kpi-sub muted">
            {summary.alertsWeekly} weekly · {summary.alertsDaily} daily · {summary.alertsIncludeFavourites} favs
          </span>
        </div>
        <div className="admin-kpi">
          <span className="admin-kpi-label muted">Tours</span>
          <span className="admin-kpi-val">{summary.toursStarted}</span>
          <span className="admin-kpi-sub muted">started · {summary.toursCompleted} watched</span>
        </div>
        <div className="admin-kpi">
          <span className="admin-kpi-label muted">Alerts sent</span>
          <span className="admin-kpi-val">{summary.emailsSentTotal}</span>
          <span className="admin-kpi-sub muted">{summary.emailsSent7d} stories in 7d</span>
        </div>
      </div>

      <div className="admin-breakdowns">
        <div className="admin-card">
          <h3>Most favourited</h3>
          {stats.topFavourites.length === 0 ? (
            <p className="muted">No favourites saved yet.</p>
          ) : (
            <ul className="admin-rank">
              {stats.topFavourites.map((f) => {
                const entity = f.itemType === "entity" ? data?.entityById.get(f.itemId) : undefined;
                return (
                  <li key={`${f.itemType}:${f.itemId}`}>
                    {entity ? (
                      <button
                        type="button"
                        className="admin-rank-link"
                        onClick={() => navigate(PAGE_OF[entity.category], entity.id)}
                      >
                        <CategoryBadge category={entity.category} size={16} decorative />
                        <span>{entity.name}</span>
                      </button>
                    ) : (
                      <span className="admin-rank-name">{labelFor(f.itemType, f.itemId)}</span>
                    )}
                    <span className="admin-rank-count">{f.count}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="admin-card">
          <h3>Tours</h3>
          {stats.tourStats.length === 0 ? (
            <p className="muted">No tour activity yet.</p>
          ) : (
            <ul className="admin-rank">
              {stats.tourStats.map((t) => (
                <li key={t.tourId}>
                  <span className="admin-rank-name">{tourById(t.tourId)?.title ?? t.tourId}</span>
                  <span className="admin-rank-count muted">
                    {t.started} started · {t.completed} done
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="admin-card">
          <h3>Alert topics</h3>
          <ul className="admin-rank">
            {stats.topicCounts.map((t) => (
              <li key={t.topic}>
                <span className="admin-rank-name">{TOPIC_LABELS[t.topic]}</span>
                <span className="admin-rank-count">{t.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="admin-card admin-users-card">
        <div className="admin-users-head">
          <h3>Users ({visibleUsers.length})</h3>
          {stats.users.length > 5 && (
            <input
              type="search"
              className="account-input admin-search"
              placeholder="Filter by email…"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter users by email"
            />
          )}
        </div>
        {visibleUsers.length === 0 ? (
          <p className="muted">No matching users.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>Last sign-in</th>
                  <th>Saved</th>
                  <th>Tours</th>
                  <th>News alerts</th>
                  <th>Sent</th>
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map((u) => {
                  const alertLabel =
                    u.alertCadence === "off"
                      ? "Off"
                      : [
                          u.alertCadence === "daily" ? "Daily" : "Weekly",
                          ...u.alertTopics.map((t) => TOPIC_LABELS[t]),
                          ...(u.alertIncludeFavourites ? ["+ favs"] : []),
                        ].join(" · ");
                  return (
                    <tr key={u.id}>
                      <td className="admin-email-cell">{u.email}</td>
                      <td className="muted">{formatShortDate(u.createdAt)}</td>
                      <td className="muted">{formatShortDate(u.lastSignInAt)}</td>
                      <td>
                        {u.favouritesCount === 0 ? (
                          <span className="muted">0</span>
                        ) : (
                          <details className="admin-fav-details">
                            <summary>{u.favouritesCount}</summary>
                            <ul>
                              {u.recentFavourites.map((f) => (
                                <li key={`${f.itemType}:${f.itemId}`}>{labelFor(f.itemType, f.itemId)}</li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </td>
                      <td className="muted">
                        {u.toursStarted === 0 ? "—" : `${u.toursStarted} (${u.toursCompleted} done)`}
                      </td>
                      <td className="muted">{alertLabel}</td>
                      <td className="muted">{u.emailsSent}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
