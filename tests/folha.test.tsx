import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import FolhaDePontoCalculator from '../src/components/FolhaDePontoCalculator';
import { monthRows, assessRow, assessMonth, workbookRows, isPontoMonth } from '../src/lib/calculations/folha';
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
