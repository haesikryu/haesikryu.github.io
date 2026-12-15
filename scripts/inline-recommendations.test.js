// node --test scripts/inline-recommendations.test.js (Node 22.18+)
import test from 'node:test';
import assert from 'node:assert/strict';
import { inlineRecommendations } from '../utils/inlineRecommendations.ts';

const node = (id, group = 'software') => ({ id, name: id, group });
const fromHere = (target, fields) => ({ source: 'here', target, ...fields });
const fixture = {
  nodes: ['here', 'next', 'ref', 'high', 'low', 'tag', 'topic'].map((id) =>
    node(id),
  ),
  links: [
    fromHere('next', { series: '연재', references: ['next'] }),
    fromHere('ref', { references: ['here'] }),
    fromHere('low', { type: 'semantic', similarity: 0.46 }),
    fromHere('high', { type: 'semantic', similarity: 0.74 }),
    fromHere('tag', { tags: ['ddd', 'msa'] }),
  ],
};
const rank = (data, history = []) =>
  inlineRecommendations(data, 'here', history);
const ids = (rows) => rows.map((r) => r.node.id);

test('연재 다음 편과 본문 참조를 우선하고 같은 글을 중복 노출하지 않는다', () => {
  const result = rank(fixture);
  assert.deepEqual(ids(result), ['next', 'ref', 'high']);
  assert.deepEqual(
    result.map((r) => r.reason),
    ['연재 다음 편', '본문에서 참조한 글', '내용이 비슷한 글'],
  );
  assert.equal(
    inlineRecommendations(fixture, 'next', [])[0].reason,
    '연재 이전 편',
  );
  assert.equal(
    inlineRecommendations(fixture, 'ref', [])[0].reason,
    '이 글을 참조한 글',
  );
});

test('이미 읽은 글은 제외하고 실제 유사도 점수로 순위를 바꾼다', () => {
  const read = ['here', 'ref', 'next'];
  const rows = rank(fixture, read);
  assert.deepEqual(ids(rows), ['high', 'low', 'tag']);
  assert.match(rows[2].detail, /#ddd/);
  const swapped = structuredClone(fixture);
  swapped.links[2].similarity = 0.8;
  assert.deepEqual(ids(rank(swapped, read)), ['low', 'high', 'tag']);
});

test('같은 주제 안의 임베딩 점수도 정렬에 쓰되 약한 관계를 의미 연결로 표시하지 않는다', () => {
  const graph = {
    nodes: ['here', 'first', 'second'].map((id) => node(id)),
    links: [],
    semantic: {
      byTopic: {
        here: [
          ['first', 0.32],
          ['second', 0.12],
        ],
      },
    },
    topics: { software: '소프트웨어 아키텍처' },
  };
  const rows = rank(graph);
  assert.deepEqual(ids(rows), ['first', 'second']);
  assert(
    rows.every(
      (r) => r.reason === '같은 주제' && r.detail === '소프트웨어 아키텍처',
    ),
  );
  assert.deepEqual(ids(rank({ ...graph, semantic: undefined })), [
    'second',
    'first',
  ]);
});

test('기술 글에 뉴스는 섞지 않고 남는 자리는 읽기 이력으로 채운다', () => {
  const graph = {
    nodes: [
      node('here'),
      node('read'),
      node('other', 'field'),
      node('daily', 'news'),
    ],
    links: [
      fromHere('daily', { tags: ['x', 'y'] }),
      { source: 'read', target: 'other' },
    ],
  };
  const rows = rank(graph, ['read']);
  assert.deepEqual(ids(rows), ['other']);
  assert.equal(rows[0].reason, '최근 읽은 글과 연결');
  assert.deepEqual(inlineRecommendations(graph, 'unknown', []), []);
  assert.equal(inlineRecommendations(graph, 'daily', [])[0].node.id, 'here');
});
