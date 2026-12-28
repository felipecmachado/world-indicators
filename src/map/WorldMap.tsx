import { memo, useMemo, useRef, useState, type PointerEvent, type RefObject } from 'react';
import type { YearMotion } from '../app/yearMotion';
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

export type GetYearFill = (year: number | null) => GetFill;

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
  getYearFill: GetYearFill;
  motion: YearMotion;
  getDetail: GetDetail;
  selectedIso3: string | null;
  compared: readonly ComparedOutline[];
  members: readonly string[];
  isPlaceShown: boolean;
  sheetWidth: number;
  focusIso3: string | null;
  bubbles: RefObject<HTMLDivElement | null>;
  anchorIso3: string | null;
  onPick: (country: Country | null, isAdding: boolean) => void;
  onFirstDraw: () => void;
}

const TOOLTIP_OFFSET = 14;

function moveTooltip(tooltip: HTMLElement, x: number, y: number): void {
  const { offsetWidth, offsetHeight, style } = tooltip;
  const overflowsRight = x + TOOLTIP_OFFSET + offsetWidth > window.innerWidth;
  const overflowsBottom = y + TOOLTIP_OFFSET + offsetHeight > window.innerHeight;
  const left = x + (overflowsRight ? -TOOLTIP_OFFSET - offsetWidth : TOOLTIP_OFFSET);
  const top = y + (overflowsBottom ? -TOOLTIP_OFFSET - offsetHeight : TOOLTIP_OFFSET);
  style.transform = `translate(${left}px, ${top}px)`;
}

export const WorldMap = memo(function WorldMap(props: WorldMapProps) {
  const { world, label, getFill, getDetail, selectedIso3, compared, focusIso3 } = props;
  const { members, isPlaceShown, sheetWidth, getYearFill, motion } = props;
  const { bubbles, anchorIso3, onPick, onFirstDraw } = props;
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
    bubbles,
    geometry,
    glyphs,
    getFill,
    getYearFill,
    motion,
    hovered,
    selected,
    compared: comparedShapes,
    members: memberShapes,
    isPlaceShown,
    sheetWidth,
    focus: findShape(focusIso3),
    anchor: findShape(anchorIso3),
    onHover: setHovered,
    onTap: pickShape,
    onFirstDraw,
  });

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
      <div className="paper-vignette" aria-hidden="true" />
      <div ref={tooltip} className="tooltip" data-visible={hovered !== null}>
        {hovered && <span className="tooltip-name">{getDisplayName(language, hovered.country)}</span>}
        {detail && <span className="tooltip-detail">{detail}</span>}
      </div>
      <ZoomControls ref={controls} {...zoomControls} />
    </div>
  );
});
