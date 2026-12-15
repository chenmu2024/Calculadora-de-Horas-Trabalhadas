import test from 'node:test';
import assert from 'node:assert/strict';
import {searchTools} from '../src/utils/toolNavigation';
const ids=(q:string,g?:string)=>searchTools(q,g).flatMap(group=>group.items.map(([id])=>id));
test('search keeps all 31 unique tools and ignores accent/case',()=>{assert.equal(ids('').length,31);assert.deepEqual(ids('FÉRIAS'),['ferias']);assert.deepEqual(ids('inss'),['inss']);assert.deepEqual(ids('cliente'),['projetos']);assert.equal(ids('','Jornada e ponto').length,8);assert.deepEqual(ids('notfoundxyz'),[]);});
