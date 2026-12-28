const WITHOUT_ARTICLE = new Set([
  'Andorra', 'Angola', 'Anguila', 'Antígua e Barbuda', 'Aruba', 'Bangladesh', 'Barbados', 'Belize',
  'Botsuana', 'Burquina Faso', 'Cabo Verde', 'Camarões', 'Chipre', 'Cuba', 'Curaçao', 'Djibuti',
  'Dominica', 'El Salvador', 'Fiji', 'Gana', 'Granada', 'Guam', 'Guernsey', 'Honduras', 'Hong Kong',
  'Israel', 'Jersey', 'Liechtenstein', 'Luxemburgo', 'Macau', 'Madagascar', 'Malta', 'Marrocos',
  'Maurício', 'Mianmar', 'Moçambique', 'Mônaco', 'Montenegro', 'Montserrat', 'Nauru', 'Niue', 'Omã',
  'Palau', 'Porto Rico', 'Portugal', 'Quiribati', 'Ruanda', 'Samoa', 'Samoa Americana', 'San Marino',
  'Santa Helena', 'Santa Lúcia', 'Singapura', 'Sint Maarten', 'Taiwan', 'Timor-Leste', 'Tonga',
  'Trinidad e Tobago', 'Tuvalu', 'Uganda', 'Vanuatu', 'Wallis e Futuna',
]);
const MASCULINE_IN_A = new Set(['Camboja', 'Quênia', 'Sri Lanka']);
const FEMININE = /^(República|Ilha|Coreia|África|Macedônia|Guiné|Papua|Costa) ?|a$/;
const FEMININE_PLURAL = /^(Ilhas |Bahamas$|Bermudas$|Comores$|Filipinas$|Maldivas$|Seicheles$)/;
const MASCULINE_PLURAL = /^(Estados|Emirados|Países|Territórios) /;

export function getPreposition(country: string): string {
  if (WITHOUT_ARTICLE.has(country) || country.startsWith('São ')) return 'em';
  if (FEMININE_PLURAL.test(country)) return 'nas';
  if (MASCULINE_PLURAL.test(country)) return 'nos';
  return FEMININE.test(country) && !MASCULINE_IN_A.has(country) ? 'na' : 'no';
}
