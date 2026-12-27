import { expect, it } from 'vitest';
import type { JudgedSpan, Verdict } from '../../indicators';
import type { ChartArea } from './chartScale';
import { listVerdicts, placeJudged } from './judgedLine';

const AREA: ChartArea = { left: 0, right: 40, top: 0, bottom: 100 };
const PERIODS = ['2000', '2001', '2002', '2003', '2004'];

function judge(verdict: Verdict | null, from = '2001'): JudgedSpan {
  return { span: { from, to: '2004' }, verdict };
}

it('gives a line the verdict of its own window', () => {
  expect(placeJudged(judge('slowing'), PERIODS, AREA)).toEqual({
    verdict: 'slowing',
    span: { from: 10, to: 40 },
  });
});

it('gives no colour without a verdict, a window or its years on the chart', () => {
  expect(placeJudged(judge(null), PERIODS, AREA)).toBeNull();
  expect(placeJudged(null, PERIODS, AREA)).toBeNull();
  expect(placeJudged(judge('improving', '1999'), PERIODS, AREA)).toBeNull();
});

it('lists each verdict on the chart once, in the order of the squares', () => {
  const plots = [judge('worsening'), judge('improving'), null, judge('worsening'), judge('slowing')].map(
    (judged) => placeJudged(judged, PERIODS, AREA),
  );
  expect(listVerdicts(plots)).toEqual(['improving', 'slowing', 'worsening']);
  expect(listVerdicts([null])).toEqual([]);
});
