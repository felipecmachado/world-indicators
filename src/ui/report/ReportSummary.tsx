import { useMemo } from 'react';
import { useMessages } from '../../i18n';
import {
  tallyVerdicts,
  type ChangeWindow,
  type PlaceReport,
  type PlaceReports,
} from '../../indicators';
import { ShareChart } from './ShareChart';
import { useYearTallies } from './useYearTallies';
import { listVerdictClusters } from './verdictClusters';
import { VerdictSquares, type SquareCluster } from './VerdictSquares';

export interface ReportSummaryProps {
  reports: PlaceReports;
  shown: readonly PlaceReport[];
  windowYears: ChangeWindow;
}

export function ReportSummary({ reports, shown, windowYears }: ReportSummaryProps) {
  const messages = useMessages();
  const words = messages.report;
  const clusters = useMemo(
    () =>
      listVerdictClusters(shown).map(({ verdict, isJudged, reports: judgedReports }): SquareCluster => ({
        verdict,
        isJudged,
        squares: judgedReports.map(({ indicator: { id } }) => ({
          id,
          text: words.describeSquare(
            messages.indicators[id].name,
            messages.places.verdicts[verdict],
          ),
        })),
      })),
    [messages, words, shown],
  );
  const years = useYearTallies(reports, shown);
  const { judged, gaps } = tallyVerdicts(shown);
  const total = judged.improving + judged.slowing + judged.steady + judged.worsening;
  const hasDirection = shown.some(({ indicator }) => indicator.change.goodDirection !== null);
  const missing = words.describeGaps({
    missing: gaps['not-enough-data'] + gaps['no-recent-figure'],
    atZero: gaps['no-output'],
    belowFloor: gaps['below-floor'],
    notOffered: gaps['window-not-offered'],
    notAveraged: gaps['not-averaged'],
    years: windowYears,
  });
  return (
    <div className="report-summary">
      <div className="report-verdicts">
        <VerdictSquares clusters={clusters} />
        {missing !== '' && <p className="report-gaps">{missing}</p>}
      </div>
      <div className="report-shares">
        {total > 0 ? (
          <ShareChart title={words.shareByYear(total)} years={years} />
        ) : (
          <p className="report-no-line">
            {hasDirection ? words.noneJudged(shown.length) : words.noGoodDirection(shown.length)}
          </p>
        )}
      </div>
    </div>
  );
}
