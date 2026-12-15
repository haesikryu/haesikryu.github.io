import type {
  EnhancedNode,
  GraphLink,
  GraphPayload,
} from "../hooks/useRecommendations";

export type InlineRecommendation = {
  node: EnhancedNode;
  reason: string;
  detail?: string;
  kind: "series" | "reference" | "semantic" | "tags" | "topic" | "history";
};

type Candidate = InlineRecommendation & { strength: number; affinity: number };
const order: InlineRecommendation["kind"][] = [
  "series",
  "reference",
  "semantic",
  "tags",
  "topic",
  "history",
];

function referenceReason(link: GraphLink, current: string) {
  const sources = link.references ?? [];
  if (sources.includes(current) && sources.length > 1) return "서로 참조한 글";
  if (sources.includes(current)) return "본문에서 참조한 글";
  if (sources.length) return "이 글을 참조한 글";
  return undefined;
}

// 먼저 관계의 종류로 정렬한다. 유사도 차이는 같은 종류 안에서만 순위에 반영한다.
export function inlineRecommendations(
  graph: GraphPayload,
  current: string,
  history: readonly string[],
): InlineRecommendation[] {
  const nodes = new Map(graph.nodes.map((n) => [n.id, n]));
  const group = nodes.get(current)?.group;
  if (!nodes.has(current)) return [];
  const recent = history
    .filter((id) => id !== current && nodes.has(id))
    .slice(0, 20);
  const read = new Set(recent);
  const direct = new Map<string, GraphLink>();
  const affinity = new Map<string, number>();
  for (const link of graph.links) {
    const { source, target } = link;
    if (source === current || target === current) {
      direct.set(source === current ? target : source, link);
    } else if (read.has(source) || read.has(target)) {
      const neighbor = read.has(source) ? target : source;
      const seed = neighbor === target ? source : target;
      affinity.set(
        neighbor,
        (affinity.get(neighbor) ?? 0) + 1 / (1 + recent.indexOf(seed)),
      );
    }
  }

  const similarities = new Map(graph.semantic?.byTopic?.[current] ?? []);
  const candidates: Candidate[] = [];
  // 같은 점수이면 최근에 발행한 글부터 사용한다. 공개 글 목록은 발행일 오름차순이다.
  for (const node of [...graph.nodes].reverse()) {
    if (node.id === current || read.has(node.id)) continue;
    if (node.group === "news" && group !== "news") continue;
    const link = direct.get(node.id);
    const ref = link && referenceReason(link, current);
    const tags = link?.tags ?? [];
    const sameTopic = group && group !== "other" && group === node.group;
    const topicScore = similarities.get(node.id) ?? 0;
    const historyScore = affinity.get(node.id) ?? 0;
    const add = (
      kind: Candidate["kind"],
      strength: number,
      reason: string,
      detail?: string,
    ) =>
      candidates.push({
        node,
        kind,
        strength,
        reason,
        detail,
        affinity: historyScore,
      });

    if (link?.series) {
      const next = link.source === current;
      add(
        "series",
        next ? 2 : 1,
        next ? "연재 다음 편" : "연재 이전 편",
        link.series,
      );
    } else if (ref) {
      add("reference", link?.references?.includes(current) ? 1 : 0, ref);
    } else if (
      link?.type === "semantic" &&
      typeof link.similarity === "number"
    ) {
      add(
        "semantic",
        link.similarity,
        "내용이 비슷한 글",
        graph.topics?.[node.group ?? ""],
      );
    } else if (tags.length) {
      add(
        "tags",
        tags.length + topicScore,
        "공통 태그",
        tags
          .slice(0, 2)
          .map((t) => "#" + t)
          .join(" · "),
      );
    } else if (sameTopic) {
      add(
        "topic",
        topicScore,
        group === "news" ? "다른 기술 뉴스" : "같은 주제",
        graph.topics?.[group],
      );
    } else if (historyScore) {
      add(
        "history",
        historyScore,
        "최근 읽은 글과 연결",
        graph.topics?.[node.group ?? ""],
      );
    }
  }
  candidates.sort(
    (a, b) =>
      order.indexOf(a.kind) - order.indexOf(b.kind) ||
      b.strength - a.strength ||
      b.affinity - a.affinity,
  );
  return candidates.slice(0, 3);
}
