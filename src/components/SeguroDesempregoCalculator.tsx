import { copyText as writeClipboard } from '../utils/browser';
import { saveToHistory } from '../utils/history';
import { MINIMUM_WAGE_2026, calculateSeguroDesemprego } from '../utils/taxCalculations';
import { useState, useMemo } from 'react';
import { insuranceMonths } from '../lib/calculations/seguro';
import { 
  ShieldAlert, 
  DollarSign, 
  Calendar, 
  Info, 
  HelpCircle, 
  Sparkles, 
  Copy, 
  Check, 
  BookmarkPlus,
  CheckCircle2
} from 'lucide-react';
import InternalLinkCTA from './InternalLinkCTA';

interface SeguroDesempregoCalculatorProps {
  onSelectTab: (tab: string) => void;
}

export default function SeguroDesempregoCalculator({ onSelectTab }: SeguroDesempregoCalculatorProps) {
  const [solicitacao, setSolicitacao] = useState<'1' | '2' | '3'>('1');
  const [mesesTrabalhados, setMesesTrabalhados] = useState<number>(18);
  const [mesesRecentes, setMesesRecentes] = useState<number>(18);
  const [salario1, setSalario1] = useState<number>(2800);
  const [salario2, setSalario2] = useState<number>(2800);
  const [salario3, setSalario3] = useState<number>(2800);
  const [copied, setCopied] = useState<boolean>(false);
  const [saved, setSaved] = useState<boolean>(false);

  const applyScenario = (sol: '1' | '2' | '3', meses: number, salario: number) => {
    setSolicitacao(sol);
    setMesesTrabalhados(meses);
    setMesesRecentes(Math.min(meses, sol === '1' ? 18 : sol === '2' ? 12 : 6));
    setSalario1(salario);
    setSalario2(salario);
    setSalario3(salario);
  };

  const results = useMemo(() => {
    const mediaSalarial = (salario1 + salario2 + salario3) / 3;
    const valorParcela = calculateSeguroDesemprego(mediaSalarial);

    const window = solicitacao === '1' ? 18 : solicitacao === '2' ? 12 : 6;
    const assessment = insuranceMonths(solicitacao, Math.min(mesesRecentes, window), mesesTrabalhados);
    const validSalary = [salario1, salario2, salario3].every(value => Number.isFinite(value) && value > 0);
    const elegivel = assessment.eligible && validSalary;
    const numParcelas = elegivel ? assessment.installments : 0;
    const motivoInelegivel = !validSalary ? 'Informe três salários completos e positivos para esta simulação.' : assessment.reason;

    const totalBeneficio = elegivel ? valorParcela * numParcelas : 0;

    return {
      mediaSalarial,
      valorParcela,
      numParcelas,
      totalBeneficio,
      elegivel,
      motivoInelegivel
    };
  }, [solicitacao, mesesTrabalhados, mesesRecentes, salario1, salario2, salario3]);

  const handleSaveToHistory = () => {
    if (!results.elegivel) return;
    try {
      const historyItem = {
        id: `seguro-${Date.now()}`,
        tab: 'seguro',
        title: `Seguro-Desemprego (${results.numParcelas} parcelas)`,
        date: new Date().toLocaleDateString('pt-BR'),
        time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        summary: `Parcela: R$ ${results.valorParcela.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} x ${results.numParcelas} = Total: R$ ${results.totalBeneficio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        data: {
          solicitacao,
          mesesTrabalhados,
          mesesRecentes,
          mediaSalarial: results.mediaSalarial,
          valorParcela: results.valorParcela,
          numParcelas: results.numParcelas,
          totalBeneficio: results.totalBeneficio
        }
      };

      if (!saveToHistory({ toolTab: historyItem.tab, toolName: historyItem.title, summary: historyItem.summary, mainValue: `R$ ${results.totalBeneficio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` })) return;
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleCopySummary = async () => {
    if (!results.elegivel) return;
    const text = `📋 Resumo do Seguro-Desemprego 2026\n• Média dos 3 Últimos Salários: R$ ${results.mediaSalarial.toFixed(2)}\n• Solicitação: ${solicitacao}ª vez (${mesesTrabalhados} meses trabalhados)\n• Quantidade de Parcelas: ${results.numParcelas} parcelas\n• Valor de Cada Parcela: R$ ${results.valorParcela.toFixed(2)}\n• Total Previsto do Benefício: R$ ${results.totalBeneficio.toFixed(2)}\nCalculado em: calculadoradehorastrabalhadas.org/seguro-desemprego`;
    if (!await writeClipboard(text)) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <p className="text-xs text-neutral-600 dark:text-neutral-300">Estimativa para trabalhador formal dispensado sem justa causa, sem renda própria suficiente e sem benefício previdenciário incompatível. Confirme os vínculos nas janelas legais e a elegibilidade no MTE; a quantidade usa os meses computáveis nos últimos 36 meses.</p>
      {/* Quick Scenarios */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/40">
        <div className="flex items-center gap-2 mb-2 text-xs font-bold text-blue-900 dark:text-blue-300">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span>Cenários Comuns de Solicitação (Clique para aplicar):</span>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => applyScenario('1', 18, 2500)}
            className="px-3 py-1.5 bg-white dark:bg-neutral-800 rounded-lg border border-blue-200 dark:border-neutral-700 hover:border-blue-500 font-medium text-neutral-800 dark:text-neutral-200 transition-colors"
          >
            1ª Vez (18 Meses Trabalhados - R$ 2.500)
          </button>
          <button
            onClick={() => applyScenario('1', 24, 4000)}
            className="px-3 py-1.5 bg-white dark:bg-neutral-800 rounded-lg border border-blue-200 dark:border-neutral-700 hover:border-blue-500 font-medium text-neutral-800 dark:text-neutral-200 transition-colors"
          >
            Teto Máximo (24 Meses - R$ 4.000)
          </button>
          <button
            onClick={() => applyScenario('2', 10, 2000)}
            className="px-3 py-1.5 bg-white dark:bg-neutral-800 rounded-lg border border-blue-200 dark:border-neutral-700 hover:border-blue-500 font-medium text-neutral-800 dark:text-neutral-200 transition-colors"
          >
            2ª Vez (10 Meses Trabalhados - R$ 2.000)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form */}
        <div className="lg:col-span-6 bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-5">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800 pb-3">
            <ShieldAlert className="w-5 h-5 text-blue-600" />
            <span>Dados para o Cálculo do Seguro-Desemprego</span>
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1.5">
                Quantas vezes você já solicitou o seguro-desemprego?
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => { setSolicitacao('1'); setMesesRecentes(0); }}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                    solicitacao === '1'
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  1ª Solicitação
                </button>
                <button
                  type="button"
                  onClick={() => { setSolicitacao('2'); setMesesRecentes(0); }}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                    solicitacao === '2'
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  2ª Solicitação
                </button>
                <button
                  type="button"
                  onClick={() => { setSolicitacao('3'); setMesesRecentes(0); }}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                    solicitacao === '3'
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  3ª ou mais
                </button>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
                  Meses Trabalhados nos últimos 36 meses
                </label>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-md">
                  {mesesTrabalhados} meses
                </span>
              </div>
              <input aria-label="Meses Trabalhados nos últimos 36 meses"
                type="range"
                min="1"
                max="36"
                value={mesesTrabalhados}
                onChange={(e) => setMesesTrabalhados(parseInt(e.target.value) || 1)}
                className="w-full accent-blue-600 cursor-pointer h-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="seguro-recent-months" className="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
                {solicitacao === '1' ? 'Meses com salário nos últimos 18 meses' : solicitacao === '2' ? 'Meses com salário nos últimos 12 meses' : 'Meses consecutivos com salário imediatamente antes da dispensa (até 6)'}
              </label>
              <input id="seguro-recent-months" type="number" min="0" max={solicitacao === '1' ? 18 : solicitacao === '2' ? 12 : 6} step="1" value={mesesRecentes} onChange={e => setMesesRecentes(Math.max(0, Math.min(solicitacao === '1' ? 18 : solicitacao === '2' ? 12 : 6, Math.floor(Number(e.target.value) || 0))))} className="w-full border border-neutral-300 dark:border-neutral-700 rounded-xl p-2 bg-white dark:bg-neutral-900"/>
              <p className="text-xs text-neutral-500">Use a janela recente para os requisitos e os meses computáveis dos últimos 36 meses para as parcelas, sem reutilizar vínculos de períodos aquisitivos anteriores.</p>
            </div>
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 space-y-3">
              <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200 block">
                Últimos 3 Salários Brutos Recebidos (R$)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-neutral-500 mb-1">Último mês (Mês 1)</label>
                  <input aria-label="Último mês (Mês 1)"
                    type="number"
                    min="0"
                    step="50"
                    value={salario1 || ''}
                    onChange={(e) => setSalario1(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-medium text-neutral-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-500 mb-1">Penúltimo (Mês 2)</label>
                  <input aria-label="Penúltimo (Mês 2)"
                    type="number"
                    min="0"
                    step="50"
                    value={salario2 || ''}
                    onChange={(e) => setSalario2(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-medium text-neutral-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-500 mb-1">Antepenúltimo (Mês 3)</label>
                  <input aria-label="Antepenúltimo (Mês 3)"
                    type="number"
                    min="0"
                    step="50"
                    value={salario3 || ''}
                    onChange={(e) => setSalario3(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-medium text-neutral-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Output */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Resultado do Seguro-Desemprego
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveToHistory}
                  className="p-1.5 text-neutral-500 hover:text-blue-600 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-xs flex items-center gap-1"
                >
                  {saved ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                  <span>{saved ? 'Salvo!' : 'Salvar'}</span>
                </button>
                <button
                  onClick={handleCopySummary}
                  className="p-1.5 text-neutral-500 hover:text-blue-600 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-xs flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                </button>
              </div>
            </div>

            {results.elegivel ? (
              <div className="space-y-4">
                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl space-y-1">
                  <span className="text-xs font-bold text-blue-800 dark:text-blue-300">
                    Valor de Cada Parcela Mensal
                  </span>
                  <div className="text-3xl font-black text-blue-600 dark:text-blue-400">
                    R$ {results.valorParcela.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Estimativa de <strong>{results.numParcelas} parcelas</strong> consecutivas, sujeita à confirmação oficial.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 bg-neutral-50 dark:bg-neutral-800/60 rounded-xl border border-neutral-200 dark:border-neutral-700/60">
                    <span className="text-[11px] text-neutral-500 block">Total do Benefício</span>
                    <span className="text-lg font-bold text-neutral-900 dark:text-white">
                      R$ {results.totalBeneficio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="p-3.5 bg-neutral-50 dark:bg-neutral-800/60 rounded-xl border border-neutral-200 dark:border-neutral-700/60">
                    <span className="text-[11px] text-neutral-500 block">Média Salarial Apurada</span>
                    <span className="text-lg font-bold text-neutral-900 dark:text-white">
                      R$ {results.mediaSalarial.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl space-y-2">
                <span className="text-sm font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                  Requisito Mínimo Não Atingido
                </span>
                <p className="text-xs text-rose-600 dark:text-rose-400 leading-relaxed">
                  {results.motivoInelegivel}
                </p>
              </div>
            )}
          </div>

          <div className="bg-neutral-50 dark:bg-neutral-800/40 p-4 rounded-xl border border-neutral-200 dark:border-neutral-700/60 text-xs space-y-2">
            <h3 className="font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-600" />
              <span>Regras Oficiais do Seguro-Desemprego 2026:</span>
            </h3>
            <ul className="space-y-1 text-neutral-600 dark:text-neutral-400">
              <li>• <strong>Piso Nacional:</strong> Nenhuma parcela pode ser inferior a R$ 1.621,00 (Salário Mínimo).</li>
              <li>• <strong>Teto Máximo:</strong> O valor máximo por parcela é de R$ 2.518,65.</li>
              <li>• <strong>Prazo para requerer:</strong> De 7 a 120 dias corridos após a demissão sem justa causa.</li>
            </ul>
          </div>
        </div>
      </div>

      <InternalLinkCTA currentTab="seguro" onSelectTab={onSelectTab} />
    </div>
  );
}
