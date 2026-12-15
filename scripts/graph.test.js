import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGraph } from './generate-graph-data.js';

function article(slug, tags, content = '', series) {
  return {
    path: '_posts/blog/' + slug,
    url: '/posts/' + slug + '/',
    title: slug,
    topic: 'field',
    topicTitle: '현장과 실험 기록',
    date: '2026-12-01',
    tags,
    content,
    series,
  };
}
const graph = (posts) => buildGraph(posts, (p) => p.content);

test('연재 순서가 참조 방향과 달라도 한 선에 두 관계를 보존한다', () => {
  const second = article(
    'second',
    [],
    '[앞 글](https://haesikryu.github.io/posts/first#intro)',
    { title: '연재', order: 1 },
  );
  const first = article('first', [], '', { title: '연재', order: 0 });
  const { links } = graph([second, first]);
  assert.deepEqual(links, [
    {
      source: first.url,
      target: second.url,
      tags: [],
      series: '연재',
      references: [second.url],
      type: 'series',
    },
  ]);
});

test('일반 태그와 중복 태그를 제외하고 희소 태그 또는 공통 태그 두 개를 사용한다', () => {
  const posts = [
    article('a', ['AI', 'AWS', 'ddd', 'ddd', 'RAG']),
    article('b', ['ai', 'ddd', 'rag']),
    article('c', ['ddd']),
    article('e', ['AWS']),
    article('d', ['ddd', 'ai']),
  ];
  assert.equal(graph(posts).links.length, 1);
  assert.deepEqual(graph(posts).links[0].tags, ['ddd', 'rag']);
  assert.equal(
    graph([article('x', ['rare']), article('y', ['Rare'])]).links.length,
    1,
  );
});

test('뉴스는 태그 두 개 이상이 일치해야 하며 다른 뉴스와 태그로 연결하지 않는다', () => {
  const makeNews = (slug) => ({
    ...article(slug, ['openai', 'codex', 'ai']),
    path: '_posts/news/' + slug,
  });
  const result = graph([
    makeNews('n1'),
    makeNews('n2'),
    article('a', ['openai', 'ai']),
    ...['b', 'c', 'd'].map((name) => article(name, ['openai', 'codex'])),
  ]);
  const news = result.nodes.filter((n) => n.group === 'news');
  assert.equal(news.length, 2);
  for (const n of news) {
    const links = result.links.filter((l) => l.source === n.id);
    assert.equal(links.length, 2);
    assert(
      links.every(
        (l) => l.tags.length === 2 && !news.some((p) => p.id === l.target),
      ),
    );
  }
});
