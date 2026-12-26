import { useEffect, useRef } from 'react';
import type { ReportView } from '../../app/reportChoice';
import type { ChangeReport } from '../../app/useReport';
import type { ReportChoice } from '../../app/reportChoice';
import { useMessages } from '../../i18n';
import {
  CHANGE_WINDOWS,
  getPlaceName,
  isReportFilter,
  PLACE_IDS,
  REPORT_GROUPS,
  type FinderGroup,
} from '../../indicators';
import { ChevronIcon } from '../icons';
import { WindowPicker } from '../legend/WindowPicker';
import { getGroupName } from '../search/groupWords';

export interface ReportControlsProps {
  report: ReportChoice;
  onChange: ChangeReport;
}

interface GroupOptionsProps {
  groups: readonly FinderGroup[];
}

const VIEWS: readonly ReportView[] = ['place', 'groups'];

function listGroupsOf(type: FinderGroup['type']): FinderGroup[] {
  return REPORT_GROUPS.filter((group) => group.type === type);
}

function GroupOptions({ groups }: GroupOptionsProps) {
  const messages = useMessages();
  return groups.map((group) => (
    <option key={group.id} value={group.id}>
      {getGroupName(messages, group)} ({group.indicators.length})
    </option>
  ));
}

function FilterSelect({ report, onChange }: ReportControlsProps) {
  const messages = useMessages();
  return (
    <label className="report-show">
      <span className="small-caps">{messages.report.show}</span>
      <span className="report-select">
        <select
          value={report.filter}
          onChange={({ target }) =>
            isReportFilter(target.value) && onChange({ filter: target.value })
          }
        >
          <GroupOptions groups={listGroupsOf('all')} />
          <optgroup label={messages.collectionsTitle}>
            <GroupOptions groups={listGroupsOf('collection')} />
          </optgroup>
          <optgroup label={messages.themesTitle}>
            <GroupOptions groups={listGroupsOf('theme')} />
          </optgroup>
        </select>
        <ChevronIcon />
      </span>
    </label>
  );
}

function PlaceTabs({ report, onChange }: ReportControlsProps) {
  const messages = useMessages();
  const pressed = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (document.activeElement === document.body) pressed.current?.focus();
  }, []);

  return (
    <div
      className="report-tabs report-places"
      role="group"
      aria-label={messages.places.choosePlace}
    >
      {PLACE_IDS.map((place) => (
        <button
          key={place}
          ref={place === report.place ? pressed : undefined}
          type="button"
          aria-pressed={place === report.place}
          onClick={() => onChange({ place })}
        >
          {getPlaceName(messages, place)}
        </button>
      ))}
    </div>
  );
}

export function ReportControls({ report, onChange }: ReportControlsProps) {
  const messages = useMessages();
  const words = messages.report;
  return (
    <>
      <h2 className="bottom-panel-title">{words.title}</h2>
      <div className="report-tabs" role="group" aria-label={words.chooseView}>
        {VIEWS.map((view) => (
          <button
            key={view}
            type="button"
            aria-pressed={view === report.view}
            onClick={() => onChange({ view })}
          >
            {words.views[view]}
          </button>
        ))}
      </div>
      <FilterSelect report={report} onChange={onChange} />
      <div className="report-window">
        <span className="small-caps">{messages.modes.change}</span>
        <WindowPicker
          current={report.windowYears}
          supported={CHANGE_WINDOWS}
          onChange={(windowYears) => onChange({ windowYears })}
        />
      </div>
      {report.view === 'place' && <PlaceTabs report={report} onChange={onChange} />}
    </>
  );
}
