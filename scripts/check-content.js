import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { publishedPosts } from "./posts.js";

const site = "_site";
function readPage(url) {
  const file = path.join(site, decodeURIComponent(url), "index.html");
  return fs.readFileSync(file, "utf8");
}

function readData(name) {
  return JSON.parse(fs.readFileSync(path.join(site, "assets/data", name), "utf8"));
}

const posts = publishedPosts();
const byPath = new Map(posts.map((post) => [post.path, post.url]));
const graph = readData("graph-data.json");
const nodes = new Set(graph.nodes.map((node) => node.id));
assert.equal(nodes.size, posts.length, "지식 그래프와 공개 글 수가 다릅니다.");
const vectors = readData("vector_store.json");
for (const { chunk } of vectors.entries) {
  assert.equal(chunk.url, byPath.get(chunk.sourcePath), chunk.sourcePath);
}
const dashboard = readData("dashboard-data.json");
assert.equal(dashboard.summary.totalPosts, posts.length);
for (const item of dashboard.recentPosts) assert(nodes.has(item.url), item.url);

function listing(url) {
  return readPage(url).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
}
const articles = listing("/articles/");
const home = listing("/");
const search = JSON.parse(fs.readFileSync(path.join(site, "assets/js/data/search.json"), "utf8"));
const categories = new Map(search.map(item => [item.url, item.categories]));
const sections = new Map(["blog", "growth", "library"].map(key => [key, listing(`/${key}/`)]));
const groups = new Map(graph.nodes.map(node => [node.id, node.group]));
const published = posts.filter(post => post.section);
assert(home.includes(`data-url="/articles/" data-count="${published.length}"`), "홈 전체 글 수");
for (const key of sections.keys()) {
  const count = published.filter(post => post.section === key).length;
  assert(home.includes(`data-url="/${key}/" data-count="${count}"`), key);
  assert.equal(dashboard.summary.sections.find(section => section.key === key)?.count, count, key);
}
const news = readPage("/news/");
const series = readPage("/series/");
const legacy = new Map();
for (const post of posts) {
  const html = readPage(post.url);
  assert(nodes.has(post.url), post.path);
  const link = `href="${post.url}"`;
  if (/^_posts\/(blog|book-review)\//.test(post.path)) {
    assert(sections.has(post.section) && post.topic, `분류 누락: ${post.path}`);
    assert(articles.includes(link), `전체 글에서 누락: ${post.path}`);
    for (const [key, page] of sections) {
      assert.equal(page.includes(link), key === post.section, `${key} 목록 확인: ${post.path}`);
    }
    assert(categories.get(post.url)?.split(", ").includes(post.topicTitle), `검색 분류: ${post.path}`);
    assert(html.includes(`href="/${post.section}/#${post.topic}"`), post.path);
    assert(sections.get(post.section).includes(`id="${post.topic}"`), post.topic);
    assert.equal(groups.get(post.url), post.topic, post.path);
    if (html.includes('class="series-nav"')) assert(series.includes(link), post.path);
  }
  if (post.path.startsWith("_posts/news/")) {
    assert(news.includes(link), `뉴스 목록에서 누락: ${post.path}`);
    const slug = path.basename(post.path, ".md").slice(11);
    if (!slug.startsWith("daily-ai-news")) continue;
    if (!legacy.has(slug)) legacy.set(slug, readPage(`/posts/${slug}/`));
    assert(legacy.get(slug).includes(link), `과거 주소에서 누락: ${post.path}`);
  }
}
console.log(`공개 글 ${posts.length}편, 이전 뉴스 주소 ${legacy.size}개, 검색 문단 ${vectors.entries.length}개 확인`);
