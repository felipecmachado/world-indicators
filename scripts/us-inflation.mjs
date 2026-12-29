import { requireShape } from './downloads.mjs';

const UNITED_STATES = 'USA';
const YEAR_WITHOUT_OCTOBER = '2025';
const BLS_AVERAGE_2024 = 313.689;
const BLS_AVERAGE_2025 = 321.943;
const BLS_INFLATION_2025 = (BLS_AVERAGE_2025 / BLS_AVERAGE_2024 - 1) * 100;

export function fillUsInflation(series) {
  const { code, periods, values } = series;
  const figures = values[UNITED_STATES];
  requireShape(figures !== undefined, code, 'no United States');
  const filled = figures.map((figure, index) =>
    periods[index] === YEAR_WITHOUT_OCTOBER ? (figure ?? BLS_INFLATION_2025) : figure,
  );
  return { ...series, values: { ...values, [UNITED_STATES]: filled } };
}
