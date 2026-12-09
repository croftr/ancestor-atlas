import { useEffect, useState } from "react";
import { TOPIC_LABELS } from "../news/news";
import { TopicIcon } from "../news/TopicIcon";
import { NEWS_TOPICS, type NewsTopic } from "../news/types";
import { useAuthStore } from "./store";
import type { NewsCadence } from "./types";
import { useUserDataStore } from "./userData";

const CADENCES: { value: NewsCadence; label: string; hint: string }[] = [
  { value: "off", label: "Off", hint: "No emails" },
  { value: "weekly", label: "Weekly", hint: "Sunday digest" },
  { value: "daily", label: "Daily", hint: "Only when a matching story arrives" },
];

/**
 * Signed-in-only email alert preferences for the nightly news feed.
 * Embedded both on `#/saved` and (collapsible) in `#/news`.
 */
export default function NewsAlertsCard({ compact = false }: { compact?: boolean }) {
  const signedIn = useAuthStore((s) => s.status === "signed_in");
  const email = useAuthStore((s) => s.user?.email ?? "");
  const newsSub = useUserDataStore((s) => s.newsSub);
  const favEntityCount = useUserDataStore(
    (s) => s.favourites.filter((f) => f.item_type === "entity").length,
  );

  const [cadence, setCadence] = useState<NewsCadence>("off");
  const [topics, setTopics] = useState<NewsTopic[]>([]);
  const [includeFavs, setIncludeFavs] = useState(false);
  const [busy, setBusy] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!newsSub) {
      setCadence("off");
      setTopics([]);
      setIncludeFavs(false);
      return;
    }
    setCadence(newsSub.cadence);
    setTopics(newsSub.topics);
    setIncludeFavs(newsSub.include_favourites);
  }, [newsSub]);

  if (!signedIn) return null;

  const toggleTopic = (t: NewsTopic) => {
    setSavedMsg(null);
    setTopics((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const dirty =
    cadence !== (newsSub?.cadence ?? "off") ||
    includeFavs !== (newsSub?.include_favourites ?? false) ||
    [...topics].sort().join(",") !== [...(newsSub?.topics ?? [])].sort().join(",");

  const missingCriteria = cadence !== "off" && topics.length === 0 && !includeFavs;

  const onSave = async () => {
    setError(null);
    setSavedMsg(null);
    setBusy(true);
    const res = await useUserDataStore.getState().saveNewsSubscription({
      topics,
      include_favourites: includeFavs,
      cadence,
    });
    setBusy(false);
    if (res.error) {
      setError(res.error);
    } else {
      setSavedMsg(cadence === "off" ? "Alerts turned off." : "Alert preferences saved.");
    }
  };

  return (
    <section className={`alerts-card${compact ? " compact" : ""}`} aria-label="News email alerts">
      <div className="alerts-head">
        <div>
          <h3>Email alerts</h3>
          <p className="muted">
            Get an email at <strong>{email}</strong> when new research matches your interests. Never sent when there are
            no new stories; one-click unsubscribe in every email.
          </p>
        </div>
      </div>

      <div className="alerts-row">
        <div className="alerts-label">Frequency</div>
        <div className="alerts-cadence" role="radiogroup" aria-label="Alert frequency">
          {CADENCES.map((c) => (
            <button
              key={c.value}
              type="button"
              role="radio"
              aria-checked={cadence === c.value}
              className={`alerts-cadence-btn${cadence === c.value ? " active" : ""}`}
              onClick={() => {
                setSavedMsg(null);
                setCadence(c.value);
              }}
            >
              <span className="alerts-cadence-name">{c.label}</span>
              <span className="alerts-cadence-hint muted">{c.hint}</span>
            </button>
          ))}
        </div>
      </div>

      {cadence !== "off" && (
        <>
          <div className="alerts-row">
            <div className="alerts-label">Topics</div>
            <div className="alerts-topics" role="group" aria-label="Alert topics">
              {NEWS_TOPICS.map((t) => {
                const on = topics.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    className={`chip topic-${t}${on ? " active" : ""}`}
                    aria-pressed={on}
                    onClick={() => toggleTopic(t)}
                  >
                    <span className={`nw-chip-icon topic-${t}`} aria-hidden>
                      <TopicIcon topic={t} size={13} />
                    </span>
                    {TOPIC_LABELS[t]}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="alerts-fav-check">
            <input
              type="checkbox"
              checked={includeFavs}
              onChange={(e) => {
                setSavedMsg(null);
                setIncludeFavs(e.target.checked);
              }}
            />
            <span>
              Alert me when a story mentions any of my favourites
              <span className="muted">
                {favEntityCount > 0
                  ? `Currently watching ${favEntityCount} saved ${favEntityCount === 1 ? "entry" : "entries"}.`
                  : "Save any species, culture, civilization, city, or event to follow it automatically."}
              </span>
            </span>
          </label>
        </>
      )}

      {missingCriteria && (
        <p className="alerts-hint muted">Pick at least one topic or tick favourites above so we know what to send.</p>
      )}
      {error && (
        <p className="account-error" role="alert">
          {error}
        </p>
      )}

      <div className="alerts-foot">
        <button
          type="button"
          className="account-btn primary alerts-save-btn"
          onClick={onSave}
          disabled={busy || !dirty || missingCriteria}
        >
          {busy ? "Saving…" : "Save alert preferences"}
        </button>
        {savedMsg && (
          <span className="alerts-saved" role="status">
            {savedMsg}
          </span>
        )}
      </div>
    </section>
  );
}
