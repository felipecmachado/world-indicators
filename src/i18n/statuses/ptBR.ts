import type { StatusWords } from '../phrases';

function countPlaces(count: number): string {
  return count === 1 ? 'país ou território' : 'países e territórios';
}

export const STATUSES_PT_BR: StatusWords = {
  names: {
    legal: 'Legal',
    'court-ruling': 'Permitida por decisão judicial',
    parts: 'Legal em partes do país',
    unions: 'Só união civil',
    tolerated: 'Tolerada ou em testes',
    'not-legal': 'Não é legal',
  },
  status: 'Situação',
  sinceHead: 'Desde',
  since: (year) => `desde ${year}`,
  sinceOrEarlier: (year) => `desde ${year} ou antes`,
  orEarlier: (year) => `${year} ou antes`,
  onLastDay: (year) => `Em 31 de dezembro de ${year}`,
  showSource: 'Mostrar a fonte',
  statusByYear: 'Situação ano a ano',
  countriesByStatus: 'Países por situação',
  describeCountry: (count, year) =>
    count === 1
      ? `O único país ou território nessa situação em ${year}.`
      : `Um dos ${count} países e territórios nessa situação em ${year}.`,
  describeRun: (status, from, to) => (from === to ? `${status}, ${from}` : `${status}, de ${from} a ${to}`),
  countLegal: {
    'same-sex-marriage': (count) =>
      `${countPlaces(count)} onde o casamento entre pessoas do mesmo sexo é legal`,
    cannabis: (count) => `${countPlaces(count)} onde a cannabis para uso adulto é legal`,
  },
  shareTitles: {
    'same-sex-marriage':
      'Parcela das pessoas que vivem onde o casamento entre pessoas do mesmo sexo é legal',
    cannabis: 'Parcela das pessoas que vivem onde a cannabis para uso adulto é legal',
  },
  ofPeople: 'das pessoas vivem onde é legal,',
  ofWorldPeople: 'das pessoas do mundo vivem neles',
  recentChanges: 'Mudanças de situação mais recentes',
  year: 'Ano',
  describeChange: (from, to) => `${from} → ${to}`,
  noChanges: 'Nenhum país mudou de situação desde 2000.',
  rules: {
    'same-sex-marriage':
      '“Legal em partes” quer dizer que alguns estados ou regiões o permitem. “Só união civil” quer dizer que o casal pode registrar uma união no país inteiro, mas não casar. Uniões só em algumas regiões, e casais reconhecidos sem registro, contam como “não é legal”.',
    cannabis:
      '“Legal” exige uma lei em vigor pela qual um adulto não paga multa nenhuma por ter uma quantidade definida e tem um meio lícito de consegui-la: cultivar em casa ou comprar. “Permitida por decisão judicial”: a mais alta corte derrubou a proibição e ainda não há uma lei assim. “Legal em partes”: lei de um estado ou território. “Tolerada ou em testes”: é contra a lei, mas por política oficial ninguém é processado, ou é vendida em testes oficiais. Só uso medicinal, multas, advertências e polícia que apenas faz vista grossa contam como “não é legal”.',
  },
  reading:
    'Não há lado melhor aqui: uma cor mais escura só quer dizer uma lei mais permissiva. O número de um grupo é a parcela das suas pessoas que vivem onde a situação é “Legal”.',
  describePace: (first, last, count) =>
    `Uma situação por ano, de ${first} a ${last}, como era em 31 de dezembro. O mapa mais recente tem a situação de ${count} países e territórios.`,
  updates: {
    'same-sex-marriage': (month) => `Esta versão da base de dados é de ${month}.`,
    cannabis: (month) => `A lista foi conferida pela última vez em ${month}.`,
  },
};
