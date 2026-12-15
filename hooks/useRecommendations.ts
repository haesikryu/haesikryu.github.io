import useSWR from "swr";

/** 그래프 JSON (update-graph-stats 반영 후) 노드 */
export type EnhancedNode = {
  id: string;
  name: string;
  group?: string;
  val?: number;
  degree: number;
  viewCount: number;
};

export type GraphLink = {
  source: string;
  target: string;
  type?: "series" | "reference" | "semantic" | "tags";
  series?: string;
  references?: string[];
  similarity?: number;
  tags?: string[];
};

export type GraphPayload = {
  nodes: EnhancedNode[];
  links: GraphLink[];
  topics?: Record<string, string>;
  semantic?: { byTopic?: Record<string, [string, number][]> };
};

function trimBaseUrl(base: string): string {
  return base.replace(/\/$/, "");
}

function graphDataUrl(baseUrl: string): string {
  const b = trimBaseUrl(baseUrl);
  const version = typeof document !== "undefined" && document.getElementById("react-islands-root")?.dataset.version;
  return `${b}/assets/data/graph-data.json${version ? "?v=" + version : ""}`;
}

function normalizeNode(raw: unknown): EnhancedNode | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.id !== "string" || typeof o.name !== "string") return null;
  return {
    id: o.id,
    name: o.name,
    group: typeof o.group === "string" ? o.group : undefined,
    val: typeof o.val === "number" ? o.val : undefined,
    degree: typeof o.degree === "number" ? o.degree : 0,
    viewCount: typeof o.viewCount === "number" ? o.viewCount : 0,
  };
}

function normalizeLink(raw: unknown): GraphLink | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.source !== "string" || typeof o.target !== "string") return null;
  const strings = (value: unknown) =>
    Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  return {
    source: o.source,
    target: o.target,
    type: o.type === "series" || o.type === "reference" || o.type === "semantic" || o.type === "tags" ? o.type : undefined,
    series: typeof o.series === "string" ? o.series : undefined,
    references: strings(o.references),
    tags: strings(o.tags),
    similarity: typeof o.similarity === "number" ? o.similarity : undefined,
  };
}

async function fetchGraphJson(url: string): Promise<GraphPayload> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`graph-data fetch failed: ${res.status} ${res.statusText}`);
  }
  const json: unknown = await res.json();
  if (!json || typeof json !== "object") {
    throw new Error("graph-data: invalid root");
  }
  const root = json as Partial<GraphPayload>;
  const nodes = Array.isArray(root.nodes)
    ? root.nodes.map(normalizeNode).filter((n): n is EnhancedNode => n !== null)
    : [];
  const links = Array.isArray(root.links)
    ? root.links.map(normalizeLink).filter((l): l is GraphLink => l !== null)
    : [];
  return { nodes, links, topics: root.topics, semantic: root.semantic };
}

export function useRecommendationGraph(baseUrl: string) {
  return useSWR<GraphPayload>(graphDataUrl(baseUrl), fetchGraphJson, {
    revalidateOnFocus: false,
    dedupingInterval: 60_000,
  });
}
