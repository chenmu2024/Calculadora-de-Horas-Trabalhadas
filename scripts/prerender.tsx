import FiscalYearNotice, { FISCAL_TABS } from '../src/components/FiscalYearNotice';
import { TOOL_GROUPS } from '../src/utils/toolNavigation';
import ShiftCalendar from '../src/components/ShiftCalendar';
import ProjectTimesheet from '../src/components/ProjectTimesheet';
import FiscalTools from '../src/components/FiscalTools';
import FolhaDePontoCalculator from '../src/components/FolhaDePontoCalculator';
import FGTSCalculator from '../src/components/FGTSCalculator';
import RescisaoCalculator from '../src/components/RescisaoCalculator';
import FeriasCalculator from '../src/components/FeriasCalculator';
import { LABOR_REVIEWED } from '../src/lib/legal-rules/2026';
import DailyCalculator from '../src/components/DailyCalculator';
import TimeSumCalculator from '../src/components/TimeSumCalculator';
import BancoDeHorasCalculator from '../src/components/BancoDeHorasCalculator';
import HourlyRateCalculator from '../src/components/HourlyRateCalculator';
import OvertimeCalculator from '../src/components/OvertimeCalculator';
import HourCounterCalculator from '../src/components/HourCounterCalculator';
import DecimalHoursCalculator from '../src/components/DecimalHoursCalculator';
import BusinessDaysCalculator from '../src/components/BusinessDaysCalculator';
import ServiceTimeCalculator from '../src/components/ServiceTimeCalculator';
import HoursMinutesCalculator from '../src/components/HoursMinutesCalculator';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { PAGE_META } from '../src/components/SEOHead';
import { PAGE_H1_TITLES,PageHeading,RelatedToolsPanel,PAGE_FRAME_CLASS,PAGE_MAIN_CLASS,TOOL_GRID_CLASS,toolColumnClass } from '../src/App';
import Header from '../src/components/Header';
import Footer from '../src/components/Footer';
import TimesheetCalculator from '../src/components/TimesheetCalculator';
import MonthlyCalculator from '../src/components/MonthlyCalculator';
import HoleriteCalculator from '../src/components/HoleriteCalculator';
import NightHoursCalculator from '../src/components/NightHoursCalculator';
import Escala12x36Calculator from '../src/components/Escala12x36Calculator';
import FaltasAtrasosCalculator from '../src/components/FaltasAtrasosCalculator';
import DecimoTerceiroCalculator from '../src/components/DecimoTerceiroCalculator';
import SeguroDesempregoCalculator from '../src/components/SeguroDesempregoCalculator';
import InsalubridadePericulosidadeCalculator from '../src/components/InsalubridadePericulosidadeCalculator';
import CltVsPjCalculator from '../src/components/CltVsPjCalculator';
import ExcelDownloadSection from '../src/components/ExcelDownloadSection';
const noop=()=>{};
import StaticPageContent from '../src/components/StaticPageContent';
import WorkweekTransition from '../src/components/WorkweekTransition';
import { buildStructuredData } from '../src/utils/structuredData';
import { CONTENT_UPDATED } from '../src/utils/editorial';
import { buildAIContext, htmlToText } from './ai-context';
import { TAB_ROUTES, PATH_TO_TAB } from '../src/utils/routes';
import { ARTICLE_META } from '../src/utils/articles';
import { WIDGET_META } from '../src/utils/widgets';

