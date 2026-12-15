import {calculateDuration,isValidTime,timeToMinutes} from '../../utils/time';
import {monthRows} from './folha';
import {validDate} from './projects';
export type ShiftInput={month:string;anchor:string;work:number;off:number;start:string;end:string;pause:string};
const DAY=86400000;
const epoch=(s:string)=>Date.parse(s+'T00:00:00Z');
export function buildShiftCalendar(x:ShiftInput){
 if(!validDate(x.anchor)||!Number.isInteger(x.work)||!Number.isInteger(x.off)||x.work<1||x.off<1||x.work>31||x.off>31)throw Error('Confira a data de referência e o ciclo.');
 if(!isValidTime(x.start)||!isValidTime(x.end)||x.start===x.end||!isValidTime(x.pause,true))throw Error('Confira os horários.');
 const gross=calculateDuration(x.start,x.end),pause=timeToMinutes(x.pause);
 if(pause>=gross)throw Error('A pausa deve ser menor que o plantão.');
 const days=monthRows(x.month).map(r=>{const delta=(epoch(r.date)-epoch(x.anchor))/DAY;const n=x.work+x.off;const work=((delta%n)+n)%n<x.work;return {date:r.date,work,minutes:work?gross-pause:0};});
 const shifts=days.filter(d=>d.work).length;
 return {days,shifts,restDays:days.length-shifts,minutes:shifts*(gross-pause),overnight:timeToMinutes(x.end)<timeToMinutes(x.start)};
}
export function shiftCSV(x:ShiftInput){const r=buildShiftCalendar(x);return '\uFEFFData;Situação;Entrada;Saída;Pausa;Minutos líquidos\r\n'+r.days.map(d=>[d.date,d.work?'Trabalho':'Folga',d.work?x.start:'',d.work?x.end:'',d.work?x.pause:'',d.minutes].join(';')).join('\r\n');}
export function shiftICS(x:ShiftInput){const r=buildShiftCalendar(x);const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');const compact=(s:string)=>s.replace(/-/g,'');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Calculadora de Horas//Escala//PT-BR','CALSCALE:GREGORIAN'];
 for(const d of r.days.filter(d=>d.work)){const next=new Date(epoch(d.date)+DAY).toISOString().slice(0,10);lines.push('BEGIN:VEVENT','UID:'+compact(d.date)+'-'+x.anchor+'-'+x.work+'-'+x.off+'-'+x.start.replace(':','')+'-'+x.end.replace(':','')+'@calculadoradehorastrabalhadas.org','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+compact(d.date),'DTEND;VALUE=DATE:'+compact(next),'SUMMARY:Plantão '+x.start+'–'+x.end,'DESCRIPTION:Início '+x.start+' / fim '+x.end+(r.overnight?' (dia seguinte)':'')+' / pausa '+x.pause,'END:VEVENT');}
 return lines.concat('END:VCALENDAR','').join('\r\n');
}
