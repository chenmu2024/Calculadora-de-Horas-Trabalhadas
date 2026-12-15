import { calculateINSS, calculateIRRFDetails } from '../../utils/taxCalculations';
import { money } from './ferias';
function amount(n:number){if(!Number.isFinite(n)||n<0||n>1e10)throw Error('Informe um valor válido.');return n;}
function deductions(deps:number,legal:number){amount(legal);if(!Number.isInteger(deps)||deps<0||deps>50)throw Error('Confira os dependentes.');}
export function netAfterTax(gross:number,inss:number,irrf:number){if(!Number.isFinite(gross))throw Error('Valor bruto inválido.');amount(inss);amount(irrf);return {inss,irrf,net:money(gross-inss-irrf)};}
// Isolated 2026 scenario: one employment relationship, one contribution month, no other salary or tax withholding.
// Reviewed 2026-12-15: RFB SC Cosit 126/2014 (abono and its third excluded from INSS); SC Cosit 209/2021 (third on abono subject to IRRF). Retain 2026-only, isolated competency assumptions.
export function vacationTaxes(gross:number,vacation:number,third:number,abonoThird:number,deps=0,legal=0){
 [gross,vacation,third,abonoThird].forEach(amount);deductions(deps,legal);
 const inssBase=money(vacation+third),irrfBase=money(inssBase+abonoThird);
 if(irrfBase>gross+.01)throw Error('Confira as bases.');
 const inss=calculateINSS(inssBase),irrf=calculateIRRFDetails(irrfBase,deps,inss,legal).tax;
 return {...netAfterTax(gross,inss,irrf),inssBase,irrfBase};
}
// Salary and 13th have separate contribution/tax bases. User identifies the part of 13th
// arising from indemnified notice, which is subject to INSS but not IRRF (eSocial 3010).
// Where attribution of INSS across exempt and taxable parts is required, use confirmed withholding instead.
export function terminationTaxes(gross:number,salary:number,thirteenth:number,deps=0,salaryLegal=0,thirteenthLegal=0){
 [salary,thirteenth].forEach(amount);deductions(deps,salaryLegal);deductions(deps,thirteenthLegal);
 const salaryINSS=calculateINSS(salary),thirteenthINSS=calculateINSS(thirteenth);
 const salaryIRRF=calculateIRRFDetails(salary,deps,salaryINSS,salaryLegal).tax,thirteenthIRRF=calculateIRRFDetails(thirteenth,deps,thirteenthINSS,thirteenthLegal).tax;
 return {...netAfterTax(gross,money(salaryINSS+thirteenthINSS),money(salaryIRRF+thirteenthIRRF)),salaryINSS,thirteenthINSS,salaryIRRF,thirteenthIRRF};
}
