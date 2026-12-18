/**
 * 블로그 대시보드용 통계 JSON 생성
 *
 * _posts/ 포스트, graph-data.json, vector_store.json 을 집계합니다.
 *
 * Usage: node scripts/generate-dashboard-data.js
 * Output: assets/data/dashboard-data.json
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { publishedPosts } from "./posts.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const OUT_FILE = path.join(REPO_ROOT, "assets", "data", "dashboard-data.json");
const GRAPH_FILE = path.join(REPO_ROOT, "assets", "data", "graph-data.json");
const VECTOR_FILE = path.join(REPO_ROOT, "assets", "data", "vector_store.json");

const SECTION_LABELS = {
  blog: "기술 글",
  growth: "일과 성장",
  library: "서평",
  news: "기술 뉴스",
  portfolio: "프로젝트",
  other: "기타",
};

function sectionFromPath(relativePath) {
  const top = relativePath.split("/")[0];
  return SECTION_LABELS[top] ? top : "other";
}

function monthKey(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function lastNMonths(n) {
  const keys = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(monthKey(d));
  }
  return keys;
}

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function main() {
  console.log("[generate-dashboard-data] Starting…");

  const sections = Object.fromEntries(Object.keys(SECTION_LABELS).map((k) => [k, 0]));
  const monthly = {};
  const tagCounts = new Map();
  /** @type {{ title: string, url: string, date: string, section: string }[]} */
  const posts = [];

  for (const post of publishedPosts()) {
    const section = post.section || sectionFromPath(post.path.slice("_posts/".length));
    sections[section] += 1;
    const month = post.date.slice(0, 7);
    monthly[month] = (monthly[month] || 0) + 1;
    for (const tag of post.tags) {
      const key = String(tag).trim();
      if (key) tagCounts.set(key, (tagCounts.get(key) || 0) + 1);
    }
    posts.push({
      title: post.title,
      url: post.url,
      date: new Date(post.date).toISOString(),
      section,
      sectionLabel: SECTION_LABELS[section],
    });
  }

  posts.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const monthKeys = lastNMonths(12);
  const monthlySeries = monthKeys.map((key) => ({
    month: key,
    count: monthly[key] || 0,
  }));

  const topTags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 12)
    .map(([tag, count]) => ({ tag, count }));

  const graph = readJsonSafe(GRAPH_FILE);
  const vector = readJsonSafe(VECTOR_FILE);

  const graphNodes = Array.isArray(graph?.nodes) ? graph.nodes.length : 0;
  const graphLinks = Array.isArray(graph?.links) ? graph.links.length : 0;
  const vectorEntries = Array.isArray(vector?.entries) ? vector.entries.length : 0;
  const uniqueSources = vector?.entries
    ? new Set(vector.entries.map((e) => e?.chunk?.sourcePath).filter(Boolean)).size
    : 0;

  const sectionBreakdown = Object.entries(sections)
    .filter(([, count]) => count > 0)
    .map(([key, count]) => ({
      key,
      label: SECTION_LABELS[key] || key,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const payload = {
    generatedAt: new Date().toISOString(),
    summary: {
      totalPosts: posts.length,
      sections: sectionBreakdown,
      firstPostDate: posts.length ? posts[posts.length - 1].date : null,
      latestPostDate: posts.length ? posts[0].date : null,
    },
    monthly: monthlySeries,
    topTags,
    recentPosts: posts.slice(0, 8),
    knowledgeGraph: {
      nodes: graphNodes,
      links: graphLinks,
      avgDegree: graphNodes && graphLinks ? Number(((graphLinks * 2) / graphNodes).toFixed(1)) : 0,
    },
    rag: {
      chunks: vectorEntries,
      indexedPosts: uniqueSources,
      model: vector?.model || null,
      generatedAt: vector?.generatedAt || null,
    },
  };

  const outDir = path.dirname(OUT_FILE);
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + "\n", "utf8");

  console.log(
    `[generate-dashboard-data] Done. ${payload.summary.totalPosts} posts → ${path.relative(REPO_ROOT, OUT_FILE)}`
  );
}

main();
