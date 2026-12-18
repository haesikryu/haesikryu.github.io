import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  Maximize,
  Minus,
  Plus,
  Search,
  X,
} from "lucide-react";
import { positions } from "./layout.js";
import "./kg-graph.css";

type Article = {
  id: string;
  group: string;
  name: string;
  series?: { title: string; order: number };
};
type Link = {
  source: string;
  target: string;
  type: "series" | "reference" | "tags" | "semantic";
  similarity?: number;
  tags: string[];
  series?: string;
  references?: string[];
};
type Data = { topics: Record<string, string>; nodes: Article[]; links: Link[] };
type Point = Article & { degree: number; x: number; y: number; r: number };
const root = document.getElementById("kg-graph-root")!;
const base = root.dataset.baseurl || "";
const colors: Record<string, string> = {
  "ai-architecture": "#147fbb",
  "ai-engineering": "#7553c7",
  software: "#0a937d",
  field: "#e07c2d",
  leadership: "#cf5079",
  career: "#29843b",
  essay: "#a448a5",
  reviews: "#b25636",
  portfolio: "#97722a",
  other: "#698397",
  news: "#8899ad",
};
const color = (group: string) => colors[group] || colors.other;
const labels: Record<string, string> = {
  "reinvent-2026-agent-evaluation": "에이전트 평가",
  "aws-reinvent-2026-ai-architect-trip": "re:Invent 2026",
  "harness-engineering": "하네스 엔지니어링",
  "domain-storytelling-1-intro": "Domain Storytelling",
  "ai-native-developer": "AI 네이티브 개발자",
  ddd_microservices_blog: "DDD와 마이크로서비스",
  "intelligence-as-electricity-ai-native-architect-review":
    "지능을 전기처럼 쓰는 시대",
  "ai-code-review": "AI 코드 리뷰",
  "rag-architecture-comparison": "RAG 아키텍처",
};
const short = (n: Article) =>
  labels[n.id.split("/").at(-2)!] ||
  (n.series && n.series.title + " " + (n.series.order + 1) + "편") ||
  (n.name.length > 14 ? n.name.slice(0, 13) + "…" : n.name);
const other = (l: Link, id: string) => (l.source === id ? l.target : l.source);

function reason(l: Link, id: string) {
  if (l.type === "semantic") return "내용 유사도 " + l.similarity!.toFixed(2);
  const items = [];
  if (l.series)
    items.push(l.series + (l.source === id ? " · 다음 편" : " · 이전 편"));
  if (l.references)
    items.push(
      l.references.length > 1
        ? "서로 참조"
        : l.references.includes(id)
          ? "본문에서 참조"
          : "이 글을 참조",
    );
  if (l.tags.length && !l.series && !l.references)
    items.push(l.tags.map((t) => "#" + t).join(" "));
  return items.join(" · ");
}

// 주요 글을 우선 배치한다. 다른 점이나 제목을 가리면 다음 위치를 시도한다.
function captions(
  points: Point[],
  w: number,
  h: number,
  active: string,
  neighbors: Set<string>,
) {
  const multi =
    new Set(points.filter((p) => p.group !== "news").map((p) => p.group)).size >
    1;
  const boxes = points.map((p) => [
    p.x - p.r - 2,
    p.y - p.r - 2,
    p.x + p.r + 2,
    p.y + p.r + 2,
  ]);
  boxes.push([w - 125, h - 55, w, h]);
  const rank = (p: Point) =>
    Number(p.id === active) * 100 +
    Number(!!labels[p.id.split("/").at(-2)!]) * 20 +
    p.degree;
  const ordered = points
    .filter(
      (p) =>
        (!active || neighbors.has(p.id)) &&
        (p.group !== "news" || p.id === active),
    )
    .sort((a, b) => rank(b) - rank(a));
  const placed = [];
  const counts = new Map<string, number>();
  for (const p of ordered) {
    if (!active && multi && (counts.get(p.group) || 0) >= 2) continue;
    const text = short(p);
    const width = Math.min(
      w - 10,
      10 + [...text].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 12 : 7), 0),
    );
    const x = Math.min(w - width / 2 - 3, Math.max(width / 2 + 3, p.x));
    for (const y of [p.y + p.r + 14, p.y - p.r - 14]) {
      if (y < 11 || y > h - 11) continue;
      const l = x - width / 2,
        r = x + width / 2;
      if (
        boxes.some(([a, b, c, d]) => a < r && c > l && b < y + 10 && d > y - 10)
      )
        continue;
      boxes.push([l, y - 11, r, y + 11]);
      placed.push(
        <text key={p.id} x={x} y={y} textAnchor="middle" dy=".34em">
          {text}
        </text>,
      );
      counts.set(p.group, (counts.get(p.group) || 0) + 1);
      break;
    }
    if (placed.length >= (w < 460 ? 5 : 10)) break;
  }
  return placed;
}

