import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const dir='qa-browser';
await mkdir(dir,{recursive:true});
const origin='http://127.0.0.1:4179';
const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'4179'},stdio:['ignore','pipe','pipe']});
let browser;
const report={browser:'',pages:[],scenarios:[],failures:[]};
const routes=[...((await readFile('dist/sitemap.xml','utf8')).matchAll(/<loc>([^<]+)<\/loc>/g))].map(m=>new URL(m[1]).pathname);
const important=new Set(['/','/valor-da-hora','/adicional-noturno','/calculadora-fgts','/folha-de-ponto','/timesheet-projetos','/simulador-de-escala','/calculadora-salario-liquido','/calculadora-inss','/calculadora-irrf','/calculadora-vale-transporte','/calculadoras-trabalhistas','/calculadora-de-rescisao','/calculadora-de-ferias']);
const slug=p=>p==='/'?'home':p.slice(1).replaceAll('/','-');
const special=new Set(['/widgets','/sobre','/contato','/termos','/privacidade','/guia-clt']);
async function ready(page,path){
 const r=await page.goto(origin+path,{waitUntil:'domcontentloaded'});
 assert.equal(r?.status(),200);
 await page.locator('h1').first().waitFor({state:'visible'});
 if(path!=='/widgets')await page.locator('[data-prerender-shell]').waitFor({state:'detached'});
 if(path!=='/widgets'){
  await page.locator('button[aria-label="Abrir Menu"]').waitFor({state:'visible'});
  if(!special.has(path)&&!path.startsWith('/guia-clt/')){
   await page.locator('#main-calculator').waitFor({state:'visible'});
   await page.waitForFunction(()=>{const c=document.querySelector('#main-calculator');return c&&!c.querySelector('[aria-busy="true"]')&&!c.textContent.includes('Carregando calculadora')&&!!c.querySelector('input,button,a,select');});
  }
 }
 assert.equal(await page.locator('h1').count(),1);
 assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://calculadoradehorastrabalhadas.org'+path);
 assert.equal(new URL(page.url()).pathname,path);
 assert.equal(await page.getByText(/Não foi possível carregar/).count(),0);
}
async function scenario(name,fn){try{await fn();report.scenarios.push({name,pass:true});}catch(e){report.scenarios.push({name,pass:false,error:String(e)});report.failures.push({name,error:String(e)});}}
async function download(page,button,ext,check){const [d]=await Promise.all([page.waitForEvent('download'),button.click()]);assert.ok(d.suggestedFilename().endsWith(ext),d.suggestedFilename());const bytes=await readFile(await d.path());assert.ok(bytes.length>10);if(check)check(bytes);}
try{
 await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Preview startup timeout')),10000);server.once('error',reject);server.stdout.on('data',d=>{if(d.toString().includes('Preview ready')){clearTimeout(t);resolve();}});});
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});report.browser=browser.version();
 for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
  await scenario(name+' stable first paint with delayed JS',async()=>{
   const cold=await browser.newContext({viewport:{width,height},colorScheme:'light',serviceWorkers:'block',locale:'pt-BR'});
   try{for(const path of ['/','/calculadora-semanal','/calculadora-inss','/adicional-noturno','/valor-da-hora','/calculadora-mensal','/folha-de-ponto','/calculadora-de-ferias','/calculadora-de-rescisao','/calculadora-salario-liquido']){
    const p=await cold.newPage();let release;const gate=new Promise(resolve=>{release=resolve;});
    await p.route('**/*.js',async route=>{await gate;await route.continue().catch(()=>{});});
    await p.goto(origin+path,{waitUntil:'commit'});
    await p.locator('[data-prerender-shell] .page-title').waitFor({state:'visible'});
    await p.waitForFunction(()=>getComputedStyle(document.querySelector('.page-shell')).boxSizing==='border-box'&&getComputedStyle(document.querySelector('.calculator-surface')).borderTopLeftRadius!=='0px');
    const measure=()=>p.evaluate(()=>{const get=s=>{const r=document.querySelector(s)?.getBoundingClientRect();return r?{x:r.x,y:r.y,w:r.width,h:r.height}:null;};return {header:get('.app-header'),title:get('.page-title'),card:get('#main-calculator'),scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth};});
    const before=await measure();await p.screenshot({path:dir+'/'+name+'-'+slug(path)+'-before-js.png',animations:'disabled',timeout:8000});
    release();
    await p.locator('[data-prerender-shell]').waitFor({state:'detached'});
    await p.waitForFunction(()=>{const c=document.querySelector('#main-calculator');return c&&!c.querySelector('[aria-busy=true]')&&!c.textContent.includes('Carregando calculadora')&&!!c.querySelector('input');});
    const after=await measure();await p.screenshot({path:dir+'/'+name+'-'+slug(path)+'-after-js.png',animations:'disabled'});
    console.log('FIRST_PAINT '+JSON.stringify({name,path,before,after}));
    assert.ok(before.scroll<=before.viewport+2&&after.scroll<=after.viewport+2,'horizontal overflow');
    for(const key of ['header','title','card'])for(const axis of ['x','y','w'])assert.ok(before[key]&&after[key]&&Math.abs(before[key][axis]-after[key][axis])<=3,key+' '+axis+' changed '+JSON.stringify({before,after}));
    await p.close();
   }}finally{await cold.close();}
  });
  const ctx=await browser.newContext({viewport:{width,height},acceptDownloads:true,serviceWorkers:'block',locale:'pt-BR'});
  const page=await ctx.newPage();page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(20000);let errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept().catch(()=>{}));
  for(const path of routes){
   errors=[];
   try{
    await ready(page,path);
    const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,h1:document.querySelector('h1')?.textContent,firstInputBottom:document.querySelector('#main-calculator input:not([type=hidden])')?.getBoundingClientRect().bottom??null}));
    assert.ok(layout.scroll<=layout.width+2,'Horizontal page overflow '+JSON.stringify(layout));
    assert.deepEqual(errors,[]);
    if(path==='/'){await page.screenshot({path:dir+'/'+name+'-home-first-visit.png',animations:'disabled'});const consent=page.getByRole('button',{name:'Apenas Essenciais',exact:true});if(await consent.isVisible()){const banner=await page.getByRole('region',{name:'Preferências de privacidade'}).boundingBox();assert.ok(banner&&banner.height<height*.35,'privacy banner must remain compact');await consent.click();}}
    if(name==='mobile'&&['/valor-da-hora','/adicional-noturno'].includes(path)){const input=page.locator(path==='/valor-da-hora'?'#hourlyrate-salary':'#nighthours-salary');await input.waitFor({state:'visible'});const bounds=await input.boundingBox();assert.ok(bounds&&bounds.y>=0&&bounds.y+bounds.height<=height,'primary salary input must fit first viewport');}
    if(important.has(path))await page.screenshot({path:dir+'/'+name+'-'+slug(path)+'.png',animations:'disabled'});
    report.pages.push({viewport:name,path,pass:true,...layout});
   }catch(e){report.pages.push({viewport:name,path,pass:false,error:String(e)});report.failures.push({viewport:name,path,error:String(e)});await page.screenshot({path:dir+'/'+name+'-'+slug(path)+'-failure.png'}).catch(()=>{});}
  }
  await scenario(name+' menu search, outside click and escape',async()=>{await ready(page,'/');const button=page.getByRole('button',{name:'Abrir Menu',exact:true});await button.click();const menu=page.locator('#tool-menu');await menu.waitFor();await menu.getByLabel('Buscar calculadoras').fill('ferias');assert.equal(await menu.locator('section a').count(),1);await page.screenshot({path:dir+'/'+name+'-menu-search.png'});await page.keyboard.press('Escape');await menu.waitFor({state:'hidden'});assert.equal(await button.evaluate(el=>document.activeElement===el),true);await button.click();const backdrop=page.getByRole('button',{name:'Fechar menu ao clicar fora',exact:true});await backdrop.waitFor();const box=await menu.boundingBox();const vp=page.viewportSize();assert.ok(box&&vp&&box.y+box.height<vp.height-10,'menu leaves dismiss area');await page.mouse.click(Math.floor(vp.width/2),vp.height-10);await menu.waitFor({state:'hidden'});if(name==='desktop'){await page.getByRole('button',{name:'Horas e tempo',exact:true}).click();assert.equal(await menu.locator('section a').count(),7);await page.getByRole('button',{name:'Jornada e ponto',exact:true}).click();assert.equal(await menu.locator('section a').count(),8);assert.equal(await page.locator('button.nav-category[aria-expanded=true]').count(),1);await page.screenshot({path:dir+'/desktop-category.png'});await page.keyboard.press('Escape');}});
  if(name==='mobile')await scenario('mobile menu links all 31 calculators',async()=>{await ready(page,'/');await page.getByRole('button',{name:'Abrir Menu'}).click();const menu=page.locator('#tool-menu');await menu.waitFor();assert.equal(await menu.locator('section a').count(),31);await menu.getByRole('link',{name:'Folha de ponto',exact:true}).click();await page.waitForURL('**/folha-de-ponto');await page.locator('#main-calculator').getByRole('button',{name:'Salvar neste navegador',exact:true}).waitFor();});
  await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true,serviceWorkers:'block',locale:'pt-BR'});
 const p=await ctx.newPage();p.setDefaultTimeout(12000);p.on('dialog',d=>d.accept().catch(()=>{}));const tool=()=>p.locator('#main-calculator');
 await scenario('FGTS rates and CSV',async()=>{await ready(p,'/calculadora-fgts');await tool().locator('select').first().selectOption('aprendiz');await tool().getByText(/720,00/).first().waitFor();await tool().locator('select').first().selectOption('domestico');await tool().getByText(/1\.152,00/).first().waitFor();await download(p,tool().getByRole('button',{name:'Exportar CSV',exact:true}),'.csv',b=>assert.ok(b.toString().includes('Depositos estimados')));});
 await scenario('monthly sheet input, save, reload, restore and real XLSX',async()=>{await ready(p,'/folha-de-ponto');const month=tool().locator('input[type=month]');await month.fill('2026-12');await tool().getByLabel('Entrada 2026-12-01',{exact:true}).fill('08:00');await tool().getByLabel('Saída intervalo 2026-12-01',{exact:true}).fill('12:00');await tool().getByLabel('Retorno 2026-12-01',{exact:true}).fill('13:00');await tool().getByLabel('Saída 2026-12-01',{exact:true}).fill('17:00');await tool().getByRole('button',{name:'Salvar neste navegador',exact:true}).click();await tool().getByText('Salvo neste navegador.',{exact:true}).waitFor();await p.reload();await tool().locator('input[type=month]').fill('2026-12');await tool().getByRole('button',{name:'Restaurar salvo',exact:true}).click();assert.equal(await tool().getByLabel('Entrada 2026-12-01',{exact:true}).inputValue(),'08:00');await download(p,tool().getByRole('button',{name:'Baixar Excel',exact:true}),'.xlsx',b=>assert.equal(b.subarray(0,2).toString(),'PK'));await download(p,tool().getByRole('button',{name:'Backup JSON',exact:true}),'.json',b=>assert.equal(JSON.parse(b.toString()).rows[0].start,'08:00'));});
 await scenario('project record, persistence and CSV',async()=>{await ready(p,'/timesheet-projetos');await tool().getByLabel('Projeto',{exact:true}).fill('QA projeto');await tool().getByLabel('Tarifa R$/h',{exact:true}).fill('80');await tool().getByRole('button',{name:'Adicionar registro',exact:true}).click();await tool().getByText('Registro salvo neste navegador.',{exact:true}).waitFor();await p.reload();await tool().getByRole('heading',{name:'Registros (1)',exact:true}).waitFor();await download(p,tool().getByRole('button',{name:'Exportar CSV do período',exact:true}),'.csv',b=>assert.ok(b.toString().includes('QA projeto')));});
 await scenario('shift calendar exports ICS',async()=>{await ready(p,'/simulador-de-escala');await tool().locator('select').first().selectOption('12x36');await download(p,tool().getByRole('button',{name:'Baixar calendário ICS',exact:true}),'.ics',b=>assert.ok(b.toString().includes('BEGIN:VEVENT')));});
 await scenario('monthly draft recovery, month switch and full export',async()=>{await ready(p,'/folha-de-ponto');await tool().locator('input[type=month]').fill('2026-11');await tool().getByLabel('Funcionário (opcional)').fill('Maria');await tool().getByLabel('Empresa (opcional)').fill('=1+1');await tool().getByLabel('Entrada 2026-11-01',{exact:true}).fill('08:00');assert.equal(await tool().getByRole('button',{name:'Baixar Excel',exact:true}).isDisabled(),true);await download(p,tool().getByRole('button',{name:'Backup JSON',exact:true}),'.json',b=>assert.equal(JSON.parse(b.toString()).rows[0].start,'08:00'));await tool().locator('input[type=month]').fill('2026-10');await tool().locator('input[type=month]').fill('2026-11');assert.equal(await tool().getByLabel('Entrada 2026-11-01',{exact:true}).inputValue(),'08:00');await ready(p,'/');await ready(p,'/folha-de-ponto');await tool().locator('input[type=month]').fill('2026-11');assert.equal(await tool().getByLabel('Funcionário (opcional)').inputValue(),'Maria');await tool().getByLabel('Saída intervalo 2026-11-01',{exact:true}).fill('12:00');await tool().getByLabel('Retorno 2026-11-01',{exact:true}).fill('13:00');await tool().getByLabel('Saída 2026-11-01',{exact:true}).fill('17:00');await download(p,tool().getByRole('button',{name:'Baixar CSV',exact:true}),'.csv',b=>{const s=b.toString();assert.ok(s.includes('Saldo (horas decimais)')&&s.includes('Maria')&&s.includes("'=1+1"));});await download(p,tool().getByRole('button',{name:'Baixar Excel',exact:true}),'.xlsx',b=>{const s=b.toString();assert.ok(s.includes('Maria')&&s.includes('r="T2"')&&s.includes('IF(AND(ISNUMBER(C3),ISNUMBER(D3)),MOD(D3-C3+1,1),0)'));});});
 await scenario('weekly target narrow screens and 42-hour selection',async()=>{for(const width of [320,390]){await p.setViewportSize({width,height:844});await ready(p,'/calculadora-semanal');await tool().getByRole('button',{name:'42 Horas',exact:true}).click();assert.equal(await tool().getByLabel('Carga horária semanal em horas').inputValue(),'42:00');await tool().getByLabel('Carga horária semanal em horas').fill('41:30');assert.equal(await tool().getByLabel('Carga horária semanal em horas').inputValue(),'41:30');const size=await p.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(size.scroll<=size.width+2,JSON.stringify(size));await p.screenshot({path:dir+'/weekly-'+width+'.png',animations:'disabled'});}});
 await ctx.close();
}finally{
 await browser?.close();server.kill();
 await writeFile(dir+'/report.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({browser:report.browser,pages:report.pages.length,passed:report.pages.filter(p=>p.pass).length,scenarios:report.scenarios,failures:report.failures},null,2));
}
assert.equal(report.failures.length,0,'Browser acceptance failures; inspect report and screenshots.');
