import { brazilDate } from './workweek';

export const decree = 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13219.htm';
export const minimum2027 = 1743;
export function initialWageYear(date = brazilDate()) {
  return date.startsWith('2027-') ? '2027' : date.startsWith('2026-') ? '2026' : '';
}