function MapView({
  nodes,
  links,
  layoutLinks,
  active,
  select,
  single,
}: {
  nodes: Article[];
  links: Link[];
  layoutLinks: Link[];
  active: string;
  select: (id: string) => void;
  single: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState([650, 500]);
  const [w, h] = size;
  const [hover, setHover] = useState("");
  const [view, setView] = useState({ x: 0, y: 0, z: 1 });
  const drag = useRef<{
    x: number;
    y: number;
    dx: number;
    dy: number;
    moved: boolean;
  }>();
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) =>
      setSize([entry.contentRect.width, entry.contentRect.height]),
    );
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);
  const points: Point[] = useMemo(() => {
    const degree = new Map<string, number>();
    for (const l of layoutLinks)
      for (const k of [l.source, l.target])
        degree.set(k, (degree.get(k) || 0) + 1);
    return positions(
      nodes.map((n) => ({ ...n, degree: degree.get(n.id) || 0 })),
      layoutLinks,
      w,
      h,
      single,
    );
  }, [nodes, layoutLinks, w, h, single]);
  const byId = new Map(points.map((p) => [p.id, p]));
  const focus = active || hover;
  const neighbors = new Set([focus]);
  for (const l of links)
    if (l.source === focus || l.target === focus)
      neighbors.add(other(l, focus));
  const reset = { x: 0, y: 0, z: 1 };
  useEffect(() => {
    setView(reset);
    setHover("");
  }, [points]);
  function zoom(factor: number) {
    const z = Math.max(1, Math.min(4, view.z * factor));
    const p = byId.get(active);
    const pivot = (axis: "x" | "y", center: number) =>
      center - (p?.[axis] ?? (center - view[axis]) / view.z) * z;
    setView(
      z === 1 ? reset : { x: pivot("x", w / 2), y: pivot("y", h / 2), z },
    );
  }
  const hovered = byId.get(hover);
  return (
    <div className="kg-map" ref={box}>
      <svg
        className="kg-net"
        role="group"
        aria-label="글 연결 지도"
        style={{ touchAction: view.z > 1 ? "none" : "pan-y" }}
        onPointerDown={(e) => {
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            dx: view.x,
            dy: view.y,
            moved: false,
          };
          if (view.z > 1) (e.target as Element).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !e.buttons || view.z === 1) return;
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y;
          if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
          if (d.moved)
            setView({
              ...view,
              x: Math.min(0, Math.max(w * (1 - view.z), d.dx + dx)),
              y: Math.min(0, Math.max(h * (1 - view.z), d.dy + dy)),
            });
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && !drag.current?.moved) select("");
        }}
      >
        <defs>
          <marker
            id="kg-arrow"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M0 0L7 3.5L0 7Z" fill="currentColor" />
          </marker>
        </defs>
        <g transform={`translate(${view.x} ${view.y}) scale(${view.z})`}>
          {links.map((l) => {
            const a = byId.get(l.source)!,
              b = byId.get(l.target)!;
            const len = Math.hypot(b.y - a.y, b.x - a.x) || 1;
            const end = (b.r + 3) / len;
            const on = focus === a.id || focus === b.id;
            return (
              <line
                key={a.id + b.id}
                className={`kg-${l.type}`}
                x1={a.x}
                y1={a.y}
                x2={b.x - (b.x - a.x) * end}
                y2={b.y - (b.y - a.y) * end}
                opacity={
                  focus
                    ? on
                      ? 1
                      : 0.065
                    : l.type === "tags"
                      ? 0.42
                      : l.type === "series"
                        ? 0.95
                        : 0.58
                }
                stroke={
                  l.type === "semantic"
                    ? "var(--kg-semantic)"
                    : l.type === "tags"
                      ? on
                        ? color(a.group)
                        : "#90a1b6"
                      : "currentColor"
                }
                markerEnd={l.series ? "url(#kg-arrow)" : undefined}
              />
            );
          })}
          {points.map((p) => (
            <g
              key={p.id}
              role="button"
              tabIndex={0}
              aria-label={p.name}
              aria-pressed={active === p.id}
              transform={`translate(${p.x} ${p.y})`}
              opacity={!focus || neighbors.has(p.id) ? 1 : 0.21}
              onPointerEnter={(e) => {
                if (e.pointerType !== "touch") setHover(p.id);
              }}
              onPointerLeave={() => setHover("")}
              onFocus={() => setHover(p.id)}
              onBlur={() => setHover("")}
              onClick={() => {
                if (!drag.current?.moved) select(p.id === active ? "" : p.id);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  select(p.id);
                }
              }}
            >
              <circle
                r={p.r + 5}
                fill={color(p.group)}
                fillOpacity={focus === p.id ? 0.25 : 0.09}
              />
              <circle
                r={p.r}
                fill={color(p.group)}
                stroke="var(--kg-bg)"
                strokeWidth="1.6"
              />
              {p.series && p.r > 6 && (
                <text className="kg-order" textAnchor="middle" dy=".34em">
                  {p.series.order + 1}
                </text>
              )}
            </g>
          ))}
          {captions(points, w, h, focus, neighbors)}
        </g>
      </svg>
      {hovered && <div className="kg-tooltip">{hovered.name}</div>}
      <div className="kg-controls">
        <button
          aria-label="확대"
          disabled={view.z >= 4}
          onClick={() => zoom(1.4)}
        >
          <Plus />
        </button>
        <button
          aria-label="축소"
          disabled={view.z <= 1}
          onClick={() => zoom(1 / 1.4)}
        >
          <Minus />
        </button>
        <button aria-label="화면에 맞추기" onClick={() => setView(reset)}>
          <Maximize />
        </button>
      </div>
    </div>
  );
}

