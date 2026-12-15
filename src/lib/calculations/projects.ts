import {calculateDuration,isValidTime,timeToMinutes} from '../../utils/time';
export type ProjectEntry={id:string;date:string;client:string;project:string;task:string;start:string;end:string;pause:string;billable:boolean;rate:string};
export function validDate(date:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;const d=new Date(date+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===date;}
export function projectResult(e:ProjectEntry){
 if(!validDate(e.date)||!e.project.trim()||!isValidTime(e.start)||!isValidTime(e.end)||!isValidTime(e.pause,true)||e.start===e.end)throw Error('Confira data, projeto, horários e pausa.');
 if(timeToMinutes(e.pause)>calculateDuration(e.start,e.end))throw Error('A pausa não pode superar a jornada.');
 const rate=Number(e.rate);if(e.rate.trim()===''||!Number.isFinite(rate)||rate<0||rate>1e7)throw Error('Informe uma tarifa válida.');
 const minutes=calculateDuration(e.start,e.end,undefined,undefined,timeToMinutes(e.pause));
 return {minutes,billableMinutes:e.billable?minutes:0,cents:e.billable?Math.round(minutes*rate*100/60):0};
}
export function isProjectEntries(x:unknown):x is ProjectEntry[]{
 if(!Array.isArray(x)||x.length>5000)return false;const ids=new Set<string>();
 return x.every(e=>{if(!e||typeof e!=='object'||!['id','date','client','project','task','start','end','pause','rate'].every(k=>typeof e[k]==='string'&&e[k].length<=200)||typeof e.billable!=='boolean'||!e.id||ids.has(e.id))return false;try{projectResult(e);ids.add(e.id);return true;}catch{return false;}});
}
export function summarizeProjects(rows:readonly ProjectEntry[]){
 const grouped=new Map<string,{client:string;project:string;minutes:number;billableMinutes:number;cents:number}>();
 let minutes=0,billableMinutes=0,cents=0;
 for(const row of rows){const r=projectResult(row),key=JSON.stringify([row.client.trim(),row.project.trim()]);let g=grouped.get(key);if(!g){g={client:row.client.trim(),project:row.project.trim(),minutes:0,billableMinutes:0,cents:0};grouped.set(key,g);}g.minutes+=r.minutes;g.billableMinutes+=r.billableMinutes;g.cents+=r.cents;minutes+=r.minutes;billableMinutes+=r.billableMinutes;cents+=r.cents;}
 return {minutes,billableMinutes,cents,groups:[...grouped.values()]};
}
export function projectsCSV(rows:readonly ProjectEntry[]){
 const cell=(v:string)=>'"'+(/^[\s\u0000-\u001f]*[=+@-]/.test(v)||/^[\t\r\n]/.test(v)?"'"+v:v).replace(/"/g,'""')+'"';
 return '\uFEFF'+[['Data','Cliente','Projeto','Tarefa','Entrada','Saída','Pausa','Minutos','Minutos faturáveis','Tarifa R$/h','Valor estimado R$'],...rows.map(e=>{const r=projectResult(e);return [e.date,e.client,e.project,e.task,e.start,e.end,e.pause,String(r.minutes),String(r.billableMinutes),Number(e.rate).toFixed(2).replace('.',','),(r.cents/100).toFixed(2).replace('.',',')];})].map(row=>row.map(cell).join(';')).join('\r\n');
}
