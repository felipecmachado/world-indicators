import { useEffect, useState } from 'react';

export type MeasureText = (text: string, size: number, weight?: number) => number;

const FONT_FAMILY = "'EB Garamond', Georgia, serif";
const REGULAR = 400;

const context = document.createElement('canvas').getContext('2d');

function measure(text: string, size: number, weight = REGULAR): number {
  if (!context) return 0;
  context.font = `${weight} ${size}px ${FONT_FAMILY}`;
  return context.measureText(text).width;
}

export function useTextWidth(): MeasureText {
  const [, setAreFontsReady] = useState(false);
  useEffect(() => {
    void document.fonts.ready.then(() => setAreFontsReady(true));
  }, []);
  return measure;
}
