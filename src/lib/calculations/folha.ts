import { calculateDuration, calculateFourPunches, isValidTime, timeToMinutes, minutesToTime } from '../../utils/time';

export type PontoRow = { date: string; start: string; lunchStart: string; lunchEnd: string; end: string; target: string };
export type PontoMonth = { version: 1; month: string; employee: string; company: string; rows: PontoRow[] };
export function monthRows(month: string): PontoRow[] {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Mês inválido.');
  const [year, m] = month.split('-').map(Number);
  if (year < 1900 || year > 2100) throw new Error('Ano fora do intervalo 1900–2100.');
  return Array.from({length:new Date(Date.UTC(year,m,0)).getUTCDate()},(_,i)=>{
    const day=new Date(Date.UTC(year,m-1,i+1)).getUTCDay();
    return {date:month+'-'+String(i+1).padStart(2,'0'),start:'',lunchStart:'',lunchEnd:'',end:'',target:day===0||day===6?'00:00':'08:00'};
  });
}
export function assessRow(row:PontoRow) {
  const invalid = {status:'invalid' as const, worked:0, rest:0, target:0, balance:0};
  if (!isValidTime(row.target,true) || timeToMinutes(row.target)>=1440) return invalid;
  const target=timeToMinutes(row.target);
  const punches=[row.start,row.lunchStart,row.lunchEnd,row.end];
  if(punches.every(x=>x==='')) return {status:'blank' as const,worked:0,rest:0,target,balance:0};
  if(!isValidTime(row.start)||!isValidTime(row.end))return invalid;
  let worked=0,rest=0;
  if(row.lunchStart||row.lunchEnd){
    const result=calculateFourPunches(punches);
    if(!result)return invalid;
    worked=result.worked;rest=result.rest;
  }else worked=calculateDuration(row.start,row.end);
  return {status:'complete' as const,worked,rest,target,balance:worked-target};
}
export function assessMonth(rows:readonly PontoRow[]) {
  return rows.reduce((a,row)=>{const x=assessRow(row);a.planned+=x.target;if(x.status==='invalid')a.invalid++;if(x.status==='complete'){a.worked+=x.worked;a.target+=x.target;a.balance+=x.balance;a.complete++;}return a;},{planned:0,worked:0,target:0,balance:0,complete:0,invalid:0});
}
export function isPontoDraft(value:unknown):value is PontoMonth {
  if(!value||typeof value!=='object')return false;
  const v=value as PontoMonth;
  if(v.version!==1||typeof v.month!=='string'||typeof v.employee!=='string'||typeof v.company!=='string'||v.employee.length>120||v.company.length>120||!Array.isArray(v.rows))return false;
  try{const expected=monthRows(v.month);return v.rows.length===expected.length&&v.rows.every((r,i)=>r&&r.date===expected[i].date&&(['start','lunchStart','lunchEnd','end','target'] as const).every(k=>typeof r[k]==='string'&&(r[k]===''||isValidTime(r[k]))));}catch{return false;}
}
export function isPontoMonth(value:unknown):value is PontoMonth { return isPontoDraft(value)&&value.rows.every(r=>assessRow(r).status!=='invalid'); }
export function pontoCSV(data:PontoMonth):string {
 if(!isPontoMonth(data))throw Error('Confira as marcações e metas.');
 const quote=(v:string)=>'"'+v.replace(/"/g,'""')+'"';
 const safe=(v:string)=>/^[\s\uFEFF]*[=+@-]/.test(v)||/^[\t\r\n]/.test(v)?"'"+v:v;
 const decimal=(n:number)=>(n/60).toFixed(4).replace('.',',');
 const headers=['Data','Funcionário','Empresa','Entrada','Saída intervalo','Retorno','Saída','Intervalo','Meta','Total','Saldo (horas decimais)','Situação'];
 return '\uFEFF'+[headers.map(quote).join(';'),...data.rows.map(row=>{const r=assessRow(row);return [row.date,safe(data.employee),safe(data.company),row.start,row.lunchStart,row.lunchEnd,row.end,minutesToTime(r.rest),row.target,r.status==='complete'?minutesToTime(r.worked):'',r.status==='complete'?decimal(r.balance):'',r.status==='complete'?'Completo':'Sem registro'].map(quote).join(';');})].join('\r\n')+'\r\n';
}
export function workbookRows(rows:readonly PontoRow[]) {
  return rows.map(row=>{const r=assessRow(row);if(r.status==='invalid')throw new Error('Confira as marcações e metas.');return {...row,breakTime:minutesToTime(r.rest),totalHours:minutesToTime(r.worked),targetMinutes:r.target};});
}
