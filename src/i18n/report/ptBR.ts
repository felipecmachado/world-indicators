import type { PlaceId } from '../../indicators/places';
import type { JudgedVerdict, UnjudgedVerdict } from '../../indicators/verdict';
import type { EmphasisedText, ReportWords } from '../phrases';
import { countYearsPtBR } from '../places/ptBR';
import { appendCounts, joinCounts } from './appendCounts';

const OF_PLACES: Record<PlaceId, string> = {
  world: 'do mundo',
  g7: 'do G7',
  g20: 'do G20',
  eu: 'da UE',
  brics: 'do BRICS',
  greatpowers: 'das grandes potências',
  middlepowers: 'das potências médias',
  emergingpowers: 'das potências emergentes',
  americas: 'das Américas',
  africa: 'da África',
  asia: 'da Ásia',
  europe: 'da Europa',
  oceania: 'da Oceania',
};

const IN_PLACES: Record<PlaceId, string> = {
  world: 'no mundo',
  g7: 'no G7',
  g20: 'no G20',
  eu: 'na UE',
  brics: 'no BRICS',
  greatpowers: 'nas grandes potências',
  middlepowers: 'nas potências médias',
  emergingpowers: 'nas potências emergentes',
  americas: 'nas Américas',
  africa: 'na África',
  asia: 'na Ásia',
  europe: 'na Europa',
  oceania: 'na Oceania',
};

const VERDICTS: Record<JudgedVerdict | UnjudgedVerdict, string> = {
  improving: 'melhorando',
  slowing: 'desacelerando',
  steady: 'estável',
  worsening: 'piorando',
  rising: 'subindo',
  falling: 'caindo',
};

function nameVerdict(count: number, verdict: JudgedVerdict | UnjudgedVerdict): string {
  return verdict === 'steady' && count > 1 ? 'estáveis' : VERDICTS[verdict];
}

function countVerdict(count: number, verdict: JudgedVerdict | UnjudgedVerdict): string {
  return `${count} ${count === 1 ? 'está' : 'estão'} ${nameVerdict(count, verdict)}`;
}

function countImproving(count: number, total: number): string {
  if (count === 0) return 'nenhum está melhorando';
  if (count < total) return countVerdict(count, 'improving');
  return total === 2 ? 'os dois estão melhorando' : 'todos estão melhorando';
}

