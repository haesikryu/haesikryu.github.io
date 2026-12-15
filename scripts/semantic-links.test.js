import test from 'node:test';
import assert from 'node:assert/strict';
import { addSemanticLinks, mutualMatches, passages } from './semantic-links.js';

test('코드만 있는 글은 제외하고 긴 본문의 처음과 끝을 포함한다', () => {
  assert.deepEqual(passages('글', '<pre>code</pre>'), []);
  const parts = passages('글', '시작' + '내용'.repeat(900) + '끝');
  assert.equal(parts.length, 3);
  assert.match(parts[0], /^query: 글\n시작/);
  assert(parts[2].endsWith('끝'));
});

test('상호 상위 두 개만 선택하고 방향을 뒤집은 중복이나 약한 유사도를 제외한다', () => {
  const docs = [
    ['a', [1, 0]],
    ['b', [1, 0]],
    ['c', [1, 0]],
    ['d', [1, 0]],
    ['e', [-1, 0]],
    ['f', [-1, 0]],
    ['g', [-1, 0]],
    ['h', [-1, 0]],
    ['i', [0.4, 0.9165]],
    ['j', [-0.4, -0.9165]],
  ].map(([id, vector]) => ({ id, vector }));
  assert.deepEqual(
    mutualMatches(docs)
      .map((l) => l.source + l.target)
      .sort(),
    ['ab', 'ac', 'bc', 'ef', 'eg', 'fg'],
  );
  assert.deepEqual(mutualMatches(docs.slice(0, 2)), []);
  assert.throws(
    () => mutualMatches([...docs, { id: 'k', vector: [NaN, 0] }]),
    /Invalid embedding/,
  );
});

function fixture() {
  return {
    nodes: ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({
      id,
      name: id,
      group: 'field',
      series: 'bc'.includes(id) ? { title: '연재' } : undefined,
    })),
    links: [{ source: 'b', target: 'a', type: 'reference' }],
  };
}
const read = (id) => {
  assert.notEqual(id, 'news');
  return id;
};
const load = async () => async (text) => ({
  data:
    text.endsWith('a') || text.endsWith('b') || text.endsWith('c')
      ? [1, 0]
      : [-1, 0],
});

test('뉴스, 기존 직접 참조, 같은 연재의 지름길은 의미 연결로 추가하지 않는다', async () => {
  const graph = fixture();
  graph.nodes.push({ id: 'news', group: 'news' });
  await addSemanticLinks(graph, read, null, load);
  assert.equal(graph.links[0].type, 'reference');
  assert.equal(graph.semantic.count, 4);
  assert.deepEqual(graph.semantic.byTopic.a, [
    ['b', 1],
    ['c', 1],
  ]);
  assert.equal(graph.semantic.byTopic.news, undefined);
  assert.deepEqual(
    graph.links.slice(1).map((l) => l.source + l.target),
    ['ac', 'de', 'df', 'ef'],
  );
});

test('뉴스 변경 시 결과를 재사용하고 글이나 기존 연결이 바뀌면 재계산한다', async () => {
  const original = fixture();
  await addSemanticLinks(original, read, null, load);
  const next = fixture();
  next.nodes.push({ id: 'news', group: 'news' });
  next.links.push({ source: 'news', target: 'c', type: 'tags' });
  await addSemanticLinks(next, read, original, () =>
    assert.fail('unexpected model load'),
  );
  assert.deepEqual(next.links.slice(2), original.links.slice(1));
  assert.deepEqual(next.semantic.byTopic, original.semantic.byTopic);
  const moved = fixture();
  moved.nodes[1].group = 'software';
  await addSemanticLinks(moved, read, original, load);
  assert.deepEqual(moved.semantic.byTopic.a, [['c', 1]]);
  const edited = fixture();
  await addSemanticLinks(edited, (id) => '수정 ' + id, original, load);
  assert.notEqual(edited.semantic.fingerprint, original.semantic.fingerprint);
  const linked = fixture();
  linked.links.push({ source: 'a', target: 'c', type: 'tags' });
  await addSemanticLinks(linked, read, original, load);
  assert.equal(linked.semantic.count, 3);
});
