import test from 'node:test';
import assert from 'node:assert/strict';
import { branchExpansionCore, collectBranchIds, collectExpandableIds, expansionAtDepth, localProgress } from '../src/lib/structural-navigation-core.ts';

const node = (id, type = 'system', status = 'not_started', children = []) => ({ id, type, status, children });

test('expansion depth is relative to supplied root and never mutates source tree', () => {
  const tree = node('stage', 'stage', 'not_started', [node('system', 'system', 'not_started', [node('task-a', 'task', 'completed'), node('sub', 'system', 'not_started', [node('task-b', 'task')])])]);
  assert.deepEqual([...expansionAtDepth(0, [tree])], []);
  assert.deepEqual([...expansionAtDepth(1, [tree])], ['stage']);
  assert.deepEqual([...expansionAtDepth(2, [tree])], ['stage', 'system']);
  assert.deepEqual([...expansionAtDepth(3, [tree])], ['stage', 'system', 'sub']);
  assert.deepEqual([...collectExpandableIds(tree)].sort(), ['stage', 'sub', 'system']);
  assert.deepEqual([...collectBranchIds(tree)].sort(), ['stage', 'sub', 'system', 'task-a', 'task-b']);
  assert.deepEqual(tree.children.map((child) => child.id), ['system']);
});

test('branch expansion operations target only structural IDs', () => {
  const leaf = node('leaf', 'task');
  const child = node('child', 'system', 'not_started', [leaf]);
  const branch = node('branch', 'system', 'not_started', [child, node('sibling', 'task')]);
  const initial = new Set(['unrelated']);
  assert.deepEqual([...branchExpansionCore(initial, branch, 'expand-children')].sort(), ['branch', 'unrelated']);
  assert.deepEqual([...branchExpansionCore(new Set(), branch, 'expand-all')].sort(), ['branch', 'child']);
  const expanded = new Set(['stage', 'branch', 'child', 'unrelated']);
  assert.deepEqual([...branchExpansionCore(expanded, branch, 'collapse')].sort(), ['stage', 'unrelated']);
  assert.deepEqual([...branchExpansionCore(expanded, branch, 'collapse-others', ['stage'])].sort(), ['branch', 'child', 'stage']);
});

test('local progress counts unique recursive task leaves only, excluding assets and links', () => {
  const branch = node('door', 'system', 'not_started', [
    node('completed-task', 'task', 'completed'),
    node('asset', 'asset', 'completed'),
    node('nested', 'system', 'not_started', [node('pending-task', 'task', 'in_progress'), node('milestone', 'milestone', 'completed')]),
  ]);
  assert.deepEqual(localProgress(branch), { completed: 1, total: 2, percentage: 50 });
  assert.deepEqual(localProgress(node('empty', 'system')), { completed: 0, total: 0, percentage: 0 });
});
