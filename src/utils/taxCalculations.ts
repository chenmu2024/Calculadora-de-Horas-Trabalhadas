import { MINIMUM_WAGE_2026,INSS_BRACKETS_2026,DEDUCTION_PER_DEPENDENT,SIMPLIFIED_IRRF_DISCOUNT,IRRF_BRACKETS_2026,TAX_RULES_2026 } from '../lib/legal-rules/tax-2026';
export { MINIMUM_WAGE_2026,INSS_BRACKETS_2026,DEDUCTION_PER_DEPENDENT,SIMPLIFIED_IRRF_DISCOUNT,IRRF_BRACKETS_2026,TAX_RULES_2026,INSS_CEILING_2026 } from '../lib/legal-rules/tax-2026';
const cents = (value: number) => Math.round((value + Number.EPSILON * Math.max(1, Math.abs(value))) * 100) / 100;
export function calculateINSS(salary: number): number {
  if (!Number.isFinite(salary) || salary <= 0) return 0;
  let total = 0;
  let previous = 0;
  for (const { limit, rate } of INSS_BRACKETS_2026) {
    total += Math.max(0, Math.min(salary, limit) - previous) * rate;
    previous = limit;
  }
  return cents(total);
}
/** grossIncome is BEFORE INSS: simplified deduction replaces all legal deductions. */
export function calculateIRRFDetails(grossIncome: number, dependents = 0, inss = calculateINSS(grossIncome), otherLegalDeductions = 0) {
  const gross = Number.isFinite(grossIncome) ? Math.max(0, grossIncome) : 0;
  const legalDeductions = (Number.isFinite(inss) ? Math.max(0, inss) : 0) + (Number.isFinite(dependents) ? Math.max(0, Math.floor(dependents)) : 0) * DEDUCTION_PER_DEPENDENT + (Number.isFinite(otherLegalDeductions) ? Math.max(0, otherLegalDeductions) : 0);
  const isSimplified = legalDeductions < SIMPLIFIED_IRRF_DISCOUNT;
  const base = Math.max(0, gross - Math.max(legalDeductions, SIMPLIFIED_IRRF_DISCOUNT));
  const bracket = IRRF_BRACKETS_2026.find(b => base <= b.limit)!;
  const beforeReduction = cents(Math.max(0, base * bracket.rate - bracket.deduction));
  const r=TAX_RULES_2026.irrfReduction;
  const reduction = gross <= r.fullLimit ? Math.min(beforeReduction,r.fullReduction)
    : gross <= r.partialLimit ? Math.min(beforeReduction,cents(Math.max(0,r.intercept-r.slope*gross))) : 0;
  return { base, isSimplified, rate: bracket.rate, deduction: bracket.deduction, beforeReduction, reduction, tax: cents(Math.max(0, beforeReduction - reduction)) };
}
export function calculateIRRF(grossIncome: number, dependents = 0, inss = calculateINSS(grossIncome), otherLegalDeductions = 0): number {
  return calculateIRRFDetails(grossIncome, dependents, inss, otherLegalDeductions).tax;
}
/** MTE table effective 11 January 2026. Amount only; eligibility is separate. */
export function calculateSeguroDesemprego(averageSalary: number): number {
  if (!Number.isFinite(averageSalary) || averageSalary <= 0) return 0;
  const r=TAX_RULES_2026.insurance;
  const amount = averageSalary <= r.firstLimit ? averageSalary * 0.8
    : averageSalary <= r.secondLimit ? r.firstBase + (averageSalary - r.firstLimit) * 0.5 : r.max;
  return cents(Math.max(MINIMUM_WAGE_2026, Math.min(r.max, amount)));
}
