import test from 'node:test';
import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import ShiftCalendar from '../src/components/ShiftCalendar';
import {buildShiftCalendar,shiftCSV,shiftICS,type ShiftInput} from '../src/lib/calculations/shiftCalendar';
const input:ShiftInput={month:'2028-02',anchor:'2028-02-02',work:1,off:1,start:'19:00',end:'07:00',pause:'01:00'};
test('calendar leap month, preceding anchor, night and exports',()=>{const r=buildShiftCalendar(input);assert.equal(r.days.length,29);assert.equal(r.days[0].work,false);assert.equal(r.days[1].work,true);assert.equal(r.shifts,14);assert.equal(r.minutes,14*660);assert.equal(r.overnight,true);assert.ok(shiftCSV(input).includes('2028-02-02;Trabalho;19:00;07:00;01:00;660'));assert.ok(shiftICS(input).includes('DTSTART;VALUE=DATE:20280202'));assert.ok(shiftICS(input).includes('DTEND;VALUE=DATE:20280203'));assert.throws(()=>buildShiftCalendar({...input,pause:'12:00'}));assert.throws(()=>buildShiftCalendar({...input,work:0}));});
test('calendar renders controls and export',()=>{const html=renderToStaticMarkup(<ShiftCalendar/>);assert.ok(html.includes('Baixar calendário ICS'));assert.ok(html.includes('Primeiro dia de trabalho do ciclo'));});
