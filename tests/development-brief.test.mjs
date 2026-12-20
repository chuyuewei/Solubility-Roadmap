import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDevelopmentBrief } from '../src/lib/development-brief.ts';
const index={byId:new Map([['STG-A',{id:'STG-A',title:'Gameplay',status:'in_progress'}],['SYS-A',{id:'SYS-A',title:'Door System',status:'not_started'}],['TASK-A',{id:'TASK-A',title:'检查门禁',status:'completed'}]]),parentById:new Map([['SYS-A','STG-A'],['TASK-A','SYS-A']]),relationships:{incomingById:new Map()}};
test('formats existing Chinese content, ancestor path and completed direct subtasks',()=>{
 const result=formatDevelopmentBrief({...index.byId.get('SYS-A'),type:'system',description:'中文说明\r\nsecond line',children:[index.byId.get('TASK-A')]},index);
 assert.match(result,/Gameplay > Door System/); assert.match(result,/中文说明\nsecond line/); assert.match(result,/- \[x\] 检查门禁 — TASK-A/); assert.doesNotMatch(result,/undefined/);
});
test('omits empty optional groups and safely ignores malformed resource URLs',()=>{
 const result=formatDevelopmentBrief({id:'T',title:'A [title]',type:'task',status:'not_started',description:'',resources:[{title:'bad',url:'javascript:alert(1)'}]}, {byId:new Map([['T',{id:'T',title:'A',status:'not_started'}]]),parentById:new Map(),relationships:{incomingById:new Map()}});
 assert.doesNotMatch(result,/javascript:|## Objectives|## Resources/);
});
test('asset brief includes only recorded technical and source facts',()=>{
 const result=formatDevelopmentBrief({id:'AST-X',title:'Sample Audio',type:'asset',status:'not_started',description:'',asset:{category:'Sound Effect',productionMethod:'manual',technical:{duration:'2.1s',channels:'Mono'},sources:[{platform:'External',licenseStatus:'unverified',url:'javascript:bad'}]}}, {byId:new Map([['AST-X',{id:'AST-X',title:'Sample Audio',status:'not_started'}]]),parentById:new Map(),relationships:{incomingById:new Map()}});
 assert.match(result,/Asset Development Brief/); assert.match(result,/License Status: unverified/); assert.match(result,/Duration: 2.1s/); assert.doesNotMatch(result,/javascript:/);
});
