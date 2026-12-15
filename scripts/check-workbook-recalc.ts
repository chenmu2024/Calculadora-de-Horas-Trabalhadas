import assert from 'node:assert/strict';
import {buildWorkbook} from '../src/utils/workbook';
import {monthRows,workbookRows} from '../src/lib/calculations/folha';
// Test-only independent formula evaluator; no production dependency.
const qaEngine: string = 'hyperformula';
const {HyperFormula} = await import(qaEngine);
const bytes=buildWorkbook(workbookRows(monthRows('2026-12')),0);
function sheetXML(data:Uint8Array){
 const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
 const decoder=new TextDecoder();let pos=0;
 while(pos+30<=data.length&&view.getUint32(pos,true)===0x04034b50){
  const size=view.getUint32(pos+18,true),nameLen=view.getUint16(pos+26,true),extra=view.getUint16(pos+28,true);
  const name=decoder.decode(data.subarray(pos+30,pos+30+nameLen)),start=pos+30+nameLen+extra;
  if(name==='xl/worksheets/sheet1.xml')return decoder.decode(data.subarray(start,start+size));
  pos=start+size;
 }throw Error('Missing real worksheet XML');
}
const xml=sheetXML(bytes);
const unescape=(s:string)=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');
function formula(ref:string){const m=xml.match(new RegExp('<c r="'+ref+'"[^>]*><f>([^<]+)</f>'));assert.ok(m,'Missing formula '+ref);return '='+unescape(m[1]);}
const hf=HyperFormula.buildEmpty({licenseKey:'gpl-v3'});hf.addSheet('Ponto');const sheet=hf.getSheetId('Ponto')!;
const cell=(col:number,row=1)=>({sheet,row,col});
try{
 // Load the exact formula emitted by the exported blank workbook, not a separately written approximation.
 hf.setCellContents(cell(5),[[formula('F2')]]);hf.setCellContents(cell(6),[[formula('G2')]]);
 for(const [name,start,lunchStart,lunchEnd,end,expected] of [
 ['day',8,12,13,17,8],['overnight',22,2,3,7,8],['no lunch',8,null,null,17,9],['changed lunch',8,12,14,17,7],
 ] as const){
  for(const [i,v] of [start,lunchStart,lunchEnd,end].entries())hf.setCellContents(cell(i+1),[[v===null?null:v/24]]);
  const value=hf.getCellValue(cell(6));assert.equal(typeof value,'number',JSON.stringify(value));assert.ok(Math.abs(Number(value)*24-expected)<1e-8,name+' '+value);
  console.log('WORKBOOK_RECALC '+JSON.stringify({name,expectedHours:expected,actualHours:Number(value)*24}));
 }
}finally{hf.destroy();}