export const REPORT_PT_BR: ReportWords = {
  title: 'Relatório mundial',
  menuHint: 'Todos os indicadores, de um lugar ou de todos os grupos',
  views: { place: 'Um lugar', groups: 'Todos os grupos' },
  viewHints: {
    place: 'Todos os indicadores de um lugar',
    groups: 'Todos os indicadores, todos os grupos',
  },
  chooseView: 'O que o relatório compara',
  show: 'Mostrar',
  theme: 'Tema',
  indicator: 'Indicador',
  map: 'Mapa',
  openPlace: (place) => `Todos os indicadores ${OF_PLACES[place]}`,
  openOnMap: (indicator) => `${indicator}: abrir no mapa`,
  figureNow: (placeName) => `${placeName} hoje`,
  changeOver: (years) => `Variação em ${countYearsPtBR(years)}`,
  countries: 'Países melhorando · estáveis · piorando, ou subindo · estáveis · caindo',
  loading: (ready, total) => `Carregando ${ready} de ${total} indicadores`,
  describeJudged: ({ place, years, tally }): EmphasisedText | null => {
    const { improving, slowing, worsening, steady } = tally;
    const total = improving + slowing + worsening + steady;
    const where = `${IN_PLACES[place]} em ${countYearsPtBR(years)}.`;
    if (total === 0) return null;
    if (total === 1) {
      const verdict = (['improving', 'slowing', 'worsening', 'steady'] as const).find(
        (name) => tally[name] === 1,
      );
      return {
        before: 'O único indicador com um lado melhor ',
        strong: `está ${VERDICTS[verdict ?? 'steady']}`,
        after: ` ${where}`,
      };
    }
    const rest = (['slowing', 'worsening', 'steady'] as const)
      .filter((verdict) => tally[verdict] > 0)
      .map((verdict) => countVerdict(tally[verdict], verdict));
    return {
      before: `Dos ${total} indicadores com um lado melhor, `,
      strong: countImproving(improving, total),
      after: `${appendCounts(rest, 'e')} ${where}`,
    };
  },
  describeUnjudged: ({ tally, hasJudged }) => {
    const verdicts = (['rising', 'falling', 'steady'] as const).filter((name) => tally[name] > 0);
    const total = tally.rising + tally.falling + tally.steady;
    const [first, ...rest] = verdicts;
    if (first === undefined) return null;
    if (total === 1) {
      return hasJudged
        ? `O outro não tem um lado melhor e não entra na conta: está ${VERDICTS[first]}.`
        : `O único indicador aqui não tem um lado melhor, por isso não é avaliado: está ${VERDICTS[first]}.`;
    }
    const counts = joinCounts(
      [
        countVerdict(tally[first], first),
        ...rest.map((verdict) => `${tally[verdict]} ${nameVerdict(tally[verdict], verdict)}`),
      ],
      'e',
    );
    return hasJudged
      ? `Os outros ${total} não têm um lado melhor e não entram na conta: ${counts}.`
      : `Os ${total} indicadores aqui não têm um lado melhor, por isso não são avaliados: ${counts}.`;
  },
  describeGaps: ({ missing, atZero, belowFloor, notOffered, notAveraged, years }) => {
    const counts = [
      missing > 0 && `${missing} não ${missing === 1 ? 'tem' : 'têm'} dados suficientes`,
      atZero > 0 && `${atZero} ${atZero === 1 ? 'ficou' : 'ficaram'} em zero nos dois anos`,
      belowFloor > 0 &&
        `${belowFloor} ${belowFloor === 1 ? 'ficou' : 'ficaram'} nos dois anos abaixo do menor nível que a fonte publica`,
      notOffered > 0 &&
        `${notOffered} não ${notOffered === 1 ? 'tem' : 'têm'} variação a avaliar em ${countYearsPtBR(years)}`,
      notAveraged > 0 && `${notAveraged} não ${notAveraged === 1 ? 'tem' : 'têm'} média`,
    ].filter((count) => count !== false);
    return counts.length === 0 ? null : `${joinCounts(counts, 'e')}.`;
  },
  clickRow: 'Clique em uma linha para abrir o mapa nesse indicador.',
  clickCell:
    'Clique em uma célula para abrir o mapa nesse indicador e lugar, e no nome de um lugar para abrir o relatório dele.',
  computedWorld:
    '† A fonte não publica um valor mundial. O app o calcula com os números dos países.',
  computedGroups: 'O app calcula os números dos grupos com os números dos seus países.',
  quarterlyLeftOut:
    'O desemprego trimestral fica de fora: menos países o publicam, e ele só tem variação de um ano.',
  better: 'Melhor',
  worse: 'Pior',
  moved: 'Mudou, sem um lado melhor',
  notEnoughData: 'Dados insuficientes',
  noChange: 'Sem variação a avaliar',
  figuresNote: (years) => `Números: variação em ${countYearsPtBR(years)}, na unidade ao lado do nome`,
  underNames: 'Abaixo de cada nome: indicadores que melhoram, mesmo desacelerando, e que pioram',
  notAveraged: 'sem média',
  windowNotOffered: (years) => `sem variação em ${countYearsPtBR(years)}`,
  describeCell: ({ indicator, place, figure, period, change, basePeriod, verdict }) =>
    `${indicator}, ${place}: ${figure} em ${period}, ${change} desde ${basePeriod}, ${verdict.toLowerCase()}`,
};
