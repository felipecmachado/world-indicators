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
    prescription: 'Legal com receita médica',
    products: 'Só produtos específicos',
    'no-programme': 'Nenhum programa encontrado',
  },
  status: 'Situação',
  sinceHead: 'Desde',
  since: (year) => `desde ${year}`,
  sinceOrEarlier: (year) => `desde ${year} ou antes`,
  orEarlier: (year) => `${year} ou antes`,
  startNotConfirmed: 'ano de início não confirmado',
  endNotConfirmed: 'ano de fim não confirmado',
  notConfirmed: 'Não confirmado',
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
    'medical-cannabis': (count) =>
      `${countPlaces(count)} onde a cannabis é legal com receita médica`,
  },
  shareTitles: {
    'same-sex-marriage':
      'Parcela das pessoas que vivem onde o casamento entre pessoas do mesmo sexo é legal',
    cannabis: 'Parcela das pessoas que vivem onde a cannabis para uso adulto é legal',
    'medical-cannabis': 'Parcela das pessoas que vivem onde a cannabis é legal com receita médica',
  },
  ofPeople: {
    'same-sex-marriage': 'das pessoas vivem onde é legal,',
    cannabis: 'das pessoas vivem onde é legal,',
    'medical-cannabis': 'das pessoas vivem onde é legal com receita médica,',
  },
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
    'medical-cannabis':
      '“Legal com receita médica”: o paciente consegue cannabis, ou preparações com THC, com receita ou autorização de um médico, por uma via regulada, e não só um ou dois medicamentos registrados. “Legal em partes”: programas de estados, não do país inteiro. “Só produtos específicos”: medicamentos registrados, como nabiximols ou dronabinol, ou produtos só com CBD. Essa situação só é registrada quando é a atual do país, então um período anterior desse tipo aparece como “nenhum programa encontrado”. CBD vendido sem receita, cânhamo, testes fechados e autorizações dadas caso a caso não contam.',
  },
  describeReading: (firstStatus) =>
    `Não há lado melhor aqui: uma cor mais escura só quer dizer uma lei mais permissiva. O número de um grupo é a parcela das suas pessoas que vivem onde a situação é “${firstStatus}”.`,
  describePace: (first, last, count) =>
    `Uma situação por ano, de ${first} a ${last}, como era em 31 de dezembro. O mapa mais recente tem a situação de ${count} países e territórios.`,
  updates: {
    'same-sex-marriage': (month) => `Esta versão da base de dados é de ${month}.`,
    cannabis: (month) => `A lista foi conferida pela última vez em ${month}.`,
    'medical-cannabis': (month) => `A lista foi conferida pela última vez em ${month}.`,
  },
};
