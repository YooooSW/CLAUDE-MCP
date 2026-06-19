import type { FurnitureItem, Room } from "../types";
import { getAABB, nearestWallDistance, pointOnWall, getCorners } from "./geometry";

export const GRID_SIZE = 50; // mm
export const WALL_SNAP_THRESHOLD = 50; // mm

export function snapToGrid(value: number, size = GRID_SIZE) {
  return Math.round(value / size) * size;
}

/**
 * 벽 스냅 (§6.3): 가구 회전 바운딩의 어느 꼭짓점이라도 벽에서 50mm 이내면
 * 해당 벽에 붙인다(간격 0). 벽 스냅이 그리드 스냅보다 우선.
 */
export function applyWallSnap(item: FurnitureItem, room: Room): FurnitureItem {
  const nearest = nearestWallDistance(item, room);
  if (nearest.dist > WALL_SNAP_THRESHOLD) return item;

  const wall = pointOnWall(room, nearest.wallIndex, 0);
  // 안쪽 방향 = 폴리곤 내부 방향. 시계방향 폴리곤이면 right-hand normal이 외부 → 부호 반대.
  // 여기선 normal을 그대로 두고, 가구가 벽보다 외부에 있는지 내부에 있는지 부호로 본다.
  const corners = getCorners(item);
  // 가구 중심에서 벽 normal 방향으로의 신호. 음수면 normal 반대편(보통 내부).
  // 벽 위 점에서 가구 중심까지의 벡터를 벽 normal에 투영.
  const proj = (item.x - wall.point.x) * wall.normal.x + (item.y - wall.point.y) * wall.normal.y;

  // 가구 바운딩 중 벽 normal 방향 최댓값(가구의 '벽 쪽' 꼭짓점이 normal방향으로 얼마나 떨어져있나).
  const distances = corners.map(
    (c) => (c.x - wall.point.x) * wall.normal.x + (c.y - wall.point.y) * wall.normal.y,
  );
  const minDist = Math.min(...distances);
  const maxDist = Math.max(...distances);
  // 가구가 normal 부호 쪽(외부)에 있으면 안쪽(반대 부호)으로 끌어당김.
  // proj가 양수면 normal 방향이 외부 → -minDist로 보정해야 minDist=0.
  const shift = proj >= 0 ? -minDist : -maxDist;
  return {
    ...item,
    x: item.x + wall.normal.x * shift,
    y: item.y + wall.normal.y * shift,
  };
}

/** 그리드 스냅을 가구 중심에 적용. */
export function applyGridSnap(item: FurnitureItem): FurnitureItem {
  return { ...item, x: snapToGrid(item.x), y: snapToGrid(item.y) };
}

/**
 * §6.3: 벽 스냅 우선 → 그리드 스냅.
 * 벽 스냅이 발동했으면 그리드 스냅은 건너뜀.
 */
export function applySnaps(item: FurnitureItem, room: Room): FurnitureItem {
  const before = item;
  const wallSnapped = applyWallSnap(item, room);
  const didWallSnap = wallSnapped.x !== before.x || wallSnapped.y !== before.y;
  if (didWallSnap) return wallSnapped;
  return applyGridSnap(item);
}

/** 회전을 90도 스냅 또는 Shift 누른 상태면 15도 스냅. */
export function snapRotation(deg: number, freeMode: boolean): number {
  const step = freeMode ? 15 : 90;
  return ((Math.round(deg / step) * step) % 360 + 360) % 360;
}

/** AABB가 방 폴리곤 바운딩 안에 있는지 (느슨한 1차 필터용). */
export function aabbInRoomBounds(item: FurnitureItem, room: Room) {
  const a = getAABB(item);
  const xs = room.vertices.map((v) => v.x);
  const ys = room.vertices.map((v) => v.y);
  return (
    a.minX >= Math.min(...xs) &&
    a.maxX <= Math.max(...xs) &&
    a.minY >= Math.min(...ys) &&
    a.maxY <= Math.max(...ys)
  );
}
