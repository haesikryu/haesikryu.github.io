import { createHash } from 'node:crypto';
// 뉴스는 제외하고 제목과 본문을 함께 임베딩한다. 글마다 최대 세 구간을
// 균등하게 골라 긴 코드나 서두가 글 전체를 대표하지 않도록 한다.
import { marked } from 'marked';

export const MODEL = 'Xenova/multilingual-e5-small';

export function passages(title, body) {
  const text = marked
    .parse(body, { async: false })
    .replace(/<(pre|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>|&(?:\w+|#\d+);|https?:\/\/\S+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return [];
  const size = 550;
  const count = Math.min(3, Math.ceil(text.length / size));
  return Array.from({ length: count }, (_, i) => {
    const start =
      count === 1 ? 0 : Math.round((i * (text.length - size)) / (count - 1));
    return 'query: ' + title.trim() + '\n' + text.slice(start, start + size);
  });
}

export function normalize(vector) {
  const norm = Math.hypot(...vector);
  if (!norm || !Number.isFinite(norm))
    throw new Error('Invalid document vector');
  return vector.map((x) => x / norm);
}

export async function embed(inputs, extractor) {
  const vectors = [];
  for (const text of inputs) {
    const result = await extractor(text, { pooling: 'mean', normalize: true });
    vectors.push(Array.from(result.data));
  }
  return normalize(
    vectors[0].map((_, i) => vectors.reduce((s, v) => s + v[i], 0)),
  );
}

// 79편의 한국어 글로 비교해 정한 초기값. 확률이 아니라 중심화한 코사인 유사도다.
const MIN_SIMILARITY = 0.44;
const NEIGHBORS = 2;

export function mutualMatches(documents) {
  if (documents.length < 2) return [];
  const dimensions = documents[0].vector.length;
  for (const { id, vector } of documents) {
    if (
      !dimensions ||
      vector.length !== dimensions ||
      !vector.every(Number.isFinite)
    )
      throw new Error('Invalid embedding: ' + id);
  }
  // 모든 글에 공통인 문체와 배경 성분을 줄인 뒤 글 간의 차이를 비교한다.
  const mean = documents[0].vector.map(
    (_, i) =>
      documents.reduce((sum, doc) => sum + doc.vector[i], 0) / documents.length,
  );
  const normalized = documents
    .map(({ id, vector }) => {
      const centered = vector.map((x, i) => x - mean[i]);
      return {
        id,
        vector: Math.hypot(...centered) < 1e-9 ? null : normalize(centered),
      };
    })
    .filter((d) => d.vector);
  const nearest = new Map();
  for (const a of normalized) {
    const candidates = [];
    for (const b of normalized) {
      if (a.id === b.id) continue;
      const score = a.vector.reduce((sum, x, i) => sum + x * b.vector[i], 0);
      if (score >= MIN_SIMILARITY) candidates.push({ id: b.id, score });
    }
    candidates.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    nearest.set(a.id, candidates.slice(0, NEIGHBORS));
  }
  const matches = [];
  for (const [source, candidates] of nearest) {
    for (const { id: target, score } of candidates) {
      if (source < target && nearest.get(target).some((c) => c.id === source)) {
        matches.push({ source, target, similarity: Number(score.toFixed(4)) });
      }
    }
  }
  return matches;
}

async function loadExtractor() {
  const { pipeline } = await import('@xenova/transformers');
  return pipeline('feature-extraction', MODEL, { quantized: true });
}

// 뉴스만 바뀐 배포에서는 이전 결과를 재사용한다. 브라우저에는 벡터를 보내지 않는다.
export async function addSemanticLinks(
  graph,
  readBody,
  previous,
  load = loadExtractor,
) {
  const articles = graph.nodes.filter((n) => n.group !== 'news');
  const ids = new Set(articles.map((n) => n.id));
  const documents = articles
    .map((n) => ({
      id: n.id,
      series: n.series?.title,
      inputs: passages(n.name, readBody(n.id)),
    }))
    .filter((d) => d.inputs.length);
  const fingerprint = createHash('sha256')
    .update(
      JSON.stringify([
        MODEL,
        'centered-v1',
        MIN_SIMILARITY,
        NEIGHBORS,
        documents,
        graph.links
          .map((l) => [l.source, l.target])
          .filter(([a, b]) => ids.has(a) && ids.has(b)),
      ]),
    )
    .digest('hex');
  let semantic;
  if (previous?.semantic?.fingerprint === fingerprint) {
    semantic = previous.links.filter((l) => l.type === 'semantic');
  } else {
    const extractor = await load();
    const vectors = [];
    for (const { id, inputs } of documents)
      vectors.push({ id, vector: await embed(inputs, extractor) });
    const series = new Map(documents.map((d) => [d.id, d.series]));
    const key = (a, b) => [a, b].sort().join('|');
    const existing = new Set(graph.links.map((l) => key(l.source, l.target)));
    semantic = mutualMatches(vectors)
      .filter(
        ({ source, target }) =>
          !existing.has(key(source, target)) &&
          !(series.get(source) && series.get(source) === series.get(target)),
      )
      .map((match) => ({ ...match, type: 'semantic', tags: [] }));
  }
  graph.links.push(...semantic);
  graph.semantic = { model: MODEL, fingerprint, count: semantic.length };
}
