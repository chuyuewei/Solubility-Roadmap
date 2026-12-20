import test from 'node:test';
import assert from 'node:assert/strict';
import {buildNodeHash,createNavigationHistory,moveHistory,parseNodeHash,pushNavigationEntry,saveCurrentSnapshot} from '../src/lib/navigation.ts';
const entry=(nodeId,tab='overview')=>({entryId:`${nodeId}-${tab}`,target:{nodeId,tab},snapshot:null,source:'canvas',createdAt:1});
test('canonical links accept legacy node hashes and legal tabs only',()=>{
 assert.deepEqual(parseNodeHash('#node=stage-01'),{status:'valid',target:{nodeId:'stage-01',tab:'overview'},canonicalHash:'#node=stage-01'});
 assert.equal(parseNodeHash('#node=stage-01&tab=tasks').status,'valid');
 for(const hash of ['#node=unknown%20node','#node=x&tab=evil','#node=x&node=y','#tab=tasks','#node=x&record=abc'])assert.equal(parseNodeHash(hash).status,'invalid');
 assert.equal(buildNodeHash({nodeId:'x',tab:'overview'}),'#node=x');
});
test('workspace snapshots are attached to the departing entry and survive bounded Back/Forward moves',()=>{let h=pushNavigationEntry(createNavigationHistory(),entry('a'));h=saveCurrentSnapshot(h,{selectedNodeId:'a',expandedNodeIds:['stage']});h=pushNavigationEntry(h,entry('b','tasks'));h=saveCurrentSnapshot(h,{selectedNodeId:'b',inspectorTab:'tasks'});const back=moveHistory(h,-1);assert.equal(back.entry.target.nodeId,'a');assert.deepEqual(back.entry.snapshot,{selectedNodeId:'a',expandedNodeIds:['stage']});const forward=moveHistory(back.history,1);assert.equal(forward.entry.target.nodeId,'b');assert.deepEqual(forward.entry.snapshot,{selectedNodeId:'b',inspectorTab:'tasks'});});
test('bounded back-forward history truncates forward branches and suppresses consecutive duplicate contexts',()=>{
 let h=createNavigationHistory();h=pushNavigationEntry(h,entry('a'));h=pushNavigationEntry(h,entry('b','tasks'));h=pushNavigationEntry(h,entry('c'));h=moveHistory(h,-1).history;h=pushNavigationEntry(h,entry('d'));
 assert.deepEqual(h.entries.map(e=>e.target.nodeId),['a','b','d']);assert.equal(moveHistory(h,1).entry,null);
 const duplicate=pushNavigationEntry(h,entry('d'));assert.equal(duplicate.entries.length,3);
 let bounded=createNavigationHistory();for(let i=0;i<50;i++)bounded=pushNavigationEntry(bounded,entry(`n${i}`),4);assert.equal(bounded.entries.length,4);assert.equal(bounded.entries[0].target.nodeId,'n46');
});
