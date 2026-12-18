import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
} from 'd3-force';

// 주제별 중심점으로 당기되, 직접 참조와 연재 관계는 거리를 좁힌다.
// 계산은 데이터나 필터가 바뀔 때만 하고, 선택이나 확대 시에는 위치를 유지한다.
const centers = {
  'ai-engineering': [0.25, 0.31],
  'ai-architecture': [0.6, 0.26],
  software: [0.68, 0.69],
  field: [0.87, 0.29],
  leadership: [0.23, 0.64],
  career: [0.34, 0.77],
  essay: [0.22, 0.84],
  reviews: [0.47, 0.67],
  portfolio: [0.1, 0.68],
  other: [0.5, 0.5],
};

export function positions(nodes, links, width, height, single) {
  const compact = width < 460;
  const radius = (d) =>
    d.group === 'news'
      ? 3
      : (5 + Math.sqrt(d.degree) * 1.8) * (compact ? 0.83 : 1);
  const points = nodes.map((d, i) => {
    const [u, v] = single ? [0.5, 0.5] : centers[d.group] || [0.5, 0.5];
    const cx = width * u,
      cy = height * v;
    return {
      ...d,
      cx,
      cy,
      r: radius(d),
      x: cx + 25 * Math.cos(i * 2.4),
      y: cy + 25 * Math.sin(i * 2.4),
    };
  });
  // 같은 주제 안에서 이어지는 연재는 읽는 순서대로 한 줄에 고정한다.
  const series = new Map();
  for (const p of points) {
    if (!p.series) continue;
    if (!series.has(p.series.title)) series.set(p.series.title, []);
    series.get(p.series.title).push(p);
  }
  for (const chain of series.values()) {
    if (chain.length < 3 || chain.some((p) => p.group !== chain[0].group))
      continue;
    chain.sort((a, b) => a.series.order - b.series.order);
    chain.forEach((p, i) => {
      const offset = (i - (chain.length - 1) / 2) * (single ? 62 : 47);
      p.fx = p.cx + (compact ? 0 : offset);
      p.fy = p.cy + (compact ? offset : 0);
    });
  }
  const simulation = forceSimulation(points)
    .stop()
    .force(
      'x',
      forceX((d) => d.cx).strength((d) => (d.group === 'news' ? 0.005 : 0.16)),
    )
    .force(
      'y',
      forceY((d) => d.cy).strength((d) => (d.group === 'news' ? 0.005 : 0.16)),
    )
    .force(
      'repel',
      forceManyBody().strength((d) => (d.group === 'news' ? -10 : -85)),
    )
    .force(
      'links',
      forceLink(links.map((l) => ({ ...l })))
        .id((d) => d.id)
        .distance((l) => (l.type === 'series' ? 57 : 78))
        .strength((l) =>
          l.source.group === 'news'
            ? 0.28
            : l.type === 'series'
              ? 0.55
              : l.type === 'reference'
                ? 0.14
                : 0.045,
        ),
    )
    .force(
      'spacing',
      forceCollide((d) => d.r + (d.group === 'news' ? 2 : 9)).iterations(3),
    );
  simulation.tick(160);
  const fit = (axis, size, pad) => {
    const vals = points.map((p) => p[axis]);
    const min = Math.min(...vals),
      max = Math.max(...vals);
    for (const p of points)
      p[axis] =
        min === max
          ? size / 2
          : pad + ((p[axis] - min) / (max - min)) * (size - 2 * pad);
  };
  fit('x', width, 35);
  fit('y', height - 28, 36);
  return points;
}
