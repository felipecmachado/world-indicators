import type {
  ChangeWindow,
  Indicator,
  IndicatorId,
  PlaceId,
  PlaceReport,
  PlaceReports,
} from '../../indicators';

export type PlaceReportRow = readonly PlaceReport[];

export type ReportRows = ReadonlyMap<IndicatorId, PlaceReportRow>;

export interface RowsRequest {
  reports: PlaceReports | null;
  indicators: readonly Indicator[];
  placeIds: readonly PlaceId[];
  windowYears: ChangeWindow;
}

export interface RowsStep {
  rows: ReportRows;
  isDone: boolean;
}

export type BuildStep = (hasTime: () => boolean) => RowsStep;

export function isSameRow(
  a: PlaceReportRow | undefined,
  b: PlaceReportRow,
): a is PlaceReportRow {
  return a !== undefined && a.length === b.length && a.every((report, index) => report === b[index]);
}

export function createRowBuilder(request: RowsRequest, known: ReportRows): BuildStep {
  const { reports, indicators, placeIds, windowYears } = request;
  const rows = new Map(known);
  const waiting = reports ? [...indicators] : [];

  const buildRow = (indicator: Indicator): PlaceReportRow | null => {
    const row = placeIds.flatMap(
      (placeId) =>
        reports?.getReport({ indicator, placeId, windowYears, chosenYear: null }) ?? [],
    );
    return row.length === placeIds.length ? row : null;
  };

  return (hasTime) => {
    do {
      const indicator = waiting.shift();
      if (!indicator) break;
      const row = buildRow(indicator);
      if (row && !isSameRow(rows.get(indicator.id), row)) rows.set(indicator.id, row);
    } while (hasTime());
    return { rows: new Map(rows), isDone: waiting.length === 0 };
  };
}