const calculators: Record<string, React.ComponentType<any>> = { timesheet:TimesheetCalculator, monthly:MonthlyCalculator, holerite:HoleriteCalculator, night:NightHoursCalculator, escala12x36:Escala12x36Calculator, faltas:FaltasAtrasosCalculator, decimo:DecimoTerceiroCalculator, seguro:SeguroDesempregoCalculator, insalubridade:InsalubridadePericulosidadeCalculator, cltpj:CltVsPjCalculator, excel:ExcelDownloadSection, escalas: ShiftCalendar, projetos: ProjectTimesheet, inss: () => <FiscalTools mode="inss" />, irrf: () => <FiscalTools mode="irrf" />, vale: () => <FiscalTools mode="vale" />, liquido: () => <FiscalTools mode="liquido" />, folha: FolhaDePontoCalculator, fgts: FGTSCalculator, rescisao: RescisaoCalculator, ferias: FeriasCalculator, daily: DailyCalculator, sum: TimeSumCalculator, banco: BancoDeHorasCalculator, rate: HourlyRateCalculator, overtime: OvertimeCalculator, counter: HourCounterCalculator, decimal: DecimalHoursCalculator, business: BusinessDaysCalculator, service: ServiceTimeCalculator, minutes: HoursMinutesCalculator };
const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const base = await readFile('dist/index.html', 'utf8');
if (!base.includes('<!-- /prerender-root -->')) throw new Error('Missing pre-render root boundary');
const documents: { tab: string; meta: { title: string; description: string; canonical: string }; text: string }[] = [];
const pages = [...Object.entries(TAB_ROUTES).map(([tab, path]) => ({ tab, path, meta: PAGE_META[tab], h1: PAGE_H1_TITLES[tab] })), ...ARTICLE_META.map(article => ({ tab: 'blog', path: `/guia-clt/${article.slug}`, meta: { ...article, canonical: `https://calculadoradehorastrabalhadas.org/guia-clt/${article.slug}` }, h1: article.title }))];
pages.push({ tab: 'widgets', path: '/widgets', meta: WIDGET_META, h1: 'Widget de Horas para o Seu Site' });
for (const page of [...pages, { tab: 'not-found', path: '/404', meta: PAGE_META['not-found'], h1: 'Página Não Encontrada' }]) {
  const updated = page.tab === 'ferias' || page.tab === 'rescisao' ? LABOR_REVIEWED : CONTENT_UPDATED;
  let html = (page.tab === 'widgets' ? await readFile('dist/widgets/index.html', 'utf8') : base).replace(/<title>.*?<\/title>/s, `<title>${escape(page.meta.title)}</title>`);
  const attributes: Record<string, string> = { description: page.meta.description, 'og:title': page.meta.title, 'og:description': page.meta.description, 'og:url': page.meta.canonical, 'twitter:title': page.meta.title, 'twitter:description': page.meta.description, 'twitter:url': page.meta.canonical };
  for (const [name, value] of Object.entries(attributes)) {
    html = html.replace(new RegExp(`(<meta (?:name|property)="${name}" content=")[^"]*("\\s*\/?>)`), `$1${escape(value)}$2`);
  }
  html = html.replace(/(<link rel="canonical" href=")[^"]*("\s*\/?>)/, `$1${page.meta.canonical}$2`);
  html = html.replace(/(<link rel="alternate" hreflang="pt-BR" href=")[^"]*("\s*\/?>)/, `$1${page.meta.canonical}$2`);
  if (page.tab === 'not-found') html = html.replace(/(<meta name="robots" content=")[^"]*("\s*\/?>)/, '$1noindex, follow$2');
  const article = ARTICLE_META.find(row => page.path === `/guia-clt/${row.slug}`);
  const Calculator = calculators[page.tab];
  const staticContent=<StaticPageContent tab={page.tab} articleId={article?.id}/>;
  const calculatorContent=Calculator?<Calculator onSelectTab={noop}/>:['laborhub','blog'].includes(page.tab)?staticContent:null;
  const content=page.tab==='widgets'?html.match(/<main[\s\S]*?<\/main>/)![0]:renderToStaticMarkup(<>{Calculator&&calculatorContent}{staticContent}</>);
  if (page.tab !== 'not-found') documents.push({ tab: page.tab, meta: page.meta, text: htmlToText(content) });
  const navigation = TOOL_GROUPS.flatMap(group=>group.items).filter(([tab])=>tab!==page.tab).map(([tab,label])=>`<li><a href="${TAB_ROUTES[tab]}">${escape(label)}</a></li>`).join('');
  // Keep the static fallback navigable even before React loads. Use the
  // existing route registry and headings; do not invent new destinations.
  const additionalTabs = new Set(['laborhub', 'blog', 'about', 'contact', 'privacy', 'terms']);
  const additional = pages.filter(entry => additionalTabs.has(entry.tab) && !entry.path.startsWith('/guia-clt/') || entry.path === '/widgets')
    .filter(entry => entry.path !== page.path)
    .map(entry => `<li><a href="${entry.path}">${escape(entry.h1)}</a></li>`).join('');
  const resourceNavigation = `<nav aria-label="Mais ferramentas e informações"><ul>${additional}</ul></nav>`;
  const standalone=['about','contact','privacy','terms'].includes(page.tab);
  // Use the same layout and calculator component as the client; semantic links remain visible without JS.
  const fallback=page.tab==='widgets'? `<main><h1>${escape(page.h1)}</h1><p>${escape(page.meta.description)}</p>${content}<nav aria-label="Calculadoras"><ul>${navigation}</ul></nav>${resourceNavigation}</main>`:
    renderToStaticMarkup(<div data-prerender-shell="" className={PAGE_FRAME_CLASS}>
      <Header activeTab={page.tab} setActiveTab={noop} isDark={false} toggleDark={noop} onOpenHistory={noop}/>
      <PageHeading activeTab={page.tab} pathname={page.path} onSelectTab={noop}/>
      <main className={PAGE_MAIN_CLASS}>
        {standalone?staticContent:<div className={TOOL_GRID_CLASS}><div className={toolColumnClass(page.tab)}>
          {page.tab==='not-found'?staticContent:<>
            {FISCAL_TABS.includes(page.tab) && <FiscalYearNotice tab={page.tab}/>}
            {calculatorContent&&<div id="main-calculator" className="calculator-surface"><div id="prerender-calculator" data-tab={page.tab} inert>{calculatorContent}</div></div>}
            {page.tab==='blog'&&<WorkweekTransition/>}
            {!['laborhub','blog'].includes(page.tab)&&staticContent}
          </>}
        </div><RelatedToolsPanel activeTab={page.tab}/></div>}
        <nav aria-label="Calculadoras" className="static-directory" dangerouslySetInnerHTML={{__html:'<ul>'+navigation+'</ul>'+resourceNavigation}}/>
        <noscript>Ative JavaScript para calcular e editar os valores.</noscript>
      </main><Footer setActiveTab={noop}/>
      <button className="text-xs underline py-3 bg-neutral-100 dark:bg-neutral-900 no-print">Gerenciar preferências de cookies</button>
    </div>);
  html=html.replace(/(<div id="root">)[\s\S]*?(<\/div>\s*<!-- \/prerender-root -->)/,(_match,opening,closing)=>opening+fallback+closing);
  const schema = buildStructuredData(page.tab, page.meta);
  html = html.replace(/(<meta property="og:type" content=")[^"]*("\s*\/?>)/, `$1${article ? 'article' : 'website'}$2`);
  if (page.tab !== 'not-found') html = html.replace('</head>', `<meta property="og:updated_time" content="${updated}" />${article ? `<meta property="article:modified_time" content="${CONTENT_UPDATED}" />` : ''}</head>`);
  html = html.replace('</head>', `<script id="jsonld-schema" type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script></head>`);
  const filename = page.path === '/' ? 'dist/index.html' : page.path === '/404' ? 'dist/404.html' : `dist${page.path}.html`;
  await mkdir(join(filename, '..'), { recursive: true });
  await writeFile(filename, html);
}
// Cloudflare Pages serves flat .html files at extensionless URLs. Remove the old directory-index outputs for the two Vite entries.
await rm('dist/widgets/index.html');
await writeFile('dist/embed/horas.html', await readFile('dist/embed/horas/index.html'));
await rm('dist/embed/horas/index.html');
const aliases = Object.entries(PATH_TO_TAB).filter(([path, tab]) => path !== TAB_ROUTES[tab]).map(([path, tab]) => ({ source: path, destination: TAB_ROUTES[tab], permanent: true }));
const cleanPaths = [...pages.filter(page => page.path !== '/').map(page => page.path), '/embed/horas'];
const legacyIndexRedirects = cleanPaths.flatMap(path => [{source:path+'/',destination:path,permanent:true},{source:path+'/index.html',destination:path,permanent:true}]);
const redirectRules = [...aliases, ...legacyIndexRedirects];
await writeFile('dist/_redirects', redirectRules.map(row => `${row.source} ${row.destination} 301`).join('\n')+'\n');
await writeFile('vercel.json', JSON.stringify({ redirects: redirectRules, rewrites: cleanPaths.map(path => ({ source:path, destination:path+'.html' })) }, null, 2)+'\n');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(page => `<url><loc>${page.meta.canonical}</loc><lastmod>${page.tab === 'ferias' || page.tab === 'rescisao' ? LABOR_REVIEWED : CONTENT_UPDATED}</lastmod></url>`).join('')}</urlset>`;
await writeFile('dist/sitemap.xml', sitemap);
const context = buildAIContext(documents);
await writeFile('dist/llms.txt', context.summary);
await writeFile('dist/llms-full.txt', context.full);
 // Keep checked-in public snapshots up to date whenever a build regenerates SEO/GEO output.
 // The deployed versions remain the generated dist files.
 await Promise.all([
   writeFile('public/sitemap.xml', sitemap),
   writeFile('public/llms.txt', context.summary),
   writeFile('public/llms-full.txt', context.full),
 ]);
async function list(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(entry => entry.isDirectory() ? list(join(directory, entry.name)) : [join(directory, entry.name).replace(/\\/g, '/')]));
  return nested.flat();
}
const assets = (await list('dist')).filter(file => !file.endsWith('/sw.js') && !file.endsWith('/_redirects') && !file.endsWith('/404.html')).map(file => '/' + file.slice(5));
const pagePaths = pages.map(page => page.path);
// Cache the calculator code and the most-used tools; other pages are cached on visit.
// Avoid eagerly downloading duplicate trailing-slash pages, large AI files and images.
const calculatorAssets = assets.filter(asset => asset.startsWith('/assets/') && ['.js', '.css', '.woff2', '.woff'].some(extension => asset.endsWith(extension)));
const priorityPages = ['/', '/contador-de-horas', '/horas-decimais', '/horas-e-minutos', '/somador-de-horas', '/calculadora-semanal', '/calculadora-mensal', '/banco-de-horas', '/horas-extras'];
const urls = [...new Set([...calculatorAssets, '/index.html', '/manifest.json', '/favicon.svg', ...priorityPages])];
const hash = createHash('sha256');
for (const asset of assets) hash.update(await readFile('dist' + asset));
let worker = await readFile('public/sw.js', 'utf8');
worker = worker.replace("'horas-clt-dev'", `'horas-clt-${hash.digest('hex').slice(0, 12)}'`).replace("['/', '/index.html', '/manifest.json']", JSON.stringify(urls)).replace("const PAGE_PATHS = ['/'];", `const PAGE_PATHS = ${JSON.stringify(pagePaths)};`);
await writeFile('dist/sw.js', worker);
console.log(`Pre-rendered ${pages.length} pages; versioned offline cache includes ${urls.length} resources.`);
