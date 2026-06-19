import type { FurnitureItem, Opening, Point, Room } from "../types";

/** ray-casting point-in-polygon. polygon은 닫힌 다각형 (마지막→첫 점도 변으로 봄). */
export function pointInPolygon(p: Point, polygon: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersect =
      yi > p.y !== yj > p.y &&
      p.x < ((xj - xi) * (p.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/** 회전된 가구의 4개 꼭짓점 (중심점 기준 회전, mm). */
export function getCorners(item: FurnitureItem): Point[] {
  const rad = (item.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const hw = item.width / 2;
  const hd = item.depth / 2;
  const local: Point[] = [
    { x: -hw, y: -hd },
    { x: hw, y: -hd },
    { x: hw, y: hd },
    { x: -hw, y: hd },
  ];
  return local.map((c) => ({
    x: item.x + c.x * cos - c.y * sin,
    y: item.y + c.x * sin + c.y * cos,
  }));
}

/** 가구의 축정렬 바운딩박스 (회전 반영). */
export function getAABB(item: FurnitureItem) {
  const corners = getCorners(item);
  const xs = corners.map((c) => c.x);
  const ys = corners.map((c) => c.y);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}

/** SAT: 두 회전된 사각형 겹침. */
export function rectsOverlap(a: FurnitureItem, b: FurnitureItem): boolean {
  const polyA = getCorners(a);
  const polyB = getCorners(b);
  return polygonsOverlap(polyA, polyB);
}

function polygonsOverlap(a: Point[], b: Point[]): boolean {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % poly.length];
      const normal = { x: p2.y - p1.y, y: -(p2.x - p1.x) };
      const projA = projectPolygon(a, normal);
      const projB = projectPolygon(b, normal);
      if (projA.max < projB.min || projB.max < projA.min) return false;
    }
  }
  return true;
}

function projectPolygon(poly: Point[], axis: Point) {
  let min = Infinity;
  let max = -Infinity;
  for (const p of poly) {
    const dot = p.x * axis.x + p.y * axis.y;
    if (dot < min) min = dot;
    if (dot > max) max = dot;
  }
  return { min, max };
}

/** 가구 4 꼭짓점이 모두 방 폴리곤 내부인지. (§6.4) */
export function isInsideRoom(item: FurnitureItem, room: Room): boolean {
  return getCorners(item).every((c) => pointInPolygon(c, room.vertices));
}

/** 폴리곤의 바운딩박스. */
export function polygonBounds(polygon: Point[]) {
  const xs = polygon.map((p) => p.x);
  const ys = polygon.map((p) => p.y);
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

/** 벽 i의 시작점/끝점. */
export function getWall(room: Room, wallIndex: number) {
  const n = room.vertices.length;
  return {
    start: room.vertices[wallIndex],
    end: room.vertices[(wallIndex + 1) % n],
  };
}

/** 벽 위에서 offset(mm) 떨어진 좌표 + 벽 방향 단위벡터. */
export function pointOnWall(room: Room, wallIndex: number, offset: number) {
  const { start, end } = getWall(room, wallIndex);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const t = offset / len;
  return {
    point: { x: start.x + dx * t, y: start.y + dy * t },
    dir: { x: dx / len, y: dy / len },
    normal: { x: -dy / len, y: dx / len },
    length: len,
  };
}

/** 점-선분 최소 거리 (mm). */
export function pointToSegmentDist(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const qx = a.x + dx * t;
  const qy = a.y + dy * t;
  return Math.hypot(p.x - qx, p.y - qy);
}

/** 가구의 모든 꼭짓점이 어느 벽에 가장 가까운지 + 그 거리. */
export function nearestWallDistance(item: FurnitureItem, room: Room) {
  const corners = getCorners(item);
  let best = { wallIndex: -1, dist: Infinity };
  const n = room.vertices.length;
  for (let i = 0; i < n; i++) {
    const a = room.vertices[i];
    const b = room.vertices[(i + 1) % n];
    for (const c of corners) {
      const d = pointToSegmentDist(c, a, b);
      if (d < best.dist) best = { wallIndex: i, dist: d };
    }
  }
  return best;
}

/** 문 스윙 1/4원에 가구가 침범하는지 (간이 검사 — 스윙 중심 + 반지름 width 내). */
export function doorBlockedBy(
  opening: Opening,
  room: Room,
  items: FurnitureItem[],
): boolean {
  if (opening.type !== "door") return false;
  const { point } = pointOnWall(room, opening.wallIndex, opening.offset);
  const radius = opening.width;
  for (const it of items) {
    for (const c of getCorners(it)) {
      if (Math.hypot(c.x - point.x, c.y - point.y) <= radius) return true;
    }
  }
  return false;
}
