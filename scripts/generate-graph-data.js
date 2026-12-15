/**
 * Build-time Knowledge Graph 데이터 생성
 *
 * _posts/ 이하 모든 .md를 파싱하여:
 * - 노드: 각 포스트 (id=URL 경로, name=제목, group=주제)
 * - 엣지: 연재 순서, 본문 참조, 공통 태그를 우선하고 의미 유사도를 보완한다.
 *
 * Usage: node scripts/generate-graph-data.js
 * Output: assets/data/graph-data.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { publishedPosts } from './posts.js';
import { addSemanticLinks } from './semantic-links.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(REPO_ROOT, 'assets', 'data');
const OUT_FILE = path.join(OUT_DIR, 'graph-data.json');

/** 마크다운 링크 추출: [text](url) 또는 [[slug]] */
const LINK_REGEX = /\[([^\]]*)\]\(([^)]+)\)|\[\[([^\]]+)\]\]/g;

/**
 * 슬러그 → /posts/slug/ 경로
 */
function slugToPath(slug) {
  const s = String(slug)
    .trim()
    .replace(/^\/*|\/*$/g, '');
  if (!s) return null;
  if (s.startsWith('posts/') || s.startsWith('/posts/')) {
    const inner = s.replace(/^\/?posts\/?/, '');
    return `/posts/${inner}/`;
  }
  return `/posts/${s}/`;
}

/**
 * 마크다운 본문에서 링크 URL 추출 (상대 경로, /posts/... 형태)
 */
function extractLinks(content) {
  const links = new Set();
  let m;
  LINK_REGEX.lastIndex = 0;
  while ((m = LINK_REGEX.exec(content)) !== null) {
    if (m[2]) {
      // [text](url)
      const url = m[2]
        .trim()
        .replace(/^https?:\/\/haesikryu\.github\.io(?=\/)/i, '')
        .split(/[?#]/)[0];
      if (url.startsWith('/')) {
        links.add(url.replace(/\/?$/, '/'));
      } else if (!url.startsWith('http') && !url.startsWith('mailto:')) {
        links.add(slugToPath(url));
      }
    } else if (m[3]) {
      // [[slug]]
      links.add(slugToPath(m[3]));
    }
  }
  return [...links].filter(Boolean);
}

// 분야 전체를 나타내는 태그는 단독 근거로 쓰지 않는다.
const generic = new Set(['ai', 'daily-news', 'news', 'automation']);
const broad = new Set([
  'cloud',
  'aws',
  'openai',
  'google',
  'microsoft',
  'anthropic',
  'llm',
  'book',
  'blog',
]);
const isNews = (post) => post.path.startsWith('_posts/news/');

export function buildGraph(posts, readBody) {
  const byUrl = new Map(posts.map((p) => [p.url, p]));
  const topics = {};
  const tags = new Map();
  const series = new Map();
  const pairs = new Map();
  const frequency = new Map();
  const nodes = posts.map((post) => {
    const news = isNews(post);
    const group = news ? 'news' : post.topic || 'other';
    topics[group] =
      post.topicTitle ||
      { portfolio: '포트폴리오', news: '기술 뉴스' }[group] ||
      '기타';
    const keys = new Set(
      post.tags
        .map((t) => String(t).trim().toLowerCase())
        .filter((t) => t && !generic.has(t)),
    );
    tags.set(post.url, keys);
    if (!news) {
      for (const tag of keys) frequency.set(tag, (frequency.get(tag) || 0) + 1);
      if (post.series) {
        const entries = series.get(post.series.title) || [];
        entries[post.series.order] = post.url;
        series.set(post.series.title, entries);
      }
    }
    return {
      id: post.url,
      name: post.title.trim(),
      group,
      series: post.series,
    };
  });

  // 한 쌍에 선은 하나만 그리고, 연재 순서와 본문 참조 방향은 각각 보존한다.
  function pair(source, target) {
    const key = [source, target].sort().join('|');
    if (!pairs.has(key)) pairs.set(key, { source, target, tags: [] });
    return pairs.get(key);
  }
  for (const [title, entries] of series) {
    entries.forEach((url, i) => {
      if (entries[i + 1]) pair(url, entries[i + 1]).series = title;
    });
  }
  for (const post of posts) {
    for (const target of extractLinks(readBody(post))) {
      if (post.url === target || !byUrl.has(target)) continue;
      const link = pair(post.url, target);
      (link.references ??= []).push(post.url);
    }
  }

  const articles = posts.filter((p) => !isNews(p));
  const shared = (a, b) =>
    [...tags.get(a.url)].filter((t) => tags.get(b.url).has(t));
  for (const [i, post] of articles.entries()) {
    for (const other of articles.slice(i + 1)) {
      const common = shared(post, other);
      if (
        common.length >= 2 ||
        common.some((t) => frequency.get(t) <= 3 && !broad.has(t))
      ) {
        pair(post.url, other.url).tags = common;
      }
    }
  }
  // 뉴스는 두 태그 이상이 겹치는 글만 최대 두 편까지 연결한다.
  for (const post of posts.filter(isNews)) {
    const ranked = articles
      .map((article) => ({ article, common: shared(post, article) }))
      .filter((m) => m.common.length >= 2)
      .sort(
        (a, b) =>
          b.common.length - a.common.length ||
          b.article.date.localeCompare(a.article.date),
      );
    for (const { article, common } of ranked.slice(0, 2))
      pair(post.url, article.url).tags = common;
  }
  const links = [...pairs.values()].map((link) => ({
    ...link,
    type: link.series ? 'series' : link.references ? 'reference' : 'tags',
  }));
  return { topics, nodes, links };
}

if (process.argv[1] === __filename) {
  const bodies = new Map();
  const graph = buildGraph(publishedPosts(), (post) => {
    const content = matter.read(path.join(REPO_ROOT, post.path)).content;
    if (!isNews(post)) bodies.set(post.url, content);
    return content;
  });
  const previous = fs.existsSync(OUT_FILE)
    ? JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'))
    : null;
  try {
    await addSemanticLinks(graph, (id) => bodies.get(id), previous);
    console.log('[generate-graph-data] Semantic links:', graph.semantic.count);
  } catch (error) {
    // 모델을 내려받을 수 없어도 기존 연결과 뉴스 발행은 유지한다.
    console.warn('::warning::Semantic links unavailable:', error.message);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(graph), 'utf8');
  console.log(
    `[generate-graph-data] ${graph.nodes.length} nodes, ${graph.links.length} links`,
  );
}
