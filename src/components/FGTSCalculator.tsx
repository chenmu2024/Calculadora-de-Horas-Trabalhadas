import { useState } from 'react';
import { calculateFGTS, fgtsTerminationFine, type FGTSContract } from '../lib/calculations/fgts';

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const field = 'w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-2.5';
type Mode = 'sem_justa_causa' | 'acordo_mutuo' | 'pedido_demissao';
type Row = { salary: string; months: string };

export default function FGTSCalculator() {
  const [contract, setContract] = useState<FGTSContract>('clt');
  const [rows, setRows] = useState<Row[]>([{salary:'3000', months:'12'}]);
  const [extra, setExtra] = useState('0');
  const [official, setOfficial] = useState('');
  const [mode, setMode] = useState<Mode>('sem_justa_causa');
  let result: ReturnType<typeof calculateFGTS> | null = null;
  let fine: number | null = null;
  let error = '';
  try {
    if (rows.some(row => row.salary.trim() === '' || row.months.trim() === '' || !Number.isInteger(Number(row.months)) || Number(row.months) < 1 || Number(row.months) > 600)) throw new Error('Informe o salário e de 1 a 600 meses em cada período.');
    result = calculateFGTS(contract, rows.flatMap(row => Array(Number(row.months)).fill(Number(row.salary))), [Number(extra)]);
    if (contract !== 'domestico') fine = fgtsTerminationFine(official.trim() === '' ? null : Number(official), mode);
  } catch (e) { error = e instanceof Error ? e.message : 'Confira os dados.'; result = null; }
  const update = (i: number, key: keyof Row, value: string) => setRows(old => old.map((row,j) => i === j ? {...row,[key]:value}:row));
  function exportCSV() {
    if (!result) return;
    const data = ['Item;Valor (R$)',...rows.map((row,i) => 'Periodo '+(i+1)+' - meses '+row.months+';'+(Number(row.months)*Math.round(Number(row.salary)*result!.rate*100)/100).toFixed(2).replace('.',',')), 'Depositos estimados;'+result.totalDeposits.toFixed(2).replace('.',','), 'Reserva domestica separada;'+result.domesticReserve.toFixed(2).replace('.',','), 'Multa estimada;'+(fine === null ? 'Nao calculada' : fine.toFixed(2).replace('.',','))].join('\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a'); a.href=url; a.download='estimativa-fgts.csv'; a.click(); URL.revokeObjectURL(url);
  }
  return <section className="space-y-5 text-sm">
    <p className="text-neutral-600 dark:text-neutral-300">Estime os depósitos devidos, não o saldo da conta. Os dados ficam nesta página e não são enviados ao servidor.</p>
    <label className="grid gap-1 font-semibold">Tipo de contrato<select className={field} value={contract} onChange={e=>setContract(e.target.value as FGTSContract)}><option value="clt">CLT — 8%</option><option value="aprendiz">Jovem aprendiz — 2%</option><option value="domestico">Empregado doméstico — 8% + reserva separada de 3,2%</option></select></label>
    <div className="space-y-3"><h2 className="font-bold">Períodos de contribuição</h2>
    {rows.map((row,i)=><div key={i} className="grid grid-cols-2 gap-2 border border-neutral-200 dark:border-neutral-700 rounded-xl p-3">
      <label className="grid gap-1">Base mensal (R$)<input className={field} type="number" min="0" step=".01" value={row.salary} onChange={e=>update(i,'salary',e.target.value)}/></label>
      <label className="grid gap-1">Meses<input className={field} type="number" min="1" max="600" step="1" value={row.months} onChange={e=>update(i,'months',e.target.value)}/></label>
      {rows.length>1 && <button className="text-red-700 dark:text-red-300 text-left col-span-2 underline" onClick={()=>setRows(old=>old.filter((_,j)=>j!==i))}>Remover período {i+1}</button>}
    </div>)}
    <button disabled={rows.length>=24} className="tool-button" onClick={()=>setRows(old=>[...old,{salary:'3000',months:'1'}])}>+ Adicionar período</button></div>
    <label className="grid gap-1 font-semibold">Outras bases de FGTS, incluindo 13º (R$)<input type="number" min="0" step=".01" className={field} value={extra} onChange={e=>setExtra(e.target.value)}/></label>
    {contract !== 'domestico' && <div className="space-y-2 border rounded-xl border-neutral-200 dark:border-neutral-700 p-3"><h2 className="font-bold">Multa rescisória (opcional)</h2><label className="grid gap-1">Base rescisória oficial atualizada (R$)<input type="number" min="0" step=".01" className={field} value={official} onChange={e=>setOfficial(e.target.value)} placeholder="Não informada"/></label><p className="text-xs">Não use automaticamente o saldo atual ou os depósitos estimados como base da multa.</p><label className="grid gap-1">Motivo do desligamento<select className={field} value={mode} onChange={e=>setMode(e.target.value as Mode)}><option value="sem_justa_causa">Sem justa causa — 40%</option><option value="acordo_mutuo">Acordo mútuo — 20%</option><option value="pedido_demissao">Pedido de demissão — sem multa</option></select></label></div>}
    {error && <p role="alert" className="text-red-700 dark:text-red-300">{error}</p>}
    {result && <div aria-live="polite" className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-4 space-y-3"><p className="font-semibold">Total estimado de depósitos</p><p className="text-3xl font-black text-blue-700 dark:text-blue-300">{money(result.totalDeposits)}</p><p>Alíquota: {result.rate*100}% · Não descontado do salário.</p>{contract==='domestico'?<p>Reserva indenizatória de 3,2% (separada): <strong>{money(result.domesticReserve)}</strong></p>:<p>Multa rescisória estimada (separada): <strong>{fine===null?'Base oficial não informada':money(fine)}</strong></p>}<p className="text-xs">Sem juros, atualização, saques, bloqueios ou concessão de direito ao saque. Consulte o extrato oficial do FGTS.</p><div className="flex gap-3 flex-wrap no-print"><button className="tool-button" onClick={exportCSV}>Exportar CSV</button><button className="tool-button" onClick={()=>window.print()}>Imprimir</button></div></div>}
  </section>;
}
