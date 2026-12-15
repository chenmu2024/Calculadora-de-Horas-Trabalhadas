export const TOOL_GROUPS: ReadonlyArray<{name:string;items:ReadonlyArray<readonly [string,string]>}> = [
 {name:'Horas e tempo',items:[['daily','Horas trabalhadas'],['counter','Contador de horas'],['minutes','Horas e minutos'],['sum','Somador de horas'],['decimal','Horas decimais'],['business','Dias úteis'],['service','Tempo de serviço']]},
 {name:'Jornada e ponto',items:[['timesheet','Horas semanais'],['monthly','Horas mensais'],['folha','Folha de ponto'],['excel','Planilhas Excel'],['banco','Banco de horas'],['projetos','Timesheet de projetos'],['escalas','Calendário de escalas'],['escala12x36','Escala 12x36']]},
 {name:'Salário e adicionais',items:[['rate','Valor da hora'],['overtime','Horas extras'],['night','Adicional noturno'],['liquido','Salário líquido'],['holerite','Holerite completo'],['inss','INSS'],['irrf','IRRF'],['vale','Vale-transporte'],['faltas','Faltas e DSR'],['insalubridade','Insalubridade e periculosidade'],['cltpj','CLT x PJ']]},
 {name:'Direitos trabalhistas',items:[['rescisao','Rescisão CLT'],['ferias','Férias'],['decimo','13º salário'],['seguro','Seguro-desemprego'],['fgts','FGTS']]}
] as const;
