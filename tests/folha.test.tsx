import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import FolhaDePontoCalculator from '../src/components/FolhaDePontoCalculator';
import { monthRows, assessRow, assessMonth, workbookRows, isPontoMonth, isPontoDraft, pontoCSV } from '../src/lib/calculations/folha';
import { buildWorkbook } from '../src/utils/workbook';
test('month dates, blank days and overnight four punches',()=>{
  assert.equal(monthRows('2028-02').length,29);
  assert.equal(monthRows('2027-02').length,28);
  const rows=monthRows('2026-12');
  const night={...rows[0],start:'22:00',lunchStart:'02:00',lunchEnd:'03:00',end:'07:00',target:'08:24'};
  assert.deepEqual(assessRow(night),{status:'complete',worked:480,rest:60,target:504,balance:-24});
  assert.equal(assessRow({...night,lunchEnd:''}).status,'invalid');
  assert.equal(assessMonth([night,...rows.slice(1)]).balance,-24);
  assert.equal(assessMonth(rows).balance,0);
  assert.equal(isPontoMonth({version:1,month:'2026-12',employee:'',company:'',rows}),true);
  const xlsx=new TextDecoder().decode(buildWorkbook(workbookRows([night]),0));
  assert.ok(xlsx.includes('S2'));
  assert.ok(xlsx.includes('G2-S2'));
  assert.ok(xlsx.includes('r="S2" s="1"'));
});
test('monthly sheet prerenders inputs and exports',()=>{
  const html=renderToStaticMarkup(<FolhaDePontoCalculator/>);
  assert.ok(html.includes('Baixar Excel')&&html.includes('Meta planejada')&&html.includes('Salvar neste navegador'));
});

test('partial monthly drafts remain valid backups but not calculation exports',()=>{const rows=monthRows('2026-12');rows[0].start='08:00';const data={version:1 as const,month:'2026-12',employee:'=1+1',company:'Empresa',rows};assert.equal(isPontoDraft(data),true);assert.equal(isPontoMonth(data),false);assert.throws(()=>pontoCSV(data));rows[0].lunchStart='12:00';rows[0].lunchEnd='13:00';rows[0].end='17:00';assert.equal(assessRow(rows[0]).worked,480);const csv=pontoCSV(data);assert.ok(csv.includes('Saldo (horas decimais)'));assert.ok(csv.includes("'=1+1"));assert.ok(csv.includes('"08:00"'));});
test('empty XLSX contains dynamic lunch formula and optional identity',()=>{const xlsx=new TextDecoder().decode(buildWorkbook(workbookRows(monthRows('2026-12')),0,false,false,false,{employee:'Maria',company:'Empresa',month:'2026-12'}));assert.ok(xlsx.includes('IF(AND(ISNUMBER(C2),ISNUMBER(D2)),MOD(D2-C2+1,1),0)'));assert.ok(xlsx.includes('Maria'));assert.ok(xlsx.includes('r="T2"'));});
