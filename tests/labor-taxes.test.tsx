import test from 'node:test';
import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import LaborNetEstimate from '../src/components/LaborNetEstimate';
import {netAfterTax,vacationTaxes,terminationTaxes} from '../src/lib/calculations/laborTaxes';
import {calculateINSS,calculateIRRFDetails} from '../src/utils/taxCalculations';
test('vacation principal and third, abono principal excluded',()=>{const r=vacationTaxes(4000,2000,666.67,333.33);assert.equal(r.inssBase,2666.67);assert.equal(r.irrfBase,3000);assert.equal(r.inss,calculateINSS(2666.67));assert.equal(r.irrf,0);assert.equal(r.net,Math.round((4000-r.inss)*100)/100);});
test('termination salary and ordinary thirteenth separate',()=>{const r=terminationTaxes(16000,3000,6000);assert.equal(r.salaryINSS,calculateINSS(3000));assert.equal(r.thirteenthINSS,calculateINSS(6000));assert.equal(r.salaryIRRF,0);assert.equal(r.thirteenthIRRF,calculateIRRFDetails(6000,0,calculateINSS(6000)).tax);assert.equal(netAfterTax(1000,100,50).net,850);assert.throws(()=>netAfterTax(1000,-1,0));});
test('complex termination only allows confirmed withholding',()=>{const html=renderToStaticMarkup(<LaborNetEstimate mode="termination" gross={5000} salary={1000} thirteenth={500} notice={3000} credits={0} multiYear={false}/>);assert.ok(html.includes('Informar INSS e IRRF confirmados'));assert.ok(!html.includes('Simulação simplificada de 2026'));});
