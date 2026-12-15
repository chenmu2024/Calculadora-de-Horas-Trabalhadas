import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import FGTSCalculator from '../src/components/FGTSCalculator';
import StaticPageContent from '../src/components/StaticPageContent';
import { PAGE_META } from '../src/components/SEOHead';
import { TAB_ROUTES } from '../src/utils/routes';
import { buildStructuredData } from '../src/utils/structuredData';
test('FGTS route, default calculation, limits and schema', () => {
  assert.equal(TAB_ROUTES.fgts, '/calculadora-fgts');
  assert.ok(PAGE_META.fgts.canonical.endsWith(TAB_ROUTES.fgts));
  const html = renderToStaticMarkup(<FGTSCalculator />);
  assert.match(html, /2\.880,00/);
  assert.ok(html.includes('Base oficial não informada'));
  assert.ok(html.includes('Exportar CSV'));
  assert.ok(renderToStaticMarkup(<StaticPageContent tab="fgts" />).includes('Como calcular o FGTS?'));
  assert.ok(buildStructuredData('fgts', PAGE_META.fgts)['@graph'].some(node => node['@type'] === 'WebApplication'));
});
