import { useCallback, useState } from 'react';
import { readSavedSwitch, saveSwitch, TIMELINE_SWITCH } from './savedSwitch';
import { keepsTimelineOn } from './timelineChoice';
import type { ViewChoice } from './viewChoice';

export interface TimelineSwitch {
  isOn: boolean;
  turn: (isOn: boolean) => void;
  followView: (opened: ViewChoice) => void;
}

export function useTimelineSwitch(current: ViewChoice): TimelineSwitch {
  const [isOn, setIsOn] = useState(() => keepsTimelineOn(readSavedSwitch(TIMELINE_SWITCH), current));

  const turn = (next: boolean) => {
    saveSwitch(TIMELINE_SWITCH, next);
    setIsOn(next);
  };

  const followView = useCallback(
    (opened: ViewChoice) => setIsOn((shown) => keepsTimelineOn(shown, opened)),
    [],
  );

  return { isOn, turn, followView };
}
