import { useEffect, useState } from 'react';
import { readHash } from './address';
import { isFirstVisit, readSavedSwitch, saveSwitch, VISITED_SWITCH } from './savedSwitch';

export function useFirstVisit(): boolean {
  const [isFirst, setIsFirst] = useState(() =>
    isFirstVisit(readHash(), readSavedSwitch(VISITED_SWITCH)),
  );

  useEffect(() => {
    if (!isFirst) return;
    const finish = () => {
      saveSwitch(VISITED_SWITCH, true);
      setIsFirst(false);
    };
    const finishOnKey = ({ key }: KeyboardEvent) => {
      if (key !== 'Tab') finish();
    };
    window.addEventListener('click', finish, true);
    window.addEventListener('keydown', finishOnKey, true);
    return () => {
      window.removeEventListener('click', finish, true);
      window.removeEventListener('keydown', finishOnKey, true);
    };
  }, [isFirst]);

  return isFirst;
}
