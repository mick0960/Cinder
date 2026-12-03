import type { ModuleItem } from "../../types";

const RING_COLORS = [
  "#4cc2ff", "#a78bfa", "#4ade80", "#fbbf24", "#f472b6", "#22d3ee", "#fb923c", "#a3e635",
];

export function ringLegend(items: ModuleItem[]) {
  let ringIndex = 0;
  return items.map((item) => {
    if (item.value == null || !Number.isFinite(item.value)) return null;
    const index = ringIndex++;
    return item.color || RING_COLORS[index] || `hsl(${(index * 137.508) % 360} 75% 68%)`;
  });
}

export function ringLayout(size: 30 | 36, count: number) {
  const diameter = Math.max(size, Math.min(size + 16, 12 + count * 4));
  const center = diameter / 2;
  const outerEdge = center - 2;
  const spacing = (outerEdge - 4) / Math.max(1, count);
  const stroke = Math.min(size === 30 ? 2.4 : 2.6, spacing * 0.7);
  return { diameter, center, stroke, radius: (index: number) => outerEdge - stroke / 2 - spacing * index };
}
