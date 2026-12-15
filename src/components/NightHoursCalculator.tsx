import {suggestedHours} from '../lib/legal-rules/workweek';
import { storage, copyText as writeClipboard, nonNegative, notify } from '../utils/browser';
import { calculateNightShift, isValidTime } from '../utils/time';
import { MINIMUM_WAGE_2026 } from '../utils/taxCalculations';
import React, { useState, useEffect } from 'react';
import { Moon, Clock, Copy, Check, Download, Printer, HelpCircle, ShieldAlert, Sparkles, Calculator, AlertCircle } from 'lucide-react';
import { generateTimesheetCSV } from '../utils/excelGenerator';
import InternalLinkCTA from './InternalLinkCTA';

type WorkerSector = 'urban' | 'rural_agriculture' | 'rural_livestock' | 'custom';

interface NightHoursCalculatorProps {
  onSelectTab?: (tab: string) => void;
}

export default function NightHoursCalculator({ onSelectTab }: NightHoursCalculatorProps) {
  const [salary, setSalary] = useState(() => storage.getItem('calc_night_salary') || '3000');
  const [weeklyHours, setWeeklyHours] = useState(() => storage.getItem('calc_night_hours') || suggestedHours());
  const [sector, setSector] = useState<WorkerSector>(() => (storage.getItem('calc_night_sector') as WorkerSector) || 'urban');
  const [customRate, setCustomRate] = useState(() => storage.getItem('calc_night_custom') || '20');
  const [nightClockHours, setNightClockHours] = useState(() => storage.getItem('calc_night_clock') || '40');

  // Additional Hazard Allowances in Base Rate (OJ 259 SDI-1 TST)
  const [hasPericulosidade, setHasPericulosidade] = useState(false);
  const [insalubridadeGrade, setInsalubridadeGrade] = useState<'0' | '10' | '20' | '40'>('0');

  // Overtime Night Shift Combination
  const [nightOvertimeHours, setNightOvertimeHours] = useState('0');
  const [overtimePct, setOvertimePct] = useState('50');
  
  // Prorrogação Súmula 60 TST
  const [includeExtension, setIncludeExtension] = useState(() => storage.getItem('calc_night_ext') === 'true');
  const [extensionHours, setExtensionHours] = useState(() => storage.getItem('calc_night_ext_h') || '10');

  // DSR (Descanso Semanal Remunerado)
  const [includeDSR, setIncludeDSR] = useState(() => storage.getItem('calc_night_dsr') !== 'false');
  const [workingDaysMonth, setWorkingDaysMonth] = useState(() => storage.getItem('calc_night_wdays') || '25');
  const [sundaysHolidaysMonth, setSundaysHolidaysMonth] = useState(() => storage.getItem('calc_night_sdays') || '5');

  // Shift Helper Input
  const [startTime, setStartTime] = useState('22:00');
  const [endTime, setEndTime] = useState('06:00');
  const [shiftDays, setShiftDays] = useState('5');
  const [showShiftHelper, setShowShiftHelper] = useState(false);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    storage.setItem('calc_night_salary', salary);
    storage.setItem('calc_night_hours', weeklyHours);
    storage.setItem('calc_night_sector', sector);
    storage.setItem('calc_night_custom', customRate);
    storage.setItem('calc_night_clock', nightClockHours);
    storage.setItem('calc_night_ext', String(includeExtension));
    storage.setItem('calc_night_ext_h', extensionHours);
    storage.setItem('calc_night_dsr', String(includeDSR));
    storage.setItem('calc_night_wdays', workingDaysMonth);
    storage.setItem('calc_night_sdays', sundaysHolidaysMonth);
  }, [salary, weeklyHours, sector, customRate, nightClockHours, includeExtension, extensionHours, includeDSR, workingDaysMonth, sundaysHolidaysMonth]);

  // Auto-calculate night hours from Shift Assistant
  const applyShiftAssistant = () => {
    if (!isValidTime(startTime) || !isValidTime(endTime) || sector === 'custom') {
      notify('Informe horários válidos. Para convenção personalizada, informe as horas noturnas conforme o acordo.');
      return;
    }
    const days = nonNegative(shiftDays);
    const result = calculateNightShift(startTime, endTime, sector);
    setNightClockHours(String(Number((result.night * days).toFixed(4))));
    setExtensionHours(String(Number((result.extension * days).toFixed(4))));
    setIncludeExtension(result.extension > 0);

  };

  // Sector Rules Setup
  const getSectorRules = () => {
    switch (sector) {
      default:
      case 'urban':
        return {
          name: 'Trabalhador Urbano (CLT Art. 73)',
          rate: 0.20,
          period: '22:00 às 05:00',
          fictaFactor: 60 / 52.5, // 1.142857 (52m30s)
          hasFicta: true,
        };
      case 'rural_agriculture':
        return {
          name: 'Trabalhador Rural (Lavoura - Lei 5.889/73)',
          rate: 0.25,
          period: '21:00 às 05:00',
          fictaFactor: 1.0, // 60m
          hasFicta: false,
        };
      case 'rural_livestock':
        return {
          name: 'Trabalhador Rural (Pecuária - Lei 5.889/73)',
          rate: 0.25,
          period: '20:00 às 04:00',
          fictaFactor: 1.0, // 60m
          hasFicta: false,
        };
      case 'custom':
        return {
          name: 'Convenção Coletiva / Acordo Específico',
          rate: (nonNegative(customRate, 20)) / 100,
          period: 'Personalizado',
          fictaFactor: 60 / 52.5,
          hasFicta: true,
        };
    }
  };

  const rules = getSectorRules();

  // Base Hourly Rate (including Insalubridade & Periculosidade per OJ 259 SDI-1 TST)
  const s = nonNegative(salary, 0);
  const minimumWage = MINIMUM_WAGE_2026;
  const insalubridadeAddition = minimumWage * ((nonNegative(insalubridadeGrade, 0)) / 100);
  const periculosidadeAddition = hasPericulosidade ? s * 0.30 : 0;
  const totalRemunerationBase = s + insalubridadeAddition + periculosidadeAddition;

  const w = nonNegative(weeklyHours, 44);
  const divisor = w * 5; // CLT standard divisor
  const baseHourlyRate = divisor > 0 ? totalRemunerationBase / divisor : 0;

  const clockHoursVal = nonNegative(nightClockHours, 0);
  const extHoursVal = includeExtension ? (nonNegative(extensionHours, 0)) : 0;
  const totalClockHours = clockHoursVal + extHoursVal;

  // Fictional hours conversion
  const fictaHours = totalClockHours * rules.fictaFactor;

  // Standard Night Bonus value
  const nightBonusRate = baseHourlyRate * rules.rate;
  const nightBonusTotal = nightBonusRate * fictaHours;

  // Overtime Night Shift Combination: (Base Rate + Night Bonus) * Overtime Multiplier
  const nightOtHoursVal = nonNegative(nightOvertimeHours, 0);
  const otMult = (nonNegative(overtimePct, 50)) / 100;
  const nightOtFictaHours = nightOtHoursVal * rules.fictaFactor;
  // HE Noturna Rate = BaseRate * (1 + rules.rate) * (1 + otMult) or BaseRate * (1 + rules.rate + otMult)
  // Legal standard (Súmula 264 TST): Hora Extra Noturna = (Hora Normal + Adicional Noturno) * Adicional de Hora Extra
  const nightOtHourlyRate = (baseHourlyRate * (1 + rules.rate)) * (1 + otMult);
  const nightOtTotal = nightOtHourlyRate * nightOtFictaHours;

  const totalNightIncomeWithoutDSR = nightBonusTotal + nightOtTotal;

  // DSR calculation: (Total Night Income / Working Days) * Sundays & Holidays
  const workDays = nonNegative(workingDaysMonth, 25);
  const restDays = nonNegative(sundaysHolidaysMonth, 5);
  const dsrValue = (includeDSR && workDays > 0) ? (totalNightIncomeWithoutDSR / workDays) * restDays : 0;

  const grandTotal = totalNightIncomeWithoutDSR + dsrValue;

  const copySummary = async () => {
    const text = `CÁLCULO DE ADICIONAL NOTURNO:
• Categoria: ${rules.name}
• Salário Base: R$ ${s.toFixed(2)} (Remuneração Base com adicionais: R$ ${totalRemunerationBase.toFixed(2)})
• Valor da Hora Normal Base: R$ ${baseHourlyRate.toFixed(2)}/h
• Horas de Relógio Noturnas: ${clockHoursVal}h
${includeExtension ? `• Prorrogação Noturna (Súmula 60 TST): ${extHoursVal}h\n` : ''}${rules.hasFicta ? `• Horas Fictas Reduzidas (52m30s): ${fictaHours.toFixed(2)}h\n` : ''}• Adicional Noturno (${(rules.rate * 100).toFixed(0)}%): R$ ${nightBonusTotal.toFixed(2)}
${nightOtHoursVal > 0 ? `• Horas Extras Noturnas (+${overtimePct}%): R$ ${nightOtTotal.toFixed(2)}\n` : ''}${includeDSR ? `• Reflexo no DSR (${restDays}d/s/f): R$ ${dsrValue.toFixed(2)}\n` : ''}
TOTAL A RECEBER: R$ ${grandTotal.toFixed(2)}

Calculado em calculadoradehorastrabalhadas.org`;

    if (!await writeClipboard(text)) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportCSV = () => {
    generateTimesheetCSV([
      { date: 'Salário Base Contratual', start: '-', end: '-', breakTime: '-', totalHours: `R$ ${s.toFixed(2)}` },
      { date: 'Base Calculada (Insal./Peric.)', start: '-', end: '-', breakTime: '-', totalHours: `R$ ${totalRemunerationBase.toFixed(2)}` },
      { date: 'Valor da Hora Normal Base', start: '-', end: '-', breakTime: '-', totalHours: `R$ ${baseHourlyRate.toFixed(2)}` },
      { date: 'Horas Noturnas Relógio', start: '-', end: '-', breakTime: '-', totalHours: `${clockHoursVal}h` },
      ...(includeExtension ? [{ date: 'Prorrogação Noturna (Súmula 60)', start: '-', end: '-', breakTime: '-', totalHours: `${extHoursVal}h` }] : []),
      ...(rules.hasFicta ? [{ date: 'Horas Fictas Equivalentes', start: '-', end: '-', breakTime: '-', totalHours: `${fictaHours.toFixed(2)}h` }] : []),
      { date: `Adicional Noturno (${(rules.rate * 100).toFixed(0)}%)`, start: '-', end: '-', breakTime: '-', totalHours: `R$ ${nightBonusTotal.toFixed(2)}` },
      ...(nightOtHoursVal > 0 ? [{ date: `Horas Extras Noturnas (+${overtimePct}%)`, start: '-', end: '-', breakTime: '-', totalHours: `R$ ${nightOtTotal.toFixed(2)}` }] : []),
      ...(includeDSR ? [{ date: 'Reflexo no DSR (Descanso Semanal)', start: '-', end: '-', breakTime: '-', totalHours: `R$ ${dsrValue.toFixed(2)}` }] : []),
      { date: 'TOTAL ADICIONAL + DSR', start: '-', end: '-', breakTime: '-', totalHours: `R$ ${grandTotal.toFixed(2)}` },
    ], 'Calculo_Adicional_Noturno');
  };

  return (
    <div className="animate-in fade-in duration-500 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Informe salário e jornada</h2>
          <p className="text-neutral-600 dark:text-neutral-400 text-sm mt-1">
            Informe os valores e o tipo de atividade para simular o adicional.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button onClick={exportCSV} className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300 bg-neutral-100 hover:bg-neutral-200 px-3 py-2 rounded-xl transition-colors cursor-pointer">
            <Download className="w-3.5 h-3.5 text-emerald-600" /> Exportar CSV
          </button>
          <button onClick={copySummary} className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300 bg-neutral-100 hover:bg-neutral-200 px-3 py-2 rounded-xl transition-colors cursor-pointer">
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-indigo-600" />} Copiar Resumo
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-300 bg-neutral-100 hover:bg-neutral-200 px-3 py-2 rounded-xl transition-colors cursor-pointer">
            <Printer className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" /> Imprimir
          </button>
        </div>
      </div>

      {/* Form Inputs & Additional Hazard Allowances */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-neutral-50 dark:bg-neutral-800 p-5 rounded-2xl border border-neutral-200 dark:border-neutral-700">
        <div>
          <label htmlFor="nighthours-salary" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Salário Mensal Bruto (R$)</label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 font-bold">R$</span>
            <input
              id="nighthours-salary"
              aria-label="Salário Mensal Bruto em Reais"
              type="number" min="0" inputMode="decimal"
              value={salary}
              onChange={e => setSalary(e.target.value)}
              className="w-full border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-900 rounded-xl p-2.5 pl-10 text-sm font-mono font-bold outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Ex: 3000"
            />
          </div>
        </div>

        <div>
          <label htmlFor="nighthours-weekly-hours" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Jornada Semanal (hs)</label>
          <div className="relative">
            <input
              id="nighthours-weekly-hours"
              aria-label="Jornada Semanal em horas"
              type="number" min="0" inputMode="decimal"
              value={weeklyHours}
              onChange={e => setWeeklyHours(e.target.value)}
              className="w-full border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-900 rounded-xl p-2.5 pr-10 text-sm font-mono font-bold outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Ex: 44"
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 text-xs">h / sem</span>
          </div>
        </div>

        <div>
          <label htmlFor="nighthours-insalubridade" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Insalubridade na Base (TST)</label>
          <select
            id="nighthours-insalubridade"
            aria-label="Insalubridade na Base"
            value={insalubridadeGrade}
            onChange={e => setInsalubridadeGrade(e.target.value as any)}
            className="w-full border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-900 rounded-xl p-2.5 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="0">Não possui</option>
            <option value="10">Mínimo (10% = R$ 162,10)</option>
            <option value="20">Médio (20% = R$ 324,20)</option>
            <option value="40">Máximo (40% = R$ 648,40)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Periculosidade na Base (TST)</label>
          <button
            type="button"
            onClick={() => setHasPericulosidade(!hasPericulosidade)}
            className={`w-full py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              hasPericulosidade
                ? 'bg-amber-100 border-amber-300 text-amber-900 ring-2 ring-amber-400/20'
                : 'bg-white border-neutral-300 text-neutral-600 hover:border-neutral-400'
            }`}
          >
            {hasPericulosidade ? '✓ Com Periculosidade (+30%)' : 'Sem Periculosidade'}
          </button>
        </div>
      </div>

      {/* Sector Selection */}
      <div>
        <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider mb-2">
          Selecione o Tipo de Trabalhador / Atividade:
        </label>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {[
            { id: 'urban', name: 'Urbano (CLT)', rate: '20%', time: '22h às 05h', ficta: 'Hora Ficta (52m30s)' },
            { id: 'rural_agriculture', name: 'Rural (Lavoura)', rate: '25%', time: '21h às 05h', ficta: 'Hora de 60 min' },
            { id: 'rural_livestock', name: 'Rural (Pecuária)', rate: '25%', time: '20h às 04h', ficta: 'Hora de 60 min' },
            { id: 'custom', name: 'Convenção CCT', rate: 'Acordo', time: 'Personalizado', ficta: 'Configurável' },
          ].map((sec) => (
            <button
              key={sec.id}
              onClick={() => setSector(sec.id as WorkerSector)}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                sector === sec.id
                  ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500/20'
                  : 'bg-white border-neutral-200 hover:border-neutral-300'
              }`}
            >
              <div className="flex flex-wrap justify-between items-center gap-1 mb-1">
                <span className="font-bold text-xs text-neutral-900 dark:text-neutral-100">{sec.name}</span>
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{sec.rate}</span>
              </div>
              <span className="text-[11px] text-neutral-500 block">{sec.time}</span>
              <span className="text-[10px] text-indigo-600 font-semibold block mt-1">{sec.ficta}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Night Hours & Shift Assistant */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 p-5 rounded-2xl space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-extrabold text-neutral-800 dark:text-neutral-200 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-indigo-600" /> Horas Noturnas Trabalhadas no Mês
            </h3>
            <p className="text-xs text-neutral-500">Informe a quantidade total de horas de relógio ou use o assistente de turno.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowShiftHelper(!showShiftHelper)}
            className="text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl border border-indigo-200 transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" /> {showShiftHelper ? 'Ocultar Assistente' : 'Assistente de Turno (Entrada/Saída)'}
          </button>
        </div>

        {showShiftHelper && (
          <div className="bg-indigo-50/70 border border-indigo-200 p-4 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-bold text-indigo-900 mb-1">Horário Entrada</label>
              <input
                type="time"
                aria-label="Início do turno" value={startTime}
                onChange={e => setStartTime(e.target.value)}
                className="w-full bg-white dark:bg-neutral-900 border border-indigo-300 rounded-lg p-2 text-xs font-bold text-center"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-indigo-900 mb-1">Horário Saída</label>
              <input
                type="time"
                aria-label="Fim do turno" value={endTime}
                onChange={e => setEndTime(e.target.value)}
                className="w-full bg-white dark:bg-neutral-900 border border-indigo-300 rounded-lg p-2 text-xs font-bold text-center"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-indigo-900 mb-1">Dias no Mês</label>
              <input aria-label="Dias no Mês"
                type="number" min="0" inputMode="decimal"
                value={shiftDays}
                onChange={e => setShiftDays(e.target.value)}
                className="w-full bg-white dark:bg-neutral-900 border border-indigo-300 rounded-lg p-2 text-xs font-bold text-center"
                placeholder="Ex: 22"
              />
            </div>
            <button
              type="button"
              onClick={applyShiftAssistant}
              className="py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
            >
              Calcular e Preencher
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">Horas Noturnas Normais no Mês (Relógio)</label>
            <div className="relative">
              <input aria-label="Horas Noturnas Normais no Mês (Relógio)"
                type="number" min="0" inputMode="decimal"
                value={nightClockHours}
                onChange={e => setNightClockHours(e.target.value)}
                className="w-full border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-900 rounded-xl p-2.5 pr-10 text-sm font-mono font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Ex: 40"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 font-bold text-xs">h</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">Horas Extras Noturnas (HE + Noturno)</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input aria-label="Horas Extras Noturnas (HE + Noturno)"
                  type="number" min="0" inputMode="decimal"
                  value={nightOvertimeHours}
                  onChange={e => setNightOvertimeHours(e.target.value)}
                  className="w-full border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-900 rounded-xl p-2.5 pr-10 text-sm font-mono font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Ex: 0"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 font-bold text-xs">h</span>
              </div>
              <div className="w-28">
                <select
                  aria-label="Percentual de horas extras noturnas" value={overtimePct}
                  onChange={e => setOvertimePct(e.target.value)}
                  className="w-full border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-900 rounded-xl p-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="50">+50% HE</option>
                  <option value="100">+100% HE</option>
                  <option value="60">+60% HE</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {sector === 'custom' && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-center gap-4 text-xs">
          <label className="font-bold text-amber-900 whitespace-nowrap">Porcentagem do Adicional Noturno CCT (%):</label>
          <input aria-label="Porcentagem do Adicional Noturno CCT (%):"
            type="number" min="0" inputMode="decimal"
            value={customRate}
            onChange={e => setCustomRate(e.target.value)}
            className="w-24 border border-amber-300 bg-white dark:bg-neutral-900 rounded-lg p-2 text-sm font-bold text-center outline-none"
            placeholder="20"
          />
        </div>
      )}

      {/* Advanced Rules: Súmula 60 & DSR */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Súmula 60 TST Extension */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 p-4 rounded-xl space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="sumula60"
              checked={includeExtension}
              onChange={e => setIncludeExtension(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
            />
            <label htmlFor="sumula60" className="cursor-pointer font-bold text-xs text-neutral-800 dark:text-neutral-200">
              Prorrogação de Jornada (Súmula 60 do TST)
            </label>
          </div>
          <p className="text-[11px] text-neutral-500">
            Se a jornada iniciou no horário noturno e continuou após as 05:00 da manhã, as horas diurnas prorrogadas também mantêm o adicional noturno.
          </p>

          {includeExtension && (
            <div className="pt-2 border-t border-neutral-100">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Horas Prorrogadas no Mês (após 05h)</label>
              <input aria-label="Horas Prorrogadas no Mês (após 05h)"
                type="number" min="0" inputMode="decimal"
                value={extensionHours}
                onChange={e => setExtensionHours(e.target.value)}
                className="w-full border border-neutral-300 dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-800 rounded-lg p-2 text-xs font-mono font-bold outline-none"
                placeholder="Ex: 10"
              />
            </div>
          )}
        </div>

        {/* DSR Reflection */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 p-4 rounded-xl space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="dsrCheck"
              checked={includeDSR}
              onChange={e => setIncludeDSR(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
            />
            <label htmlFor="dsrCheck" className="cursor-pointer font-bold text-xs text-neutral-800 dark:text-neutral-200">
              Calcular Reflexo no DSR (Descanso Semanal Remunerado)
            </label>
          </div>
          <p className="text-[11px] text-neutral-500">
            O adicional noturno integra a remuneração para cálculo do DSR mensal.
          </p>

          {includeDSR && (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-100">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Dias Úteis Mês</label>
                <input aria-label="Dias Úteis Mês"
                  type="number" min="0" inputMode="decimal"
                  value={workingDaysMonth}
                  onChange={e => setWorkingDaysMonth(e.target.value)}
                  className="w-full border border-neutral-300 dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-800 rounded-lg p-2 text-xs font-mono font-bold outline-none"
                  placeholder="25"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Dom / Feriados</label>
                <input aria-label="Dom / Feriados"
                  type="number" min="0" inputMode="decimal"
                  value={sundaysHolidaysMonth}
                  onChange={e => setSundaysHolidaysMonth(e.target.value)}
                  className="w-full border border-neutral-300 dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-800 rounded-lg p-2 text-xs font-mono font-bold outline-none"
                  placeholder="5"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-xl border border-neutral-200 dark:border-neutral-700">
          <span className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold block mb-1">
            {rules.hasFicta ? 'Horas Fictas Noturnas' : 'Horas Totais Noturnas'}
          </span>
          <span className="text-2xl font-bold font-mono text-neutral-800 dark:text-neutral-200">
            {fictaHours.toFixed(2)} h
          </span>
          {rules.hasFicta && (
            <span className="text-[10px] text-neutral-400 block mt-1">Fator +14,28% (52m 30s)</span>
          )}
        </div>

        <div className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-xl border border-neutral-200 dark:border-neutral-700">
          <span className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold block mb-1">
            Adicional Noturno
          </span>
          <span className="text-2xl font-bold font-mono text-indigo-600">
            R$ {nightBonusTotal.toFixed(2).replace('.', ',')}
          </span>
          <span className="text-[10px] text-neutral-400 block mt-1">
            R$ {nightBonusRate.toFixed(2)} /h ({ (rules.rate * 100).toFixed(0) }%)
          </span>
        </div>

        <div className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-xl border border-neutral-200 dark:border-neutral-700">
          <span className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold block mb-1">
            Horas Extras Noturnas
          </span>
          <span className="text-2xl font-bold font-mono text-purple-600">
            R$ {nightOtTotal.toFixed(2).replace('.', ',')}
          </span>
          <span className="text-[10px] text-neutral-400 block mt-1">
            {nightOtHoursVal}h a +{overtimePct}% + Noturno
          </span>
        </div>

        <div className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-xl border border-neutral-200 dark:border-neutral-700">
          <span className="text-[11px] text-neutral-500 uppercase tracking-wider font-semibold block mb-1">
            Reflexo no DSR
          </span>
          <span className="text-2xl font-bold font-mono text-emerald-600">
            R$ {dsrValue.toFixed(2).replace('.', ',')}
          </span>
          <span className="text-[10px] text-neutral-400 block mt-1">({restDays} dias de descanso)</span>
        </div>
      </div>

      {/* CLT Legal Compliance Notice - Hora Noturna Ficta */}
      <div className="bg-indigo-50/80 border border-indigo-200 p-4 rounded-xl text-xs space-y-2 text-indigo-950">
        <div className="flex items-center gap-2 font-bold text-indigo-900 text-sm">
          <AlertCircle className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>Regra da Hora Noturna Reduzida (CLT - Art. 73, §1º)</span>
        </div>
        <p className="text-indigo-800 leading-relaxed">
          No trabalho urbano (22h às 05h), a hora noturna é computada como <strong>52 minutos e 30 segundos</strong>. 
          Na prática, multiplicamos suas horas físicas de relógio pelo fator de conversão <strong>1,142857 (60 ÷ 52,5)</strong>.
        </p>
        <div className="bg-white/80 p-3 rounded-lg border border-indigo-100 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-indigo-900">
          <span>🕒 7h no relógio (22h-05h) = <strong>8,00h fictas pagas</strong></span>
          <span>💰 Adicional Noturno = <strong>mínimo de +20%</strong> sobre a hora diurna</span>
        </div>
      </div>

      {/* Main Final Total Card */}
      <div className="bg-indigo-900 rounded-2xl p-6 border border-indigo-800 flex flex-col sm:flex-row items-center justify-between text-white shadow-md gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider block mb-1">
            Total Final a Receber (Adicional + DSR)
          </span>
          <div className="text-4xl font-extrabold font-mono tracking-tight text-white">
            R$ {grandTotal.toFixed(2).replace('.', ',')}
          </div>
          <p className="text-xs text-indigo-200 mt-1">
            Valor bruto acumulado a ser somado no seu holerite do mês.
          </p>
        </div>
        <div className="w-16 h-16 bg-indigo-800 rounded-2xl flex items-center justify-center shrink-0">
          <Moon className="w-8 h-8 text-indigo-200" />
        </div>
      </div>

      {/* Educational Legal Box */}
      <div className="bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 p-5 rounded-2xl space-y-3 text-xs">
        <h4 className="font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2 text-sm">
          <HelpCircle className="w-4 h-4 text-indigo-600" />
          Como funciona a Hora Ficta e a Súmula 60 do TST?
        </h4>
        <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Na CLT urbana (Art. 73), a hora trabalhada no período noturno (22:00 às 05:00) dura <strong>52 minutos e 30 segundos</strong> (e não 60 minutos). Isso significa que 7 horas de relógio equivalem a <strong>8 horas noturnas remuneradas</strong> (fator de 1,142857).
        </p>
        <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <strong>Súmula 60, II do TST:</strong> Quando o empregado cumpre integralmente a jornada no período noturno e prorroga o trabalho após as 05:00 da manhã, o adicional noturno também é devido sobre essas horas diurnas de prorrogação.
        </p>
      </div>

      {onSelectTab && <InternalLinkCTA currentTab="night" onSelectTab={onSelectTab} />}
    </div>
  );
}

