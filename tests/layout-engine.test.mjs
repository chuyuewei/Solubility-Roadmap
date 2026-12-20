import test from 'node:test';
import assert from 'node:assert/strict';
import { createDependencyRelations, layoutRoadmapTree } from '../src/lib/layout-engine.ts';

const S = { nodeWidth: 288, nodeHeight: 148, mainGap: 96, branchGap: 88, siblingGap: 42, horizontalGap: 112, axisX: 0 };
const task = (id, children = []) => ({ id, children });
const expandedFor = (root) => {
  const ids = new Set();
  const visit = (node) => { if (node.children?.length) { ids.add(node.id); node.children.forEach(visit); } };
  visit(root);
  return ids;
};
const flatten = (roots) => roots.flatMap((node) => [node, ...flatten(node.children ?? [])]);
const assertValid = (roots, expanded = expandedFor({ id: 'ROOT', children: roots }), spacing = S) => {
  const out = layoutRoadmapTree(roots, expanded, spacing);
  const expected = roots.flatMap((root) => [root, ...flatten((expanded.has(root.id) ? root.children : []) ?? [])]);
  assert.equal(out.positions.size, expected.length, 'every visible node has a coordinate and no hidden node does');
  assert.equal(new Set([...out.positions.keys()]).size, out.positions.size, 'visible IDs are unique');
  for (const [id, p] of out.positions) {
    const size = out.sizes.get(id);
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), `${id} has finite coordinates`);
    assert.ok(p.x >= out.bounds.x && p.y >= out.bounds.y, `${id} begins within reported bounds`);
    assert.ok(p.x + size.width <= out.bounds.x + out.bounds.width && p.y + size.height <= out.bounds.y + out.bounds.height, `${id} ends within reported bounds`);
  }
  const entries = [...out.positions.entries()];
  for (let i = 0; i < entries.length; i++) for (let j = i + 1; j < entries.length; j++) {
    const [a, pa] = entries[i]; const [b, pb] = entries[j];
    const sa = out.sizes.get(a), sb = out.sizes.get(b);
    const overlap = pa.x < pb.x + sb.width && pa.x + sa.width > pb.x && pa.y < pb.y + sb.height && pa.y + sa.height > pb.y;
    assert.equal(overlap, false, `node rectangles overlap: ${a} / ${b}`);
  }
  for (const edge of out.edges) {
    assert.ok(out.positions.has(edge.source), `edge source ${edge.source} is visible`);
    assert.ok(out.positions.has(edge.target), `edge target ${edge.target} is visible`);
  }
  return out;
};

test('Scenario A: flat Stage with twelve direct tasks balances both sides', () => {
  const stage = task('STG-A', Array.from({ length: 12 }, (_, i) => task(`A-${i + 1}`)));
  const out = assertValid([stage]);
  const branchEdges = out.edges.filter((edge) => edge.kind === 'branch');
  const left = branchEdges.filter((edge) => edge.direction === -1).length;
  const right = branchEdges.filter((edge) => edge.direction === 1).length;
  assert.equal(left, 6);
  assert.equal(right, 6);
  assert.equal(out.positions.get(stage.id).x, 0);
});

test('7 and 24 direct children are spread across both sides without overlap', () => {
  for (const count of [7, 24]) {
    const stage = task(`STG-${count}`, Array.from({ length: count }, (_, i) => task(`C-${count}-${i}`)));
    const out = assertValid([stage]);
    const branchEdges = out.edges.filter((edge) => edge.kind === 'branch');
    assert.equal(branchEdges.length, count);
    assert.ok(branchEdges.some((edge) => edge.direction === -1));
    assert.ok(branchEdges.some((edge) => edge.direction === 1));
  }
});

test('Scenario B: nested system tree handles multiple recursive levels', () => {
  const systems = Array.from({ length: 4 }, (_, s) => task(`SYS-${s}`, Array.from({ length: 6 }, (_, sub) => task(`SUB-${s}-${sub}`, Array.from({ length: 3 }, (_, t) => task(`TASK-${s}-${sub}-${t}`))))));
  assertValid([task('STG-B', systems)]);
});

test('depth twelve is deterministic and non-overlapping', () => {
  let root = task('D-12');
  for (let depth = 11; depth >= 1; depth--) root = task(`D-${depth}`, [root]);
  const a = assertValid([root]);
  const b = assertValid([root]);
  assert.deepEqual([...a.positions], [...b.positions]);
});

test('strongly unbalanced branches and three expanded main stages remain clear', () => {
  let deep = task('DEEP-8');
  for (let n = 7; n >= 1; n--) deep = task(`DEEP-${n}`, [deep]);
  const main = [task('STG-E1', [deep, task('E1-S')]), task('STG-E2', [task('E2-A', [task('E2-AA', [task('E2-AAA')])])]), task('STG-E3', [task('E3-A'), task('E3-B', [task('E3-BA')]), task('E3-C')])];
  const out = assertValid(main);
  assert.ok(out.positions.get('STG-E1').y < out.positions.get('STG-E2').y);
  assert.ok(out.positions.get('STG-E2').y < out.positions.get('STG-E3').y);
  assert.deepEqual(out.edges.filter((e) => e.kind === 'main').map((e) => [e.source, e.target]), [['STG-E1', 'STG-E2'], ['STG-E2', 'STG-E3']]);
});

