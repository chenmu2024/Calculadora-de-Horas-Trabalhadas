import test from 'node:test';
import assert from 'node:assert/strict';
import {initialWageYear,minimum2027} from '../src/lib/legal-rules/minimum-wage';
test('salário mínimo: virada de ano sem alterar a tabela anterior',()=>{
  assert.equal(initialWageYear('2026-12-31'),'2026');
  assert.equal(initialWageYear('2027-01-01'),'2027');
  assert.equal(initialWageYear('2028-01-01'),'');
  assert.equal(minimum2027*20/100,348.6);
});