function Graph({ data }: { data: Data }) {
  const [topic, setTopic] = useState("");
  const [news, setNews] = useState(false);
  const hasSemantic = data.links.some((l) => l.type === "semantic");
  const [semantic, setSemantic] = useState(hasSemantic);
  const [active, setActive] = useState("");
  const [query, setQuery] = useState("");
  const panel = useRef<HTMLElement>(null);
  const index = useMemo(
    () => new Map(data.nodes.map((n) => [n.id, n])),
    [data],
  );
  const { nodes, links: allLinks } = useMemo(() => {
    const visible = new Set(
      data.nodes
        .filter((n) => n.group !== "news" && (!topic || n.group === topic))
        .map((n) => n.id),
    );
    if (news)
      for (const l of data.links) {
        if (visible.has(l.source) && index.get(l.target)?.group === "news")
          visible.add(l.target);
        if (visible.has(l.target) && index.get(l.source)?.group === "news")
          visible.add(l.source);
      }
    return {
      nodes: data.nodes.filter((n) => visible.has(n.id)).reverse(),
      links: data.links
        .filter((l) => visible.has(l.source) && visible.has(l.target))
        .reverse(),
    };
  }, [data, index, topic, news]);
  // 점선만 켜고 끌 때 글의 위치와 확대 상태를 유지한다.
  const layoutLinks = useMemo(
    () => allLinks.filter((l) => l.type !== "semantic"),
    [allLinks],
  );
  const links = semantic ? allLinks : layoutLinks;
  function select(id: string) {
    setActive(id);
    setQuery("");
    if (panel.current) panel.current.scrollTop = 0;
  }
  const current = index.get(active);
  const related = data.links
    .filter((l) => l.source === active || l.target === active)
    .filter((l) => semantic || l.type !== "semantic")
    .filter((l) => news || index.get(other(l, active))?.group !== "news")
    .sort(
      (a, b) =>
        Number(!!b.series) - Number(!!a.series) ||
        Number(!!b.references) - Number(!!a.references) ||
        b.tags.length - a.tags.length ||
        (b.similarity ?? 0) - (a.similarity ?? 0),
    );
  const filtered = nodes.filter((n) =>
    (n.name + " " + (n.series?.title || ""))
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const dot = (n: Article) => <i style={{ background: color(n.group) }} />;
  function row(n: Article, why: string) {
    return (
      <button
        key={n.id}
        className="kg-entry"
        onClick={() => {
          if (!nodes.includes(n)) setTopic("");
          select(n.id);
        }}
      >
        <small>
          {dot(n)}
          {why}
        </small>
        <span>{n.name}</span>
      </button>
    );
  }
  return (
    <div className="kg">
      <header>
        <div>
          <h1>지식 그래프</h1>
          <p>점을 선택하면 연결된 글과 연결 이유를 볼 수 있습니다.</p>
        </div>
        <div className="kg-switches">
          {hasSemantic && (
            <label title="제목과 본문의 의미가 가까운 글을 점선으로 연결합니다">
              <input
                type="checkbox"
                role="switch"
                checked={semantic}
                onChange={(e) => setSemantic(e.target.checked)}
              />
              내용 유사도
            </label>
          )}
          <label title="현재 주제의 글과 연결된 뉴스만 표시합니다">
            <input
              type="checkbox"
              role="switch"
              checked={news}
              onChange={(e) => {
                setNews(e.target.checked);
                if (current?.group === "news") select("");
              }}
            />
            관련 뉴스
          </label>
        </div>
      </header>
      <div className="kg-filters" role="group" aria-label="주제 선택">
        {[
          "",
          ...Object.keys(colors).filter((k) => data.topics[k] && k !== "news"),
          ...Object.keys(data.topics).filter((k) => !colors[k]),
        ].map((k) => (
          <button
            key={k}
            aria-pressed={topic === k}
            onClick={() => {
              setTopic(k);
              select("");
            }}
          >
            {k && <i style={{ background: color(k) }} />}
            {data.topics[k] || "전체"}
          </button>
        ))}
      </div>
      <div className="kg-body">
        <div className="kg-stage">
          <MapView
            nodes={nodes}
            links={links}
            layoutLinks={layoutLinks}
            active={active}
            single={!!topic}
            select={select}
          />
          <div className="kg-key">
            <span>
              <b>⟶</b> 연재
            </span>
            <span>
              <b>━</b> 본문 참조
            </span>
            <span>
              <b>─</b> 공통 태그
            </span>
            {semantic && (
              <span>
                <i className="kg-dash" />
                내용 유사도
              </span>
            )}
            {news && (
              <span>
                <i style={{ background: colors.news }} />
                뉴스
              </span>
            )}
            <span aria-live="polite">
              {nodes.length}편 · 연결 {links.length}개
            </span>
          </div>
        </div>
        <section className="kg-panel" ref={panel} aria-label="글 탐색">
          {current ? (
            <>
              <button className="kg-back" onClick={() => select("")}>
                <ArrowLeft /> 글 목록
              </button>
              <div className="kg-selected" aria-live="polite">
                <small>
                  {dot(current)}
                  {data.topics[current.group]}
                </small>
                <h2>{current.name}</h2>
                <a href={base + current.id}>
                  글 읽기 <ArrowRight />
                </a>
              </div>
              <h3>
                연결된 글 <span>{related.length}</span>
              </h3>
              {related.some((l) => l.type === "semantic") && (
                <p className="kg-note">
                  점선은 제목과 본문을 비교해 서로 유사도 상위 두 편에 든
                  글입니다. 점수가 1에 가까울수록 내용이 비슷합니다.
                </p>
              )}
              {related.map((l) =>
                row(index.get(other(l, active))!, reason(l, active)),
              )}
              {!related.length && <p>연결된 글이 아직 없습니다.</p>}
              {topic && related.some((l) => !links.includes(l)) && (
                <button className="kg-back" onClick={() => setTopic("")}>
                  다른 주제의 연결도 지도에 표시
                </button>
              )}
            </>
          ) : (
            <>
              <h3>
                글 찾기 <span>{filtered.length}</span>
              </h3>
              <div className="kg-search">
                <Search />
                <input
                  aria-label="글 제목 또는 연재 검색"
                  value={query}
                  placeholder="제목 또는 연재 검색"
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    aria-label="검색어 지우기"
                    onClick={() => setQuery("")}
                  >
                    <X />
                  </button>
                )}
              </div>
              {filtered.map((n) =>
                row(
                  n,
                  n.series
                    ? n.series.title + " · " + (n.series.order + 1) + "편"
                    : data.topics[n.group],
                ),
              )}
              {!filtered.length && <p>현재 필터에 맞는 글이 없습니다.</p>}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

fetch(base + "/assets/data/graph-data.json?v=" + (root.dataset.version || "2"))
  .then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  })
  .then((data) => createRoot(root).render(<Graph data={data} />))
  .catch(() => {
    root.textContent =
      "그래프를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
  });
