import { useData } from "../map/data";
import { usePaleo } from "../map/paleo";
import { ROUTES } from "../routes/routes";
import { GENE_FLOWS } from "../geneflow/geneflow";
import { SKY_EVENTS } from "../sky/sky";
import { useClimate } from "../time/climate";

/**
 * Data sources and credits, shown from the side menu (it replaces the legend's "Data sources"
 * list and the map's attribution box). The licences ask for attribution, so it must stay reachable.
 */
export default function SourcesContent() {
  const data = useData();
  const paleo = usePaleo();
  const climate = useClimate();
  const routeSources = [...new Map(ROUTES.map((r) => [r.source.url, r.source])).values()];
  const geneFlowSources = [...new Map(GENE_FLOWS.map((g) => [g.source.url, g.source])).values()];
  const skySources = [...new Map(SKY_EVENTS.map((e) => [e.source.url, e.source])).values()];
  return (
    <div className="sources-panel">
      <p className="muted sources-intro">
        Each site, date and event links its own evidence in its info card. The datasets behind them:
      </p>
      <ul className="sources-list">
        {(data?.sources ?? []).map((s) => (
          <li key={s.id}>
            <a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> <span className="muted">· {s.licence}</span>
            <div className="muted">{s.citation}</div>
          </li>
        ))}
      </ul>
      <div className="settings-label sources-map-label">Ice Age geography and climate</div>
      <ul className="sources-list">
        {[...(paleo?.sources ?? []), ...(climate?.sources ?? [])].map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> <span className="muted">· {s.licence}</span>
            <div className="muted">{s.citation}</div>
          </li>
        ))}
        {routeSources.map((s) => (
          <li key={s.url}>
            Migration routes: <a href={s.url} target="_blank" rel="noreferrer">{s.label}</a> <span className="muted">· CC BY-SA 4.0</span>
            <div className="muted">Each route joins dated sites on the globe, which carry their own sources.</div>
          </li>
        ))}
        {geneFlowSources.map((s) => (
          <li key={s.url}>
            Interbreeding: <a href={s.url} target="_blank" rel="noreferrer">{s.label}</a> <span className="muted">· CC BY-SA 4.0</span>
          </li>
        ))}
        {skySources.map((s) => (
          <li key={s.url}>
            In the sky: <a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>
            {s.url.includes("wikipedia.org") && <span className="muted"> · CC BY-SA 4.0</span>}
          </li>
        ))}
      </ul>
      <div className="settings-label sources-map-label">Map</div>
      <ul className="sources-list">
        <li>
          Land outlines, rivers and natural lakes: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>{" "}
          <span className="muted">· public domain</span>
        </li>
        <li>
          Shaded relief and bathymetry: <a href="https://doi.org/10.25921/fd45-gt74" target="_blank" rel="noreferrer">ETOPO 2022 (NOAA NCEI)</a>{" "}
          <span className="muted">· public domain</span>
        </li>
        <li>
          Map labels typeface: <a href="https://fonts.google.com/noto/specimen/Noto+Sans" target="_blank" rel="noreferrer">Noto Sans</a>{" "}
          <span className="muted">· SIL OFL 1.1</span>
        </li>
        <li>
          Globe rendering: <a href="https://maplibre.org/" target="_blank" rel="noreferrer">MapLibre GL JS</a>{" "}
          <span className="muted">· BSD 3-Clause</span>
        </li>
      </ul>
    </div>
  );
}
