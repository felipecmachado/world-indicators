import { useEffect, useRef } from 'react';
import type { ChangeReport } from '../../app/useReport';
import { clearReportPlace, type ReportChoice } from '../../app/reportChoice';
import { useMessages } from '../../i18n';
import {
  CHANGE_WINDOWS,
  isReportFilter,
  REPORT_GROUPS,
  type ReportGroup,
} from '../../indicators';
import { ChevronIcon } from '../icons';
import { WindowPicker } from '../legend/WindowPicker';
import { PlaceMenu } from '../place/PlaceMenu';
import { getGroupName } from '../search/groupWords';

export interface ReportControlsProps {
  report: ReportChoice;
  onChange: ChangeReport;
}

interface GroupOptionsProps {
  groups: readonly ReportGroup[];
}

function listGroupsOf(type: ReportGroup['type']): ReportGroup[] {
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

function PlaceFilter({ report, onChange }: ReportControlsProps) {
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (document.activeElement === document.body) button.current?.focus();
  }, [report.view]);

  return (
    <PlaceMenu
      buttonRef={button}
      place={report.place}
      allGroups={{
        isChosen: report.view === 'groups',
        onChoose: () => onChange({ view: 'groups' }),
      }}
      onChoose={(place) => onChange({ view: 'place', place })}
      onClear={() => onChange(clearReportPlace(report))}
    />
  );
}

export function ReportControls({ report, onChange }: ReportControlsProps) {
  const messages = useMessages();
  return (
    <>
      <h2 className="bottom-panel-title">{messages.report.title}</h2>
      <PlaceFilter report={report} onChange={onChange} />
      <div className="report-options">
        <FilterSelect report={report} onChange={onChange} />
        <div className="report-window">
          <span className="small-caps">{messages.modes.change}</span>
          <WindowPicker
            current={report.windowYears}
            supported={CHANGE_WINDOWS}
            onChange={(windowYears) => onChange({ windowYears })}
          />
        </div>
      </div>
    </>
  );
}
