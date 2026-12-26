import type { PlaceId } from '../../indicators/places';
import type { JudgedVerdict, UnjudgedVerdict } from '../../indicators/verdict';
import type { EmphasisedText, ReportWords } from '../phrases';
import { countYearsEs } from '../places/es';
import { appendCounts, joinCounts } from './appendCounts';

const OF_PLACES: Record<PlaceId, string> = {
  world: 'del mundo',
  g7: 'del G7',
  g20: 'del G20',
  eu: 'de la UE',
  brics: 'de los BRICS',
  greatpowers: 'de las grandes potencias',
  middlepowers: 'de las potencias medias',
  emergingpowers: 'de las potencias emergentes',
  americas: 'de las Américas',
  africa: 'de África',
  asia: 'de Asia',
  europe: 'de Europa',
  oceania: 'de Oceanía',
};

const IN_PLACES: Record<PlaceId, string> = {
  world: 'en el mundo',
  g7: 'en el G7',
  g20: 'en el G20',
  eu: 'en la UE',
  brics: 'en los BRICS',
  greatpowers: 'en las grandes potencias',
  middlepowers: 'en las potencias medias',
  emergingpowers: 'en las potencias emergentes',
  americas: 'en las Américas',
  africa: 'en África',
  asia: 'en Asia',
  europe: 'en Europa',
  oceania: 'en Oceanía',
};

const VERDICTS: Record<JudgedVerdict | UnjudgedVerdict, string> = {
  improving: 'mejorando',
  slowing: 'desacelerando',
  steady: 'estable',
  worsening: 'empeorando',
  rising: 'subiendo',
  falling: 'bajando',
};

function nameVerdict(count: number, verdict: JudgedVerdict | UnjudgedVerdict): string {
  return verdict === 'steady' && count > 1 ? 'estables' : VERDICTS[verdict];
}

function countVerdict(count: number, verdict: JudgedVerdict | UnjudgedVerdict): string {
  return `${count} ${count === 1 ? 'está' : 'están'} ${nameVerdict(count, verdict)}`;
}

function countImproving(count: number, total: number): string {
  if (count === 0) return 'ninguno está mejorando';
  if (count < total) return countVerdict(count, 'improving');
  return total === 2 ? 'los dos están mejorando' : 'todos están mejorando';
}

export const REPORT_ES: ReportWords = {
  title: 'Informe mundial',
  menuHint: 'Todos los indicadores, de un lugar o de todos los grupos',
  views: { place: 'Un lugar', groups: 'Todos los grupos' },
  viewHints: {
    place: 'Todos los indicadores de un lugar',
    groups: 'Todos los indicadores, todos los grupos',
  },
  chooseView: 'Lo que compara el informe',
  show: 'Mostrar',
  theme: 'Tema',
  indicator: 'Indicador',
  map: 'Mapa',
  openPlace: (place) => `Todos los indicadores ${OF_PLACES[place]}`,
  openOnMap: (indicator) => `${indicator}: abrir en el mapa`,
  figureNow: (placeName) => `${placeName} hoy`,
  changeOver: (years) => `Variación en ${countYearsEs(years)}`,
  countries: 'Países mejorando · estables · empeorando, o subiendo · estables · bajando',
  loading: (ready, total) => `Cargando ${ready} de ${total} indicadores`,
  describeJudged: ({ place, years, tally }): EmphasisedText | null => {
    const { improving, slowing, worsening, steady } = tally;
    const total = improving + slowing + worsening + steady;
    const where = `${IN_PLACES[place]} en ${countYearsEs(years)}.`;
    if (total === 0) return null;
    if (total === 1) {
      const verdict = (['improving', 'slowing', 'worsening', 'steady'] as const).find(
        (name) => tally[name] === 1,
      );
      return {
        before: 'El único indicador con un lado mejor ',
        strong: `está ${VERDICTS[verdict ?? 'steady']}`,
        after: ` ${where}`,
      };
    }
    const rest = (['slowing', 'worsening', 'steady'] as const)
      .filter((verdict) => tally[verdict] > 0)
      .map((verdict) => countVerdict(tally[verdict], verdict));
    return {
      before: `De los ${total} indicadores con un lado mejor, `,
      strong: countImproving(improving, total),
      after: `${appendCounts(rest, 'y')} ${where}`,
    };
  },
  describeUnjudged: ({ tally, hasJudged }) => {
    const verdicts = (['rising', 'falling', 'steady'] as const).filter((name) => tally[name] > 0);
    const total = tally.rising + tally.falling + tally.steady;
    const [first, ...rest] = verdicts;
    if (first === undefined) return null;
    if (total === 1) {
      return hasJudged
        ? `El otro no tiene un lado mejor y no se cuenta: está ${VERDICTS[first]}.`
        : `El único indicador aquí no tiene un lado mejor, así que no se evalúa: está ${VERDICTS[first]}.`;
    }
    const counts = joinCounts(
      [
        countVerdict(tally[first], first),
        ...rest.map((verdict) => `${tally[verdict]} ${nameVerdict(tally[verdict], verdict)}`),
      ],
      'y',
    );
    return hasJudged
      ? `Los otros ${total} no tienen un lado mejor y no se cuentan: ${counts}.`
      : `Los ${total} indicadores aquí no tienen un lado mejor, así que no se evalúan: ${counts}.`;
  },
  describeGaps: ({ missing, atZero, belowFloor, notOffered, notAveraged, years }) => {
    const counts = [
      missing > 0 && `${missing} no ${missing === 1 ? 'tiene' : 'tienen'} datos suficientes`,
      atZero > 0 && `${atZero} ${atZero === 1 ? 'estuvo' : 'estuvieron'} en cero en los dos años`,
      belowFloor > 0 &&
        `${belowFloor} ${belowFloor === 1 ? 'estuvo' : 'estuvieron'} en los dos años por debajo del nivel más bajo que publica la fuente`,
      notOffered > 0 &&
        `${notOffered} no ${notOffered === 1 ? 'tiene' : 'tienen'} una variación que evaluar en ${countYearsEs(years)}`,
      notAveraged > 0 && `${notAveraged} no se ${notAveraged === 1 ? 'promedia' : 'promedian'}`,
    ].filter((count) => count !== false);
    return counts.length === 0 ? null : `${joinCounts(counts, 'y')}.`;
  },
  clickRow: 'Haz clic en una fila para abrir el mapa en ese indicador.',
  clickCell:
    'Haz clic en una celda para abrir el mapa en ese indicador y lugar, y en el nombre de un lugar para abrir su informe.',
  computedWorld:
    '† La fuente no publica un valor mundial. La app lo calcula con las cifras de los países.',
  computedGroups: 'La app calcula las cifras de los grupos con las de sus países.',
  quarterlyLeftOut:
    'El desempleo trimestral queda fuera: menos países lo publican y solo tiene variación de un año.',
  better: 'Mejor',
  worse: 'Peor',
  moved: 'Cambió, sin un lado mejor',
  notEnoughData: 'Datos insuficientes',
  noChange: 'Sin variación que evaluar',
  figuresNote: (years) => `Cifras: variación en ${countYearsEs(years)}, en la unidad junto al nombre`,
  underNames: 'Bajo cada nombre: indicadores que mejoran, aunque desaceleren, y que empeoran',
  notAveraged: 'sin promedio',
  windowNotOffered: (years) => `sin variación en ${countYearsEs(years)}`,
  describeCell: ({ indicator, place, figure, period, change, basePeriod, verdict }) =>
    `${indicator}, ${place}: ${figure} en ${period}, ${change} desde ${basePeriod}, ${verdict.toLowerCase()}`,
};
