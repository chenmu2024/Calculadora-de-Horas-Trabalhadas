import test from 'node:test';
import assert from 'node:assert/strict';
import { insuranceMonths } from '../src/lib/calculations/seguro';
import { calculateFGTS, fgtsTerminationFine } from '../src/lib/calculations/fgts';

test('seguro: historical service cannot replace recent eligibility', () => {
  assert.equal(insuranceMonths('1', 11, 36).eligible, false);
  assert.equal(insuranceMonths('2', 8, 36).eligible, false);
  assert.equal(insuranceMonths('3', 5, 36).eligible, false);
  assert.equal(insuranceMonths('1', 12, 23).installments, 4);
  assert.equal(insuranceMonths('1', 12, 24).installments, 5);
  assert.equal(insuranceMonths('2', 9, 9).installments, 3);
  assert.equal(insuranceMonths('3', 6, 12).installments, 4);
  assert.equal(insuranceMonths('3', 6, 24).installments, 5);
  assert.equal(insuranceMonths('1', 19, 36).eligible, false);
  assert.equal(insuranceMonths('2', 9, 37).eligible, false);
});
test('FGTS: rates, extra bases and domestic reserve are separate', () => {
  assert.equal(calculateFGTS('clt', [3000, 3500], [3000]).totalDeposits, 760);
  assert.equal(calculateFGTS('aprendiz', [1000, 1000]).totalDeposits, 40);
  assert.deepEqual(calculateFGTS('domestico', [2500]), {rate: .08, deposits: [200], totalDeposits: 200, domesticReserve: 80});
  assert.equal(fgtsTerminationFine(12000, 'sem_justa_causa'), 4800);
  assert.equal(fgtsTerminationFine(12000, 'acordo_mutuo'), 2400);
  assert.equal(fgtsTerminationFine(null, 'sem_justa_causa'), null);
  assert.equal(fgtsTerminationFine(null, 'pedido_demissao'), 0);
  assert.throws(() => calculateFGTS('clt', [-1]));
  assert.throws(() => calculateFGTS('clt', [NaN]));
});
