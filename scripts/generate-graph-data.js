/**
 * Build-time Knowledge Graph 데이터 생성
 *
 * _posts/ 이하 모든 .md를 파싱하여:
 * - 노드: 각 포스트 (id=URL 경로, name=제목, group=주요 태그)
 * - 엣지: 마크다운 내부 링크([text](/posts/slug/), [[slug]]) + 공통 태그로 연결
 *
 * Usage: node scripts/generate-graph-data.js
 * Output: assets/data/graph-data.json
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { publishedPosts } from "./posts.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(REPO_ROOT, "assets", "data");
const OUT_FILE = path.join(OUT_DIR, "graph-data.json");

/** 마크다운 링크 추출: [text](url) 또는 [[slug]] */
const LINK_REGEX = /\[([^\]]*)\]\(([^)]+)\)|\[\[([^\]]+)\]\]/g;

/**
 * 슬러그 → /posts/slug/ 경로
 */
function slugToPath(slug) {
  const s = String(slug).trim().replace(/^\/*|\/*$/g, "");
  if (!s) return null;
  if (s.startsWith("posts/") || s.startsWith("/posts/")) {
    const inner = s.replace(/^\/?posts\/?/, "");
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
      const url = m[2].trim().split("#")[0];
      if (url.startsWith("/")) {
        links.add(url);
      } else if (!url.startsWith("http") && !url.startsWith("mailto:")) {
        links.add(slugToPath(url));
      }
    } else if (m[3]) {
      // [[slug]]
      links.add(slugToPath(m[3]));
    }
  }
  return [...links].filter(Boolean);
}

function main() {
  console.log("[generate-graph-data] Starting…");

  const posts = publishedPosts();
  const validUrls = new Set(posts.map((post) => post.url));
  const nodes = [];
  const linkSet = new Set();
  const authorsByTag = new Map();

  function connect(source, target) {
    if (source !== target && validUrls.has(target)) {
      linkSet.add([source, target].sort().join("|"));
    }
  }

  // 뉴스끼리 ai 같은 공통 태그로 연결하면 수십만 개의 간선이 생긴다.
  // 직접 작성한 글은 모든 태그로 연결하고 뉴스는 구체적인 주제별로 연결한다.
  for (const post of posts) {
    const tags = post.tags.map((tag) => String(tag).toLowerCase());
    const news = post.path.startsWith("_posts/news/");
    nodes.push({
      id: post.url,
      name: post.title,
      group: news ? "news" : tags[0] || "default",
      val: news ? 1 : 1 + Math.min(tags.length, 3),
    });
    const { content } = matter.read(path.join(REPO_ROOT, post.path));
    for (const target of extractLinks(content)) connect(post.url, target);
    if (news) continue;
    for (const tag of tags) {
      const related = authorsByTag.get(tag) || [];
      for (const other of related) connect(post.url, other);
      related.push(post.url);
      authorsByTag.set(tag, related);
    }
  }

  const generic = new Set(["ai", "daily-news", "news", "automation"]);
  for (const post of posts) {
    if (!post.path.startsWith("_posts/news/")) continue;
    const matches = new Map();
    for (const tag of post.tags) {
      const key = String(tag).toLowerCase();
      if (generic.has(key)) continue;
      for (const url of authorsByTag.get(key) || []) {
        matches.set(url, (matches.get(url) || 0) + 1);
      }
    }
    const ranked = [...matches].sort((a, b) => b[1] - a[1]);
    for (const [url] of ranked.slice(0, 2)) connect(post.url, url);
  }
  const links = [...linkSet].map((k) => {
    const [source, target] = k.split("|");
    return { source, target };
  });

  const graphData = { nodes, links };
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(graphData, null, 2), "utf8");

  console.log(`[generate-graph-data] Done. ${nodes.length} nodes, ${links.length} links → ${OUT_FILE}`);
}

main();
