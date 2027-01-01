import {minimum2027, decree} from '../lib/legal-rules/minimum-wage';
import {TAX_RULES_2026} from '../lib/legal-rules/tax-2026';
export const FISCAL_TABS=['inss','irrf','liquido','holerite','decimo','seguro','insalubridade','cltpj','ferias','rescisao','rate','night','overtime','monthly'];
export default function FiscalYearNotice({tab}: {tab?: string}) {
  return <aside className="rounded-xl border border-neutral-200 dark:border-neutral-700 p-3 text-sm space-y-1">
    <p><strong>Salário mínimo nacional em 2027: R$ {minimum2027.toLocaleString('pt-BR',{minimumFractionDigits:2})} por mês.</strong>{' '}
      Desde 1º de janeiro, conforme o <a className="underline" href={decree}>Decreto nº 13.219/2026</a>.</p>
    {tab === 'insalubridade' ? <p>Escolha o ano do salário mínimo e confirme a base aplicável à categoria.</p> :
      <p><strong>Tabelas de referência: {TAX_RULES_2026.year}.</strong> Os cálculos de INSS, IRRF e seguro-desemprego usam valores de 2026; não são uma tabela de 2027. Não use esses resultados para a folha de 2027. Consulte as fontes oficiais:{' '}
        <a className="underline" href={TAX_RULES_2026.sources.inss}>INSS</a> · <a className="underline" href="https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas">IRRF</a> · <a className="underline" href="https://www.gov.br/trabalho-e-emprego/pt-br">MTE</a>.</p>}
  </aside>;
}
