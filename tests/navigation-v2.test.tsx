import test from 'node:test';
import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {TOOL_GROUPS} from '../src/utils/toolNavigation';
import {TAB_ROUTES} from '../src/utils/routes';
import LaborHub from '../src/components/LaborHub';
import WorkweekTransition from '../src/components/WorkweekTransition';
test('all calculators have exactly one navigation group',()=>{const ids=TOOL_GROUPS.flatMap(g=>g.items.map(([id])=>id));assert.equal(ids.length,31);assert.equal(new Set(ids).size,ids.length);const excluded=['laborhub','blog','about','contact','terms','privacy'];assert.deepEqual([...ids].sort(),Object.keys(TAB_ROUTES).filter(id=>!excluded.includes(id)).sort());const html=renderToStaticMarkup(<LaborHub/>);for(const id of ids)assert.ok(html.includes('href="'+TAB_ROUTES[id]+'"'));});
test('transition explains dates and avoids universal automatic legal assumptions',()=>{const html=renderToStaticMarkup(<WorkweekTransition/>);assert.ok(html.includes('16/12/2026')&&html.includes('16/12/2027')&&html.includes('manualmente'));});
