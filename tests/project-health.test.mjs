import test from 'node:test';
import assert from 'node:assert/strict';
import { preflightRoadmap, analyzeProjectHealth, HEALTH_RULES, formatHealthIssue } from '../src/lib/project-health.ts';
const node=(id,title='Node',children=[])=>({id,title,type:'task',status:'not_started',description:'fixture',children});
test('raw preflight retains both duplicate ID definitions and locates malformed records without recursion',()=>{
 const roots=[{id:'DUP',title:'First',type:'system',status:'not_started',children:[]},{id:'DUP',title:'Second',type:'system',status:'not_started',children:[]},{title:'',type:'task',status:'not_started',children:[]},{id:'BAD',title:'Bad',type:'task',status:'not_started',children:{}}];
 const issues=preflightRoadmap(roots);const duplicate=issues.find(issue=>issue.code==='STR_DUPLICATE_ID');assert.ok(duplicate);assert.equal(duplicate.evidence.length,2);assert.match(duplicate.dataLocation,/roadmap\[0\].*roadmap\[1\]/);assert.ok(issues.some(issue=>issue.code==='STR_INVALID_NODE'));assert.ok(issues.some(issue=>issue.code==='STR_INVALID_CHILDREN'));
});
test('same health analysis is deterministic and adapts Required readiness issues once',()=>{
 const first=analyzeProjectHealth(),second=analyzeProjectHealth();assert.deepEqual(first.issues.map(x=>x.id),second.issues.map(x=>x.id));assert.equal(new Set(first.issues.map(x=>x.id)).size,first.issues.length);assert.ok(first.rules.length>=12);const missing=first.issues.filter(x=>x.code==='DEP_REQUIRED_INVALID_TARGET');assert.equal(missing.length,2);assert.ok(missing.every(x=>x.primaryNodeId&&x.evidence.length));assert.match(formatHealthIssue(missing[0]),/Suggested Actions/);
});
