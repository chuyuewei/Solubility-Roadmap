import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRelationshipIndex } from '../src/lib/relationship-index.ts';
import { analyzeReadiness } from '../src/lib/readiness.ts';
const item = (id, extra = {}) => ({ id, title: id, description: '', type: 'task', status: 'not_started', ...extra });

test('normalizes required references to prerequisite → dependent and derives reverse lookups once', () => {
  const index = buildRelationshipIndex([item('framework'), item('door', { dependencies: ['framework', 'framework'] })]);
  assert.deepEqual(index.relationships.filter(r => r.type === 'required').map(r => [r.source, r.target]), [['framework', 'door']]);
  assert.equal(index.outgoingById.get('framework')[0].target, 'door');
  assert.equal(index.invalidReferences.some(r => r.reason === 'duplicate'), true);
});

test('soft prerequisites, asset references, integrations, related links and milestone scope stay semantically separate', () => {
  const index = buildRelationshipIndex([
    item('door', { recommendedDependencies: ['research'], assetIds: ['reader'], integrationIds: ['power'], relatedIds: ['checkpoint'] }),
    item('research'), item('reader', { type: 'asset' }), item('power'), item('checkpoint'), item('prototype', { type: 'milestone', scopeIds: ['door'] }),
  ]);
  const byType = type => index.relationships.filter(r => r.type === type);
  assert.deepEqual(byType('recommended').map(r => [r.source, r.target]), [['research', 'door']]);
  assert.deepEqual(byType('asset').map(r => [r.source, r.target]), [['reader', 'door']]);
  assert.equal(byType('integration')[0].directed, false);
  assert.equal(byType('related')[0].directed, false);
  assert.deepEqual(byType('milestoneScope').map(r => [r.source, r.target]), [['door', 'prototype']]);
  assert.deepEqual(index.cycles, []);
});

test('detailed asset usage creates one derived relationship per consumer and asset', () => {
  const index = buildRelationshipIndex([item('door', { assetIds: ['reader'], assetUsages: [{ id: 'entry', assetId: 'reader' }, { id: 'exit', assetId: 'reader' }] }), item('reader', { type: 'asset' })]);
  assert.equal(index.relationships.filter(r => r.type === 'asset').length, 1);
});

test('replacement is original → replacement; invalid and self refs are retained diagnostically without throwing', () => {
  const index = buildRelationshipIndex([item('old', { type: 'asset' }), item('new', { type: 'asset', replacesId: 'old' }), item('x', { dependencies: ['ghost', 'x'] })]);
  assert.deepEqual(index.relationships.filter(r => r.type === 'replacement').map(r => [r.source, r.target]), [['old', 'new']]);
  assert.ok(index.invalidReferences.some(r => r.reason === 'missing' && r.targetId === 'ghost'));
  assert.ok(index.invalidReferences.some(r => r.reason === 'self' && r.targetId === 'x'));
});

test('only required dependency cycles are diagnosed; undirected integrations do not block', () => {
  const index = buildRelationshipIndex([item('a', { dependencies: ['b'], integrationIds: ['b'] }), item('b', { dependencies: ['a'], integrationIds: ['a'] }), item('c')]);
  assert.deepEqual(index.cycles, [['a', 'b']]);
  assert.equal(index.relationships.filter(r => r.type === 'integration').length, 1);
});

test('required cycle reports only cycle members and long dependency chains are stack-safe', () => {
  const cyc = buildRelationshipIndex([item('a', { dependencies: ['b'] }), item('b', { dependencies: ['a'] }), item('downstream', { dependencies: ['a'] })]);
  assert.deepEqual(cyc.cycles, [['a', 'b']]);
  const chain = Array.from({ length: 1200 }, (_, i) => item(`n${i}`, i ? { dependencies: [`n${i - 1}`] } : {}));
  const index = buildRelationshipIndex(chain);
  assert.equal(index.relationships.length, 1199);
  assert.deepEqual(index.cycles, []);
});

test('same endpoint pair may carry separate types and undirected integrations index both directions once', () => {
  const index = buildRelationshipIndex([item('system', { dependencies: ['framework'], assetIds: ['framework'], integrationIds: ['partner'] }), item('framework'), item('partner')]);
  assert.equal(index.relationships.filter(r => r.source === 'framework' && r.target === 'system').length, 2);
  const other = (id, relation) => relation.source === id ? relation.target : relation.source;
  assert.equal(index.outgoingById.get('system').some(r => r.type === 'integration' && other('system', r) === 'partner'), true);
  assert.equal(index.outgoingById.get('partner').some(r => r.type === 'integration' && other('partner', r) === 'system'), true);
});

test('shared readiness selector distinguishes completed prerequisites and empty requirement sets', () => {
  const result = analyzeReadiness([item('done', { status: 'completed' }), item('todo'), item('waiting', { dependencies: ['done', 'todo'] }), item('ready')]);
  assert.equal(result.records.get('waiting').state, 'waiting');
  assert.deepEqual(result.records.get('waiting').unresolvedIds, ['todo']);
  assert.equal(result.records.get('ready').state, 'ready');
});
