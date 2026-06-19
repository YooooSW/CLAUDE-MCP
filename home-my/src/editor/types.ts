export type Point = { x: number; y: number };

export interface Room {
  id: string;
  /** 시계방향 꼭짓점. 직사각형 4점, L자형 6점. 단위 mm. */
  vertices: Point[];
  height: number;
}

export interface Opening {
  id: string;
  type: "door" | "window";
  /** vertices[wallIndex] → vertices[wallIndex+1] 선분 위. */
  wallIndex: number;
  /** 벽 시작점에서의 거리 (mm). */
  offset: number;
  width: number;
  swing?: "in" | "out" | "none";
}

export type FurnitureCategory =
  | "bed"
  | "sofa"
  | "table"
  | "desk"
  | "chair"
  | "storage"
  | "etc";

export interface FurnitureItem {
  id: string;
  catalogId: string;
  name: string;
  /** 중심점 좌표 (mm). */
  x: number;
  y: number;
  /** 회전각 (degree). */
  rotation: number;
  width: number;
  depth: number;
  height: number;
}

export interface FloorPlan {
  id: string;
  name: string;
  room: Room;
  openings: Opening[];
  items: FurnitureItem[];
  updatedAt: string;
}

export interface CatalogEntry {
  catalogId: string;
  name: string;
  category: FurnitureCategory;
  width: number;
  depth: number;
  height: number;
}

/** 빨강 외곽선/메시지 트리거에 쓰는 검증 결과. */
export interface ValidationFlags {
  outOfBounds: boolean;
  overlap: boolean;
  doorBlocked: boolean;
}
