import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useData } from "../map/data";
import { usePaleo } from "../map/paleo";
import { ROUTES } from "../routes/routes";
import { GENE_FLOWS } from "../geneflow/geneflow";
import { SKY_EVENTS } from "../sky/sky";
import { useClimate } from "../time/climate";
import { AboutIcon } from "../ui/SideNav";

const ACCENT = "#8ec5ff";
const EMAIL = "rob@robincroft.com";
const GITHUB_URL = "https://github.com/croftr/ancestor-atlas";

const MailIcon = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3.5 7l8.5 6 8.5-6" />
  </svg>
);

const GitHubIcon = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
    <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.35 9.35 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.26 10.26 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
  </svg>
);

const CopyIcon = (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const CheckIcon = (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/**
 * About page (#/about): project overview, contact details, and full data sources & credits
 * (replacing the old Sources flyout and Intro modal). The dataset licences ask for attribution,
 * so the credits remain listed here in full.
 */
export default function AboutPage() {
  const data = useData();
  const paleo = usePaleo();
  const climate = useClimate();
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);
  const routeSources = [...new Map(ROUTES.map((r) => [r.source.url, r.source])).values()];
  const geneFlowSources = [...new Map(GENE_FLOWS.map((g) => [g.source.url, g.source])).values()];
  const skySources = [...new Map(SKY_EVENTS.map((e) => [e.source.url, e.source])).values()];

  useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="events-page br-page ab-page" style={{ "--accent": ACCENT } as CSSProperties}>
      <header className="ev-header br-intro">
        <div className="ev-title">
          <h1 className="cat-title">
            <span className="ab-title-icon">{AboutIcon}</span>
            About
          </h1>
          <span className="muted ev-count">the project, contact, and data sources</span>
        </div>
      </header>

      <main className="ev-main ab-main">
        <div className="ab-top">
          <section className="ab-card ab-story" aria-labelledby="ab-project-heading">
            <div className="ab-brand">
              <img src="/logo-128.webp" alt="" className="ab-logo" width={52} height={52} />
              <div>
                <h2 id="ab-project-heading">Ancestor Atlas</h2>
                <p className="ab-tagline muted">
                  An interactive journey through deep time, from over 7 million years ago to 1 CE.
                </p>
              </div>
            </div>
            <p>
              Ancestor Atlas is a free, non-commercial hobby project created by Robin Croft to bring the many strands of
              human prehistory together in one place — hominin fossils, archaeological cultures, ancient DNA, shifting
              Ice Age coastlines, early cities, and the first civilizations.
            </p>
            <p>
              While there are many great resources covering these topics individually, little brings them all together
              so you can follow how they unfold and interact across both geography and deep time. Sites, dates, and
              climate records come from open, peer-reviewed datasets linked in each info card, with uncertain details
              clearly marked or left out.
            </p>
          </section>

          <section className="ab-card ab-contact" aria-labelledby="ab-contact-heading">
            <h2 id="ab-contact-heading">Contact &amp; feedback</h2>
            <p className="muted">
              Corrections to anything in the atlas are always welcome, as are requests to add missing cultures,
              civilizations, cities, or events — or just a note to say hello.
            </p>
            <div className="ab-links">
              <div className="ab-link-row ab-link-split">
                <a className="ab-link-main" href={`mailto:${EMAIL}`}>
                  <span className="ab-link-icon">{MailIcon}</span>
                  <span className="ab-link-body">
                    <strong>Email</strong>
                    <span className="ab-link-val">{EMAIL}</span>
                  </span>
                </a>
                <button
                  type="button"
                  className={`ab-copy-btn${copied ? " copied" : ""}`}
                  onClick={copyEmail}
                  aria-label={copied ? "Email address copied" : "Copy email address"}
                  title={copied ? "Copied!" : "Copy email address"}
                >
                  {copied ? CheckIcon : CopyIcon}
                  {copied && <span className="ab-copy-label">Copied</span>}
                </button>
              </div>
              <a className="ab-link-row" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                <span className="ab-link-icon">{GitHubIcon}</span>
                <span className="ab-link-body">
                  <strong>GitHub</strong>
                  <span className="ab-link-val">croftr/ancestor-atlas</span>
                  <span className="muted ab-link-note">Source code, data pipeline, and issue tracker</span>
                </span>
              </a>
            </div>
          </section>
        </div>

        <section className="ab-card ab-sources" aria-labelledby="ab-sources-heading">
          <h2 id="ab-sources-heading">Data sources &amp; credits</h2>
          <p className="muted ab-sources-intro">
            Each site, date and event links its own evidence in its info card. The datasets and tools behind them:
          </p>

          <div className="ab-sources-grid">
            <div className="ab-sources-group">
              <h3>Datasets</h3>
              <ul className="ab-sources-list">
                {(data?.sources ?? []).map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>{" "}
                    <span className="muted">· {s.licence}</span>
                    <div className="muted ab-citation">{s.citation}</div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ab-sources-group">
              <h3>Ice Age geography, climate &amp; layers</h3>
              <ul className="ab-sources-list">
                {[...(paleo?.sources ?? []), ...(climate?.sources ?? [])].map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>{" "}
                    <span className="muted">· {s.licence}</span>
                    <div className="muted ab-citation">{s.citation}</div>
                  </li>
                ))}
                {routeSources.map((s) => (
                  <li key={s.url}>
                    Migration routes:{" "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>{" "}
                    <span className="muted">· CC BY-SA 4.0</span>
                    <div className="muted ab-citation">
                      Each route joins dated sites on the globe, which carry their own sources.
                    </div>
                  </li>
                ))}
                {geneFlowSources.map((s) => (
                  <li key={s.url}>
                    Interbreeding:{" "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>{" "}
                    <span className="muted">· CC BY-SA 4.0</span>
                  </li>
                ))}
                {skySources.map((s) => (
                  <li key={s.url}>
                    In the sky:{" "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
                    {s.url.includes("wikipedia.org") && <span className="muted"> · CC BY-SA 4.0</span>}
                  </li>
                ))}
              </ul>

              <h3 className="ab-subhead">Map</h3>
              <ul className="ab-sources-list">
                <li>
                  Land outlines, rivers and natural lakes:{" "}
                  <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>{" "}
                  <span className="muted">· public domain</span>
                </li>
                <li>
                  Shaded relief and bathymetry:{" "}
                  <a href="https://doi.org/10.25921/fd45-gt74" target="_blank" rel="noopener noreferrer">ETOPO 2022 (NOAA NCEI)</a>{" "}
                  <span className="muted">· public domain</span>
                </li>
                <li>
                  Map labels typeface:{" "}
                  <a href="https://fonts.google.com/noto/specimen/Noto+Sans" target="_blank" rel="noopener noreferrer">Noto Sans</a>{" "}
                  <span className="muted">· SIL OFL 1.1</span>
                </li>
                <li>
                  Globe rendering:{" "}
                  <a href="https://maplibre.org/" target="_blank" rel="noopener noreferrer">MapLibre GL JS</a>{" "}
                  <span className="muted">· BSD 3-Clause</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
