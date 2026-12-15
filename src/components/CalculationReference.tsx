import LaborGuide from './LaborGuide';
import { CONTENT_UPDATED, CONTENT_UPDATED_LABEL, SOURCES, TOOL_ANSWERS } from '../utils/editorial';
import { ARTICLE_META } from '../utils/articles';
import { getHrefForTab } from '../utils/routes';

export default function CalculationReference({ activeTab }: { activeTab: string }) {
  if (activeTab === 'ferias' || activeTab === 'rescisao') return <LaborGuide activeTab={activeTab} />;
  if (activeTab === 'fgts') return <section className="tool-card space-y-3 text-sm"><h2 className="text-lg font-bold">Como calcular o FGTS?</h2><p>Some as bases de remuneração sujeitas ao FGTS. Aplique 8% para contratos CLT comuns ou 2% para aprendizagem. Para o empregado doméstico, a antecipação de 3,2% para indenização é separada do depósito de 8%.</p><p>Exemplo: salário de R$ 3.000 por 12 meses e 13º integral de R$ 3.000: 13 × R$ 240 = R$ 3.120 em depósitos estimados, sem atualização ou saques.</p><h3 className="font-bold">Perguntas frequentes sobre FGTS</h3><p><strong>O FGTS é descontado do salário?</strong> Não. O depósito é obrigação do empregador.</p><p><strong>O saldo é igual à soma dos depósitos?</strong> Não. Consulte o extrato oficial para conhecer atualizações, saques e bloqueios.</p><p><strong>Como calcular a multa de 40%?</strong> Use a base rescisória oficial atualizada, que pode ser diferente do saldo disponível. A multa de 20% é aplicável na rescisão por acordo prevista na CLT. Para domésticos, use a reserva de 3,2% e as regras próprias.</p><p><a href="https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm" className="underline text-blue-600">Lei 8.036/1990</a> · <a href="https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp150.htm" className="underline text-blue-600">LC 150/2015</a> · <a href="https://www.fgts.gov.br/" className="underline text-blue-600">Portal FGTS</a></p><nav className="flex flex-wrap gap-3"><a className="underline text-blue-600" href="/calculadora-de-rescisao">Calculadora de rescisão</a><a className="underline text-blue-600" href="/simulador-de-holerite">Salário líquido</a></nav></section>;
  if (activeTab === 'folha') return <section className="tool-card space-y-3 text-sm"><h2 className="font-bold text-lg">Como fazer uma folha de ponto mensal?</h2><p>Escolha o mês, informe as entradas, saídas e intervalos reais e ajuste a meta de cada dia conforme seu contrato. Dias sem registros não entram no saldo apurado; a meta planejada é exibida separadamente.</p><h3 className="font-bold">Perguntas frequentes sobre a folha de ponto</h3><p><strong>Posso baixar uma folha em branco?</strong> Sim. Exporte o mês sem marcações em Excel, CSV ou use a impressão.</p><p><strong>Como funciona o saldo?</strong> Horas líquidas menos a meta informada nos dias completos. Saldo não equivale automaticamente a horas extras remuneradas.</p><p><strong>Substitui o registro eletrônico oficial?</strong> Não. É uma ferramenta auxiliar de registro pessoal e conferência, não um REP ou sistema homologado.</p><nav className="flex flex-wrap gap-3"><a href="/planilha-excel-ponto" className="underline text-blue-600">Modelos de planilha Excel</a><a href="/calculadora-semanal" className="underline text-blue-600">Calculadora semanal</a><a href="/banco-de-horas" className="underline text-blue-600">Banco de horas</a></nav></section>;
  if (['inss','irrf','vale','liquido'].includes(activeTab)) {
    const entry = TOOL_ANSWERS[activeTab];
    const source = activeTab === 'vale' ? {name:'Decreto 10.854/2021',url:'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/decreto/d10854.htm'} : SOURCES[activeTab === 'inss' ? 'inss' : 'irrf'];
    return <section className="tool-card space-y-3 text-sm"><h2 className="font-bold text-lg">Como é feito o cálculo?</h2><p>{entry.answer}</p><h3 className="font-bold">Exemplo de cálculo</h3><p>{entry.example}</p><p>Simulação informativa de um único vínculo mensal. Não inclui ajuste anual, regimes especiais ou outras rendas. {activeTab !== 'vale' && 'Tabelas oficiais de 2026.'}</p><p><a className="underline text-blue-600" href={source.url}>{source.name}</a>{activeTab==='liquido' && <> · <a className="underline text-blue-600" href={SOURCES.inss.url}>{SOURCES.inss.name}</a></>}</p><nav className="flex flex-wrap gap-3">{entry.related.map(tab=><a key={tab} className="underline text-blue-600" href={getHrefForTab(tab)}>{getHrefForTab(tab).slice(1).replace(/-/g,' ')}</a>)}<a className="underline text-blue-600" href="/calculadoras-trabalhistas">Todas as calculadoras trabalhistas</a></nav></section>;
  }
  const entry = TOOL_ANSWERS[activeTab];
  if (!entry) return null;
  const sources = [SOURCES.clt, ...(entry.fiscal ? [SOURCES.irrf, SOURCES.inss] : []), ...(activeTab === 'seguro' ? [SOURCES.seguro] : [])];
  const articleIds = activeTab === 'rate' || activeTab === 'cltpj' ? ['3'] : activeTab === 'night' || activeTab === 'overtime' || activeTab === 'escala12x36' ? ['4'] : activeTab === 'timesheet' || activeTab === 'banco' || activeTab === 'monthly' ? ['2', '1'] : ['1'];
  return (
    <section className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-700 space-y-4 text-sm" aria-label="Método, exemplo e referências">
      <h2 className="font-bold text-lg">Resposta rápida e método de cálculo</h2>
      <p>{entry.answer}</p>
      <h3 className="font-semibold">Exemplo com as premissas informadas</h3>
      <p>{entry.example}</p>
      <p className="text-xs">Simulação informativa. Confira contrato, categoria e convenção coletiva. Revisão do conteúdo: <time dateTime={CONTENT_UPDATED}>{CONTENT_UPDATED_LABEL}</time>. Tabelas fiscais: ano de 2026.</p>
      <h3 className="font-semibold">Fontes oficiais e limites</h3>
      <ul className="list-disc pl-5">{sources.map(source => <li key={source.url}><a className="text-blue-600 underline" href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a></li>)}</ul>
      <p><a className="text-blue-600 underline" href="/sobre#metodologia-editorial">Método editorial e correção de divergências</a></p>
      <nav aria-label="Leituras e calculadoras relacionadas" className="flex flex-wrap gap-3">
        {ARTICLE_META.filter(article => articleIds.includes(article.id)).map(article => <a className="text-blue-600 underline" key={article.id} href={`/guia-clt/${article.slug}`}>{article.title}</a>)}
        {entry.related.map(tab => <a className="text-blue-600 underline" key={tab} href={getHrefForTab(tab)}>{TOOL_ANSWERS[tab]?.example ? getHrefForTab(tab).slice(1).replace(/-/g, ' ') : tab}</a>)}
      </nav>
    </section>
  );
}
