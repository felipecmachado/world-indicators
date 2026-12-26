import { memo, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { getDisplayName } from '../data/displayName';
import type { Country, World } from '../data/types';
import { useLanguage } from '../i18n';
import type { CountryShape } from './mapGeometry';
import { buildMapLabels } from './mapLabels';
import type { ComparedShape, GetFill } from './mapLayers';
import { useMapGeometry } from './useMapGeometry';
import { useMapRenderer } from './useMapRenderer';
import { ZoomControls } from './ZoomControls';
import './map.css';

export type GetDetail = (country: Country) => string | null;

export interface ComparedOutline {
  iso3: string;
  slot: number;
  color: string;
}

export interface WorldMapProps {
  world: World;
  label: string;
  getFill: GetFill;
  getDetail: GetDetail;
  selectedIso3: string | null;
  compared: readonly ComparedOutline[];
  members: readonly string[];
  isPlaceShown: boolean;
  focusIso3: string | null;
  panel: string | null;
  onPick: (country: Country | null, isAdding: boolean) => void;
  onClear: () => void;
  onFirstDraw: () => void;
}

const TOOLTIP_OFFSET = 16;

function moveTooltip(tooltip: HTMLElement, x: number, y: number): void {
  const { offsetWidth, offsetHeight, style } = tooltip;
  const overflowsRight = x + TOOLTIP_OFFSET + offsetWidth > window.innerWidth;
  const overflowsBottom = y + TOOLTIP_OFFSET + offsetHeight > window.innerHeight;
  const left = x + (overflowsRight ? -TOOLTIP_OFFSET - offsetWidth : TOOLTIP_OFFSET);
  const top = y + (overflowsBottom ? -TOOLTIP_OFFSET - offsetHeight : TOOLTIP_OFFSET);
  style.transform = `translate(${left}px, ${top}px)`;
}

export const WorldMap = memo(function WorldMap(props: WorldMapProps) {
  const { world, label, getFill, getDetail, selectedIso3, compared, focusIso3, panel } = props;
  const { members, isPlaceShown } = props;
  const { onPick, onClear, onFirstDraw } = props;
  const { language } = useLanguage();
  const viewport = useRef<HTMLDivElement>(null);
  const visibleArea = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const tooltip = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<CountryShape | null>(null);

  const geometry = useMapGeometry(world);
  const glyphs = useMemo(
    () => (geometry ? buildMapLabels(geometry, language) : []),
    [geometry, language],
  );
  const shapesByCode = useMemo(
    () => new Map(geometry?.shapes.map((shape) => [shape.country.iso3, shape])),
    [geometry],
  );
  const findShape = (iso3: string | null) => (iso3 && shapesByCode.get(iso3)) || null;
  const selected = findShape(selectedIso3);
  const comparedShapes = useMemo(
    () =>
      compared.flatMap(({ iso3, slot, color }): ComparedShape[] => {
        const shape = shapesByCode.get(iso3);
        return shape ? [{ slot, color, shape }] : [];
      }),
    [compared, shapesByCode],
  );
  const memberShapes = useMemo(
    () => members.flatMap((iso3) => shapesByCode.get(iso3) ?? []),
    [members, shapesByCode],
  );
  const detail = hovered && getDetail(hovered.country);

  const pickShape = (shape: CountryShape | null, isAdding: boolean) => {
    const isShown = shape === selected && (shape !== null || !isPlaceShown);
    if (isShown && !isAdding) return;
    onPick(shape?.country ?? null, isAdding);
  };

  const zoomControls = useMapRenderer({
    viewport,
    visibleArea,
    controls,
    geometry,
    glyphs,
    getFill,
    hovered,
    selected,
    compared: comparedShapes,
    members: memberShapes,
    isPlaceShown,
    focus: findShape(focusIso3),
    panel,
    onHover: setHovered,
    onTap: pickShape,
    onFirstDraw,
  });

  useEffect(() => {
    if (selectedIso3 === null && !isPlaceShown) return;
    const clearOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClear();
    };
    window.addEventListener('keydown', clearOnEscape);
    return () => window.removeEventListener('keydown', clearOnEscape);
  }, [selectedIso3, isPlaceShown, onClear]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (tooltip.current) moveTooltip(tooltip.current, event.clientX, event.clientY);
  };

  return (
    <div className="world-map">
      <div
        ref={viewport}
        className="viewport"
        role="img"
        aria-label={label}
        data-hovering={hovered !== null}
        onPointerMove={handlePointerMove}
      >
        <div className="canvas" />
      </div>
      <div ref={visibleArea} className="visible-area" aria-hidden="true" />
      <div className="paper-grain" aria-hidden="true" />
      <div className="paper-vignette" aria-hidden="true" />
      <div ref={tooltip} className="tooltip" data-visible={hovered !== null}>
        {hovered && <span className="tooltip-name">{getDisplayName(language, hovered.country)}</span>}
        {detail && <span className="tooltip-detail">{detail}</span>}
      </div>
      <ZoomControls ref={controls} {...zoomControls} />
    </div>
  );
});
