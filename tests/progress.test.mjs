import test from 'node:test';
import assert from 'node:assert/strict';
import { getProgress } from '../src/lib/progress.ts';
const node = (id, type, status = 'not_started', children) => ({ id, title: id, description: '', type, status, children });

test('project progress counts unique task leaves and excludes assets, systems and milestones', () => {
  const tree = [node('system', 'system', 'not_started', [node('done', 'task', 'completed'), node('todo', 'task'), node('asset', 'asset', 'completed'), node('milestone', 'milestone')])];
  assert.deepEqual(getProgress(tree), { total: 2, completed: 1, percentage: 50 });
});

test('empty stages and zero-completion work do not show invented completion', () => {
  assert.deepEqual(getProgress([node('empty-system', 'system')]), { total: 0, completed: 0, percentage: 0 });
  assert.deepEqual(getProgress([node('task', 'task')]), { total: 1, completed: 0, percentage: 0 });
  const thirds = [node('a','task','completed'),node('b','task','completed'),node('c','task','completed'),node('d','task','not_started'),node('e','task','not_started'),node('f','task','not_started'),node('g','task','not_started')];
  assert.equal(getProgress(thirds).percentage,43);
});
