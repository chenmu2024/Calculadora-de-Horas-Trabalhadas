import test from 'node:test';
import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import ProjectTimesheet from '../src/components/ProjectTimesheet';
import {projectResult,isProjectEntries,summarizeProjects,projectsCSV,type ProjectEntry} from '../src/lib/calculations/projects';
import {TAB_ROUTES,PATH_TO_TAB} from '../src/utils/routes';
const row:ProjectEntry={id:'a',date:'2026-12-01',client:'A',project:'P',task:'=1+1',start:'22:00',end:'02:00',pause:'00:30',billable:true,rate:'80'};
test('project overnight, billable, grouping, validation and CSV injection',()=>{assert.deepEqual(projectResult(row),{minutes:210,billableMinutes:210,cents:28000});const other={...row,id:'b',billable:false};assert.equal(summarizeProjects([row,other]).minutes,420);assert.equal(summarizeProjects([row,other]).cents,28000);assert.equal(summarizeProjects([row,other]).groups.length,1);assert.equal(isProjectEntries([row,row]),false);assert.equal(isProjectEntries([row,other]),true);assert.throws(()=>projectResult({...row,pause:'05:00'}));assert.throws(()=>projectResult({...row,date:'2026-02-30'}));assert.ok(projectsCSV([row]).includes("'=1+1"));});
test('project timesheet has independent route and preserves alias',()=>{assert.equal(TAB_ROUTES.projetos,'/timesheet-projetos');assert.equal(PATH_TO_TAB['/timesheet'],'timesheet');assert.ok(renderToStaticMarkup(<ProjectTimesheet/>).includes('Nova atividade'));});