test('mixed dimensions are used for geometry and bounds', () => {
  const tree = task('WIDE', [task('NARROW'), task('TALL')]);
  const out = layoutRoadmapTree([tree], new Set(['WIDE']), S, { getSize: ({ id }) => id === 'WIDE' ? { width: 400, height: 170 } : id === 'NARROW' ? { width: 180, height: 90 } : { width: 200, height: 210 } });
  assert.equal(out.sizes.get('TALL').height, 210);
  assertValid([tree], new Set(['WIDE']), S);
  assert.ok(out.bounds.height >= 170 + S.branchGap + 210);
});

for (const count of [500, 1000]) test(`${count} node repeatable flat branch`, () => {
  const stage = task(`STG-${count}`, Array.from({ length: count - 1 }, (_, i) => task(`N-${i}`)));
  const expanded = expandedFor({ id: 'ROOT', children: [stage] });
  const t0 = performance.now();
  const out = layoutRoadmapTree([stage], expanded, S);
  const elapsed = performance.now() - t0;
  assert.equal(out.positions.size, count);
  assert.equal(layoutRoadmapTree([stage], expanded, S).positions.size, count);
  console.log(`layout core only, ${count} nodes: ${elapsed.toFixed(2)} ms (Node ${process.version}, local run)`);
});

test('logical cross references and shared/reverse links never enter structural geometry', () => {
  const main = [task('STG-H1', [task('H1-A'), task('H1-B')]), task('STG-H2', [task('H2-A')])];
  const expanded = expandedFor({ id: 'ROOT', children: main });
  const before = layoutRoadmapTree(main, expanded, S);
  const relations = createDependencyRelations(before.positions, 'H1-A', ['H2-A', 'H2-A'], ['H1-B', 'STG-H2']);
  assert.equal(relations.length, 3);
  assert.deepEqual([...layoutRoadmapTree(main, expanded, S).positions], [...before.positions]);
  assert.equal(before.edges.some((edge) => edge.kind === 'dependency'), false);
  assert.equal(createDependencyRelations(before.positions, 'H1-A', ['MISSING'], []).length, 0);
});

test('local branch layout contains only the focused structural subtree', () => {
  const focused = task('DOOR-SYSTEM', [task('LOCK', [task('LOCK-TASK')]), task('HINGE')]);
  const unrelated = task('OTHER-STAGE', [task('OTHER-SYSTEM')]);
  const out = layoutRoadmapTree([focused], new Set(['DOOR-SYSTEM', 'LOCK']), S);
  assert.deepEqual([...out.positions.keys()].sort(), ['DOOR-SYSTEM', 'HINGE', 'LOCK', 'LOCK-TASK'].sort());
  assert.equal(out.positions.has(unrelated.id), false);
  assert.ok(out.edges.every((edge) => out.positions.has(edge.source) && out.positions.has(edge.target)));
});

test('branch side assignment is invariant when descendants expand or collapse', () => {
  const stage = task('STG-STABLE-SIDES', [task('A', [task('A1', [task('A2'), task('A3')])]), task('B', [task('B1'), task('B2')]), task('C', [task('C1')]), task('D')]);
  const collapsed = layoutRoadmapTree([stage], new Set(['STG-STABLE-SIDES']), S);
  const expanded = layoutRoadmapTree([stage], new Set(['STG-STABLE-SIDES', 'A', 'A1', 'B']), S);
  const sides = (layout) => layout.edges.filter((edge) => edge.kind === 'branch').map(({ target, direction }) => [target, direction]);
  assert.deepEqual(sides(expanded), sides(collapsed));
});

test('collapsed descendants are hidden and reserve no space; re-expansion is stable', () => {
  const branch = task('P', [task('C', [task('GC')]), task('S')]);
  const full = expandedFor({ id: 'ROOT', children: [branch] });
  const all = assertValid([branch], full);
  const collapsed = assertValid([branch], new Set());
  assert.equal(collapsed.positions.size, 1);
  assert.ok(all.bounds.height > collapsed.bounds.height);
  assert.deepEqual([...all.positions], [...layoutRoadmapTree([branch], full, S).positions]);
});

test('duplicates, structural cycles and invalid sizes are rejected', () => {
  const cyclic = task('CYCLE'); cyclic.children = [cyclic];
  assert.throws(() => layoutRoadmapTree([cyclic], new Set(['CYCLE']), S), /Structural cycle detected/);
  assert.throws(() => layoutRoadmapTree([task('DUP'), task('DUP')], new Set(), S), /Duplicate structural node ID/);
  assert.throws(() => layoutRoadmapTree([task('BAD')], new Set(), S, { getSize: () => ({ width: Infinity, height: 1 }) }), /Invalid node size/);
});

test('filter-visible IDs preserve ancestor context and hide unrelated nodes', () => {
  const stage = task('STG-F', [task('MATCH'), task('HIDDEN')]);
  const out = layoutRoadmapTree([stage], new Set(['STG-F']), S, { visibleIds: new Set(['STG-F', 'MATCH']) });
  assert.deepEqual([...out.positions.keys()], ['STG-F', 'MATCH']);
});
