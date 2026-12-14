/** Lei 7.998/1990 arts. 3 and 4: separate recent salary window from computable service.
 * https://www.planalto.gov.br/ccivil_03/leis/l7998compilado.htm
 * https://www.gov.br/trabalho-e-emprego/pt-br/servicos/trabalhador/seguro-desemprego/seguro-desemprego-formal/
 * Only the duration requirements are evaluated; other eligibility conditions remain external.
 */
export function insuranceMonths(request: '1' | '2' | '3', recent: number, computable36: number) {
  const window = request === '1' ? 18 : request === '2' ? 12 : 6;
  const minimum = request === '1' ? 12 : request === '2' ? 9 : 6;
  const fail = (reason: string) => ({ eligible: false, installments: 0, reason });
  if (!Number.isInteger(recent) || recent < 0 || recent > window || !Number.isInteger(computable36) || computable36 < 0 || computable36 > 36) return fail('Confira os meses informados.');
  if (recent < minimum) return fail(request === '3' ? 'São necessários seis meses consecutivos de salários imediatamente anteriores à dispensa.' : `São necessários pelo menos ${minimum} meses com salário nos últimos ${window} meses.`);
  if (computable36 < minimum) return fail('Confira os meses computáveis nos últimos 36 meses, excluindo vínculos já utilizados.');
  return { eligible: true, installments: computable36 >= 24 ? 5 : computable36 >= 12 ? 4 : 3, reason: '' };
}
