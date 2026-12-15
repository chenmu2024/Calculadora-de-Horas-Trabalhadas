export const WORKWEEK_SOURCES={constitution:'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc141.htm',mte:'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/escala-5x2/escala-5x2',stf:'https://noticias.stf.jus.br/postsnoticias/entenda-stf-vai-decidir-regras-de-transicao-para-implementacao-da-jornada-5x2/'} as const;
export const WORKWEEK_REVIEWED='2026-12-15';
export function brazilDate(now=new Date()):string {const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);const get=(k:string)=>parts.find(p=>p.type===k)?.value??'';return get('year')+'-'+get('month')+'-'+get('day');}
export function workweekForDate(date=brazilDate()) {if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Data inválida.');const hours=date>='2027-12-16'?40:date>='2026-12-16'?42:44;return {hours,divisor:hours*5,weekdayMinutes:hours*12};}
export const suggestedHours=()=>String(workweekForDate().hours);
export const suggestedDivisor=()=>String(workweekForDate().divisor);
export const suggestedWeekdayMinutes=()=>String(workweekForDate().weekdayMinutes%60);
