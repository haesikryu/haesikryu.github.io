import matter from "gray-matter";
import { publishedPosts } from "./posts.js";

const end = process.argv[2] || new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format();
const day = new Date(end + "T00:00:00Z");
if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== end) {
  throw new Error("기준일은 YYYY-MM-DD 형식으로 입력하세요.");
}
day.setUTCDate(day.getUTCDate() - 6);
const start = day.toISOString().slice(0, 10);
const seen = new Set();
console.log(`# 주간 뉴스 후보 · ${start} ~ ${end}\n`);
for (const post of publishedPosts().reverse()) {
  const date = post.date.slice(0, 10);
  if (!post.path.startsWith("_posts/news/") || date < start || date > end) continue;
  const { content } = matter.read(post.path);
  for (const story of content.split(/^#{2,3}\s+\d+\.\s+/m).slice(1)) {
    const source = story.match(/(?:출처|Source)[:*\s]*\[[^\n]*?\]\(<?(https?:\/\/[^\s>]+?)>?\)\s*($|·)/im);
    if (!source) continue;
    const url = new URL(source[1]);
    for (const key of [...url.searchParams.keys()]) {
      if (key.startsWith("utm_")) url.searchParams.delete(key);
    }
    if (seen.has(url.href)) continue;
    seen.add(url.href);
    console.log(`- [${story.split("\n")[0].trim()}](${url.href}) · [${date} 요약](${post.url})`);
  }
}
