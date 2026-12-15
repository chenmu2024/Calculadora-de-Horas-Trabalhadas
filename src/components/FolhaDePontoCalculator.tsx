import { useEffect, useState } from 'react';
import { monthRows, assessRow, assessMonth, workbookRows, isPontoDraft, pontoCSV, type PontoMonth, type PontoRow } from '../lib/calculations/folha';
import { minutesToTime } from '../utils/time';
import { storage, notify } from '../utils/browser';
import { downloadWorkbook } from '../utils/workbook';

const signed=(n:number)=>(n<0?'−':n>0?'+':'')+minutesToTime(Math.abs(n));
const field='min-w-0 w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-2 text-sm';
const create=(month:string):PontoMonth=>({version:1,month,employee:'',company:'',rows:monthRows(month)});
const key=(m:string)=>'folha-ponto-v1:'+m;
const draftKey=(m:string)=>'folha-ponto-draft-v1:'+m;
function loadMonth(m:string):PontoMonth {
 for(const k of [draftKey(m),key(m)]){try{const raw=storage.getItem(k);if(!raw)continue;const parsed:unknown=JSON.parse(raw);if(isPontoDraft(parsed)&&parsed.month===m)return parsed;}catch{/* try next record */}}
 return create(m);
}
const initialMonth=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');};
export default function FolhaDePontoCalculator(){
  const [data,setData]=useState(()=>create(initialMonth()));
  const [status,setStatus]=useState('');
  const totals=assessMonth(data.rows);
  const serialized=JSON.stringify(data);
  const dirty=serialized!==JSON.stringify(create(data.month))&&serialized!==storage.getItem(key(data.month))&&serialized!==storage.getItem(draftKey(data.month));
  useEffect(()=>{setData(loadMonth(initialMonth()));},[]);
  useEffect(()=>{if(!dirty)return;const handler=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',handler);return()=>window.removeEventListener('beforeunload',handler);},[dirty]);
  function edit(next:PontoMonth){if(isPontoDraft(next))storage.setItem(draftKey(next.month),JSON.stringify(next));setData(next);setStatus('');}
  function switchMonth(m:string){try{if(m===data.month)return;const next=loadMonth(m);if(dirty&&!window.confirm('O navegador não conseguiu guardar o rascunho. Trocar o mês e descartar as alterações?'))return;setData(next);setStatus('');}catch{notify('Escolha um mês válido.');}}
  function update(i:number,k:keyof Omit<PontoRow,'date'>,v:string){edit({...data,rows:data.rows.map((row,j)=>i===j?{...row,[k]:v}:row)});}
  function save(){if(!isPontoDraft(data)){notify('Confira a estrutura do rascunho antes de salvar.');return;}if(storage.setItem(key(data.month),JSON.stringify(data))){storage.removeItem(draftKey(data.month));setStatus('Salvo neste navegador.');}}
  function restore(){try{const raw=storage.getItem(key(data.month));if(!raw)throw Error();const next:unknown=JSON.parse(raw);if(!isPontoDraft(next)||next.month!==data.month)throw Error();if(!window.confirm('Substituir os dados atuais pelo registro salvo?'))return;storage.removeItem(draftKey(data.month));setData(next);setStatus('Registro restaurado.');}catch{notify('Não há rascunho salvo neste mês.');}}
  function clear(){if(!window.confirm('Limpar as marcações atuais? O registro salvo continua disponível em Restaurar salvo; o rascunho será limpo.'))return;edit(create(data.month));}
  function backup(){if(!isPontoDraft(data))return;const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='folha-'+data.month+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
  async function restoreFile(file:File|undefined){if(!file)return;try{if(file.size>1024*1024)throw Error();const next:unknown=JSON.parse(await file.text());if(!isPontoDraft(next))throw Error();if(!window.confirm('Substituir o formulário pelo arquivo importado?'))return;edit(next);setStatus('Arquivo importado.');}catch{notify('Arquivo de backup inválido.');}}
  function exportFile(excel:boolean){try{const rows=workbookRows(data.rows);if(excel)downloadWorkbook(rows,0,false,false,false,{employee:data.employee,company:data.company,month:data.month});else {const url=URL.createObjectURL(new Blob([pontoCSV(data)],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='folha-'+data.month+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}}catch{notify('Confira as marcações e metas antes de exportar.');}}
  return <section className="space-y-4 text-sm">
  <p>Registro pessoal e conferência de jornada, sem cadastro. Não substitui um sistema de ponto legalmente exigido. Ajuste cada meta ao contrato; o saldo não é pagamento automático de horas extras.</p>
  <div className="grid sm:grid-cols-3 gap-2"><label className="grid gap-1">Mês<input className={field} type="month" min="1900-01" max="2100-12" value={data.month} onChange={e=>switchMonth(e.target.value)}/></label><label className="grid gap-1">Funcionário (opcional)<input className={field} maxLength={120} value={data.employee} onChange={e=>{edit({...data,employee:e.target.value});}}/></label><label className="grid gap-1">Empresa (opcional)<input className={field} maxLength={120} value={data.company} onChange={e=>{edit({...data,company:e.target.value});}}/></label></div>
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{[['Trabalhadas',minutesToTime(totals.worked)],['Meta apurada',minutesToTime(totals.target)],['Saldo apurado',signed(totals.balance)],['Meta planejada',minutesToTime(totals.planned)]].map(([label,value])=><div key={label} className="rounded-xl border border-neutral-200 dark:border-neutral-700 p-3"><p className="text-xs">{label}</p><p className="font-black text-lg tabular-nums">{value}</p></div>)}</div>
  <p className="text-xs">{totals.complete} dias completos · {totals.invalid} linhas inválidas. Dias sem registros não contam no saldo apurado. Metas iniciais de 8h em dias úteis são apenas um exemplo editável.</p>
  <div className="flex flex-wrap gap-2 no-print"><button className="tool-button" onClick={save}>Salvar neste navegador</button><button className="tool-button" onClick={restore}>Restaurar salvo</button><button className="tool-button" onClick={()=>{if(window.confirm('Excluir permanentemente o registro e o rascunho deste mês?')){const saved=storage.removeItem(key(data.month));const draft=storage.removeItem(draftKey(data.month));if(saved&&draft){setData(create(data.month));setStatus('Registro salvo excluído.');}}}}>Excluir salvo</button><button className="tool-button" onClick={clear}>Limpar formulário</button></div>
  <p role="status" className="text-xs">{status}</p>
  <div className="overflow-x-auto"><table className="w-full text-xs min-w-[680px]"><thead><tr>{['Dia','Entrada','Saída intervalo','Retorno','Saída','Meta','Total','Saldo'].map(h=><th key={h} className="p-1 text-left">{h}</th>)}</tr></thead><tbody>{data.rows.map((row,i)=>{const r=assessRow(row);return <tr key={row.date} className="border-t border-neutral-200 dark:border-neutral-700"><th className="p-1 text-left">{row.date.slice(8)}/{row.date.slice(5,7)}</th>{(['start','lunchStart','lunchEnd','end','target'] as const).map((k,j)=><td key={k} className="p-1"><input aria-label={['Entrada','Saída intervalo','Retorno','Saída','Meta'][j]+' '+row.date} type="time" className={field} value={row[k]} onChange={e=>update(i,k,e.target.value)}/></td>)}<td className="p-1 tabular-nums">{r.status==='invalid'?'Inválido':r.status==='blank'?'—':minutesToTime(r.worked)}</td><td className="p-1 tabular-nums">{r.status==='complete'?signed(r.balance):'—'}</td></tr>;})}</tbody></table></div>
  {totals.invalid>0&&<p role="alert" className="text-red-700">Corrija as linhas incompletas ou inválidas antes de exportar.</p>}
  <div className="flex flex-wrap gap-2 no-print"><button disabled={totals.invalid>0} className="tool-button" onClick={()=>exportFile(true)}>Baixar Excel</button><button disabled={totals.invalid>0} className="tool-button" onClick={()=>exportFile(false)}>Baixar CSV</button><button disabled={totals.invalid>0} className="tool-button" onClick={()=>window.print()}>Imprimir / PDF</button><button className="tool-button" onClick={backup}>Backup JSON</button><label className="tool-button cursor-pointer">Importar backup<input type="file" accept=".json,application/json" className="block max-w-[180px] text-xs" onChange={e=>{void restoreFile(e.target.files?.[0]);e.target.value='';}}/></label></div>
  <p className="text-xs">O Excel contém metas individuais na coluna S e identificação nas colunas T–V. O CSV inclui identificação, meta, total e saldo. Rascunhos incompletos são guardados automaticamente neste navegador, quando o armazenamento está disponível. Salve uma versão ou faça backup JSON; somente cálculos válidos podem ser exportados. O navegador pode apagar dados locais; faça backup quando necessário.</p>
  </section>;
}
