import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  ARCHAEOLOGICAL_AGES,
  GEOLOGICAL_EPOCHS,
  periodAt,
  periodBounds,
  periodLabel,
  type TimePeriod,
} from "../time/periods";
import { yearToPos } from "../time/scale";

interface HoverState {
  period: TimePeriod;
  /** Midpoint along the strip (0..1), used to position the hover card. */
  mid: number;
}

function StripRow({
  periods,
  activeId,
  hoveredId,
  pos,
  stripW,
  label,
  kind,
  onHover,
}: {
  periods: TimePeriod[];
  activeId?: string;
  hoveredId?: string;
  pos: number;
  stripW: number;
  label: string;
  kind: "ages" | "geo";
  onHover: (next: HoverState | null) => void;
}) {
  return (
    <div
      className={`time-strip-row time-strip-${kind}`}
      role="group"
      aria-label={label}
      onPointerLeave={() => onHover(null)}
    >
      {periods.map((p, i) => {
        const bounds = periodBounds(p);
        const text = periodLabel(p, bounds.width * stripW);
        const isActive = p.id === activeId;
        const isHovered = p.id === hoveredId;
        const prevColor = i > 0 ? periods[i - 1].color : undefined;
        return (
          <div
            key={p.id}
            className={`time-strip-band${isActive ? " active" : ""}${isHovered ? " hovered" : ""}${p.muted ? " muted-band" : ""}${p.softStart ? " soft-start" : ""}`}
            style={
              {
                left: `${bounds.left * 100}%`,
                width: `${bounds.width * 100}%`,
                "--band": p.color,
                ...(prevColor ? { "--prev-band": prevColor } : {}),
              } as CSSProperties
            }
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") onHover({ period: p, mid: bounds.mid });
            }}
          >
            {text && <span className="time-strip-label">{text}</span>}
          </div>
        );
      })}
      <span className="time-strip-now" style={{ left: `${pos * 100}%` }} aria-hidden="true" />
    </div>
  );
}

/**
 * Optional visual strips aligned 1:1 with the globe's time slider: the 5-age archaeological
 * system (Paleolithic through Iron Age) and geological epochs (Miocene through Holocene).
 * Non-clickable; hovering any band displays an info card above the slider.
 */
export default function TimeStrips({
  year,
  showAges,
  showGeo,
  suppressTooltip = false,
}: {
  year: number;
  showAges: boolean;
  showGeo: boolean;
  suppressTooltip?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [stripW, setStripW] = useState(800);
  const [hovered, setHovered] = useState<HoverState | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0) setStripW(el.clientWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showAges, showGeo]);

  useEffect(() => {
    if (suppressTooltip) setHovered(null);
  }, [suppressTooltip]);

  if (!showAges && !showGeo) return null;

  const pos = yearToPos(year);
  const activeAge = showAges ? periodAt(ARCHAEOLOGICAL_AGES, year) : undefined;
  const activeGeo = showGeo ? periodAt(GEOLOGICAL_EPOCHS, year) : undefined;
  const tip = suppressTooltip ? null : hovered;

  const tipW = Math.min(320, Math.max(180, stripW));
  const anchorPx = tip ? tip.mid * stripW : 0;
  const tipLeft = tip ? Math.max(0, Math.min(stripW - tipW, anchorPx - tipW / 2)) : 0;
  const arrowLeft = tip ? Math.max(14, Math.min(tipW - 14, anchorPx - tipLeft)) : 0;

  return (
    <div className="time-strips" ref={wrapRef} onPointerLeave={() => setHovered(null)}>
      {showAges && (
        <StripRow
          periods={ARCHAEOLOGICAL_AGES}
          activeId={activeAge?.id}
          hoveredId={tip?.period.id}
          pos={pos}
          stripW={stripW}
          label="Archaeological ages"
          kind="ages"
          onHover={setHovered}
        />
      )}
      {showGeo && (
        <StripRow
          periods={GEOLOGICAL_EPOCHS}
          activeId={activeGeo?.id}
          hoveredId={tip?.period.id}
          pos={pos}
          stripW={stripW}
          label="Geological epochs"
          kind="geo"
          onHover={setHovered}
        />
      )}
      {tip && (
        <div
          className="time-strip-tip"
          role="tooltip"
          style={
            {
              width: `${tipW}px`,
              left: `${tipLeft}px`,
              "--arrow-x": `${arrowLeft}px`,
              "--band": tip.period.color,
            } as CSSProperties
          }
        >
          <div className="time-strip-tip-kicker">
            {tip.period.scale === "geological" ? "Geological epoch" : "Archaeological age"}
          </div>
          <div className="time-strip-tip-head">
            <span className="time-strip-tip-swatch" aria-hidden="true" />
            <strong>{tip.period.label}</strong>
          </div>
          <div className="time-strip-tip-dates">{tip.period.dateText}</div>
          <p className="time-strip-tip-summary">{tip.period.summary}</p>
          {tip.period.note && <p className="time-strip-tip-note">{tip.period.note}</p>}
        </div>
      )}
    </div>
  );
}
