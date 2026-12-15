import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {firefox,webkit} from 'playwright';
const dir='qa-cross-browser';
await mkdir(dir,{recursive:true});
const origin='http://127.0.0.1:4181';
const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'4181'},stdio:['ignore','pipe','pipe']});
const report={pages:[],scenarios:[],failures:[]};
const routes=['/','/calculadora-semanal','/calculadora-inss','/valor-da-hora','/adicional-noturno','/folha-de-ponto','/calculadora-de-rescisao','/calculadoras-trabalhistas'];
async function ready(page,path){
 const r=await page.goto(origin+path,{waitUntil:'domcontentloaded'});
 assert.equal(r?.status(),200);
 await page.locator('[data-prerender-shell]').waitFor({state:'detached'});
 await page.locator('h1').waitFor({state:'visible'});
 await page.locator('#main-calculator').waitFor({state:'visible'});
 await page.waitForFunction(()=>{const c=document.querySelector('#main-calculator');return c&&!c.querySelector('[aria-busy="true"]')&&!c.textContent.includes('Carregando calculadora')&&!!c.querySelector('input,button,a,select');});
 assert.equal(await page.locator('h1').count(),1);
 assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://calculadoradehorastrabalhadas.org'+path);
}
async function scenario(engine,viewport,name,fn){try{await fn();report.scenarios.push({engine,viewport,name,pass:true});}catch(e){report.scenarios.push({engine,viewport,name,pass:false});report.failures.push({engine,viewport,name,error:String(e)});}}
try{
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Preview startup timeout')),10000);server.once('error',reject);server.stdout.on('data',d=>{if(d.toString().includes('Preview ready')){clearTimeout(timer);resolve();}});});
 for(const [engine,type] of [['firefox',firefox],['webkit',webkit]]){
  const browser=await type.launch({headless:true});
  try{
   console.log('BROWSER '+engine+' '+browser.version());
   for(const [viewport,width,height] of [['desktop',1440,900],['mobile',390,844]]){
    const ctx=await browser.newContext({viewport:{width,height},colorScheme:'light',locale:'pt-BR',serviceWorkers:'block',acceptDownloads:true});
    try{
     const page=await ctx.newPage();page.setDefaultTimeout(12000);page.on('dialog',d=>d.accept().catch(()=>{}));let errors=[];page.on('pageerror',e=>errors.push(String(e)));
     for(const path of routes){
      errors=[];
      try{
       await ready(page,path);
       const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
       if(layout.scroll>layout.width+2){
        const diagnosis=await page.evaluate(()=>{
         const root=document.documentElement,width=root.clientWidth;
         const describe=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className.slice(0,200):'',text:(e.innerText||e.textContent||'').trim().slice(0,100),left:Math.round(r.left*100)/100,right:Math.round(r.right*100)/100,client:e.clientWidth,scroll:e.scrollWidth,display:c.display,overflow:c.overflowX,min:c.minWidth,white:c.whiteSpace};};
         const all=[...document.body.querySelectorAll('*')].filter(e=>e.getClientRects().length&&!(e instanceof SVGElement));
         const boxes=all.filter(e=>e.getBoundingClientRect().right>width+2).map(describe).slice(0,45);
         const internal=all.filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX==='visible').map(describe).slice(0,45);
         const text=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
         for(let n=walker.nextNode();n;n=walker.nextNode()){if(!n.textContent.trim()||!n.parentElement?.getClientRects().length)continue;const range=document.createRange();range.selectNodeContents(n);const rect=range.getBoundingClientRect();if(rect.right>width+2){text.push({parent:describe(n.parentElement),right:rect.right,value:n.textContent.trim().slice(0,140)});if(text.length>=25)break;}}
         const probes=[];let parent=document.body;
         // Temporarily remove one subtree at a time, restore its exact style immediately.
         for(let depth=0;depth<12;depth++){let candidate=null;const initial=root.scrollWidth;for(const e of parent.children){if(!e.getClientRects().length||!(e instanceof HTMLElement))continue;const prev=e.style.getPropertyValue('display'),priority=e.style.getPropertyPriority('display');e.style.setProperty('display','none','important');const hidden=root.scrollWidth;if(prev)e.style.setProperty('display',prev,priority);else e.style.removeProperty('display');if(hidden<initial){probes.push({depth,hidden,element:describe(e)});if(!candidate||hidden<candidate.hidden)candidate={e,hidden};}}if(!candidate)break;parent=candidate.e;}
         return {width,scroll:root.scrollWidth,boxes,internal,text,probes};
        });
        console.log('OVERFLOW_DIAGNOSTIC '+JSON.stringify({engine,viewport,path,...diagnosis}));
        await page.screenshot({path:dir+'/'+engine+'-'+viewport+'-overflow-'+path.slice(1)+'.png',fullPage:true,animations:'disabled'});
       }
       assert.ok(layout.scroll<=layout.width+2,JSON.stringify(layout));
       assert.deepEqual(errors,[]);
       const cookie=page.getByRole('button',{name:'Apenas Essenciais',exact:true});if(await cookie.isVisible())await cookie.click();
       report.pages.push({engine,viewport,path,pass:true,...layout});
       if(path==='/'||path==='/folha-de-ponto')await page.screenshot({path:dir+'/'+engine+'-'+viewport+'-'+(path==='/'?'home':'folha')+'.png',animations:'disabled'});
      }catch(e){report.pages.push({engine,viewport,path,pass:false});report.failures.push({engine,viewport,path,error:String(e)});}
     }
     await scenario(engine,viewport,'menu search',async()=>{await ready(page,'/');await page.getByRole('button',{name:'Abrir Menu',exact:true}).click();const menu=page.locator('#tool-menu');await menu.getByLabel('Buscar calculadoras').fill('ferias');assert.equal(await menu.locator('section a').count(),1);await page.keyboard.press('Escape');await menu.waitFor({state:'hidden'});});
     await scenario(engine,viewport,'weekly target selection',async()=>{await ready(page,'/calculadora-semanal');await page.getByRole('button',{name:'42 Horas',exact:true}).click();assert.equal(await page.getByLabel('Carga horária semanal em horas').inputValue(),'42:00');});
     await scenario(engine,viewport,'draft and CSV',async()=>{await ready(page,'/folha-de-ponto');const tool=page.locator('#main-calculator');await tool.locator('input[type=month]').fill('2026-11');await tool.getByLabel('Funcionário (opcional)').fill('QA');await tool.getByLabel('Entrada 2026-11-01',{exact:true}).fill('08:00');assert.equal(await tool.getByRole('button',{name:'Baixar CSV',exact:true}).isDisabled(),true);await ready(page,'/');await ready(page,'/folha-de-ponto');await tool.locator('input[type=month]').fill('2026-11');assert.equal(await tool.getByLabel('Entrada 2026-11-01',{exact:true}).inputValue(),'08:00');await tool.getByLabel('Saída intervalo 2026-11-01',{exact:true}).fill('12:00');await tool.getByLabel('Retorno 2026-11-01',{exact:true}).fill('13:00');await tool.getByLabel('Saída 2026-11-01',{exact:true}).fill('17:00');const [d]=await Promise.all([page.waitForEvent('download'),tool.getByRole('button',{name:'Baixar CSV',exact:true}).click()]);assert.ok(d.suggestedFilename().endsWith('.csv'));});
     await scenario(engine,viewport,'termination form responsive constraints',async()=>{await ready(page,'/calculadora-de-rescisao');const original=page.viewportSize();try{for(const w of (viewport==='mobile'?[390,320]:[1440])){await page.setViewportSize({width:w,height});for(const mode of ['sem_justa_causa','pedido_demissao','acordo_mutuo']){await page.locator('#rescisao-tipo-desligamento').selectOption(mode);if(mode==='pedido_demissao')await page.locator('#rescisao-tipo-aviso').selectOption('nao_cumprido');const layout=await page.evaluate(()=>{const width=document.documentElement.clientWidth;return {width,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('#main-calculator input,#main-calculator select,#main-calculator label')].map(e=>({tag:e.tagName,id:e.id,text:e.getAttribute('aria-label'),left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right})).filter(r=>r.right>width+2||r.left< -2)};});console.log('TERMINATION_LAYOUT '+JSON.stringify({engine,viewport,mode,...layout}));assert.ok(layout.scroll<=layout.width+2,JSON.stringify(layout));assert.deepEqual(layout.offenders,[]);}}}finally{await page.setViewportSize(original);}});
     await scenario(engine,viewport,'initial shell geometry',async()=>{const p=await ctx.newPage();let release;const gate=new Promise(r=>{release=r;});let held=0;try{await p.route('**/*.js',async r=>{held++;await gate;await r.continue().catch(()=>{});});await p.goto(origin+'/',{waitUntil:'commit'});await p.locator('[data-prerender-shell] .page-title').waitFor({state:'visible'});await p.waitForFunction(()=>getComputedStyle(document.querySelector('.calculator-surface')).borderTopLeftRadius!=='0px');const measure=()=>p.evaluate(()=>['.app-header','.page-title','#main-calculator'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y,r.width];}));const before=await measure();assert.ok(held>0,'script delayed');release();await p.locator('[data-prerender-shell]').waitFor({state:'detached'});await p.waitForFunction(()=>!!document.querySelector('#main-calculator input'));const after=await measure();for(let i=0;i<before.length;i++)for(let j=0;j<3;j++)assert.ok(Math.abs(before[i][j]-after[i][j])<=3,JSON.stringify({before,after}));console.log('FIRST_PAINT '+JSON.stringify({engine,viewport,before,after}));}finally{release();await p.close();}});
    }finally{await ctx.close();}
   }
  }finally{await browser.close();}
 }
}finally{server.kill();await writeFile(dir+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify({pages:report.pages.length,passed:report.pages.filter(p=>p.pass).length,scenarios:report.scenarios,failures:report.failures},null,2));}
assert.equal(report.failures.length,0,'Extended browser failures');
