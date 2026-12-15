/** Estimates deposits only, not the official account balance.
 * https://www.fgts.gov.br/Paginas/Trabalhador/saque.aspx
 * https://www.caixa.gov.br/beneficios-trabalhador/fgts/perguntas-frequentes/paginas/default.aspx
 */
export type FGTSContract = 'clt' | 'aprendiz' | 'domestico';
const cents = (value: number) => Math.round((value + Number.EPSILON * Math.max(1, Math.abs(value))) * 100) / 100;
export function calculateFGTS(contract: FGTSContract, monthlyBases: readonly number[], extraBases: readonly number[] = []) {
  if (!['clt', 'aprendiz', 'domestico'].includes(contract)) throw new Error('Tipo de contrato inválido.');
  const bases = [...monthlyBases, ...extraBases];
  if (!bases.length || bases.some(value => !Number.isFinite(value) || value < 0 || value > 1e9)) throw new Error('Informe bases de FGTS válidas.');
  const rate = contract === 'aprendiz' ? 0.02 : 0.08;
  const deposits = bases.map(base => cents(base * rate));
  const domesticReserve = contract === 'domestico' ? cents(bases.reduce((sum, base) => sum + cents(base * 0.032), 0)) : 0;
  return { rate, deposits, totalDeposits: cents(deposits.reduce((sum, amount) => sum + amount, 0)), domesticReserve };
}
/** Use only the updated official termination base, not the balance or projected deposits. */
export function fgtsTerminationFine(base: number | null, type: 'sem_justa_causa' | 'acordo_mutuo' | 'pedido_demissao') {
  if (!['sem_justa_causa', 'acordo_mutuo', 'pedido_demissao'].includes(type)) throw new Error('Motivo inválido.');
  if (base !== null && (!Number.isFinite(base) || base < 0)) throw new Error('Base rescisória inválida.');
  if (type === 'pedido_demissao') return 0;
  if (base === null) return null;
  return cents(base * (type === 'sem_justa_causa' ? 0.4 : 0.2));
}
