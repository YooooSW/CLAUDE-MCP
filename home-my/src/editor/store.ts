"use client";

import { create } from "zustand";
import type {
  FloorPlan,
  FurnitureItem,
  Opening,
  Point,
  Room,
  ValidationFlags,
} from "./types";
import { getCatalogEntry } from "./lib/catalog";
import {
  doorBlockedBy,
  isInsideRoom,
  rectsOverlap,
} from "./lib/geometry";
import { applySnaps, snapRotation } from "./lib/snapping";

function uid(prefix = "id"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function rectRoom(width: number, depth: number): Room {
  return {
    id: uid("room"),
    height: 2400,
    vertices: [
      { x: 0, y: 0 },
      { x: width, y: 0 },
      { x: width, y: depth },
      { x: 0, y: depth },
    ],
  };
}

function lRoom(W: number, D: number, cutW: number, cutD: number): Room {
  // L자 — 우상단 코너를 잘라낸 형태. 시계방향.
  return {
    id: uid("room"),
    height: 2400,
    vertices: [
      { x: 0, y: 0 },
      { x: W - cutW, y: 0 },
      { x: W - cutW, y: cutD },
      { x: W, y: cutD },
      { x: W, y: D },
      { x: 0, y: D },
    ],
  };
}

function defaultPlan(): FloorPlan {
  return {
    id: uid("plan"),
    name: "내 방",
    room: rectRoom(4000, 3000),
    openings: [],
    items: [],
    updatedAt: new Date().toISOString(),
  };
}

type State = {
  plan: FloorPlan;
  selectedId: string | null;
  /** 가구 id → 마지막으로 경계 검사를 통과했던 위치 (경계 이탈 복원용). */
  lastValid: Record<string, { x: number; y: number; rotation: number }>;
  /** 가구 id → 현재 검증 결과. */
  flags: Record<string, ValidationFlags>;
  /** 그리드 표시 토글. */
  showGrid: boolean;
  /** 마지막 경고 메시지 (UI 표시용). */
  warning: string | null;
};

type Actions = {
  // room
  setRectRoom: (W: number, D: number) => void;
  setLRoom: (W: number, D: number, cutW: number, cutD: number) => void;
  // items
  addItemFromCatalog: (catalogId: string, x?: number, y?: number) => void;
  updateItem: (id: string, patch: Partial<FurnitureItem>) => void;
  moveItem: (id: string, x: number, y: number) => void;
  rotateItem: (id: string, deg: number, freeMode?: boolean) => void;
  commitItem: (id: string) => void; // drag 종료 시 스냅 + 검증 + 복원
  removeItem: (id: string) => void;
  // selection
  select: (id: string | null) => void;
  // openings
  addOpening: (op: Omit<Opening, "id">) => void;
  removeOpening: (id: string) => void;
  // misc
  toggleGrid: () => void;
  clearWarning: () => void;
  // persistence
  loadPlan: (p: FloorPlan) => void;
};

export const useFloorPlanStore = create<State & Actions>((set, get) => ({
  plan: defaultPlan(),
  selectedId: null,
  lastValid: {},
  flags: {},
  showGrid: true,
  warning: null,

  setRectRoom: (W, D) =>
    set((s) => ({
      plan: { ...s.plan, room: rectRoom(W, D), updatedAt: new Date().toISOString() },
    })),

  setLRoom: (W, D, cutW, cutD) =>
    set((s) => ({
      plan: {
        ...s.plan,
        room: lRoom(W, D, cutW, cutD),
        updatedAt: new Date().toISOString(),
      },
    })),

  addItemFromCatalog: (catalogId, x, y) => {
    const entry = getCatalogEntry(catalogId);
    if (!entry) return;
    const { plan } = get();
    const xs = plan.room.vertices.map((v) => v.x);
    const ys = plan.room.vertices.map((v) => v.y);
    const cx = x ?? (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = y ?? (Math.min(...ys) + Math.max(...ys)) / 2;
    const newItem: FurnitureItem = {
      id: uid("item"),
      catalogId: entry.catalogId,
      name: entry.name,
      x: cx,
      y: cy,
      rotation: 0,
      width: entry.width,
      depth: entry.depth,
      height: entry.height,
    };
    set((s) => ({
      plan: { ...s.plan, items: [...s.plan.items, newItem], updatedAt: new Date().toISOString() },
      selectedId: newItem.id,
      lastValid: {
        ...s.lastValid,
        [newItem.id]: { x: newItem.x, y: newItem.y, rotation: newItem.rotation },
      },
    }));
    // 추가 직후에도 검증해서 flags 채우기
    get().commitItem(newItem.id);
  },

  updateItem: (id, patch) =>
    set((s) => ({
      plan: {
        ...s.plan,
        items: s.plan.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
        updatedAt: new Date().toISOString(),
      },
    })),

  moveItem: (id, x, y) => get().updateItem(id, { x, y }),

  rotateItem: (id, deg, freeMode = false) => {
    const next = snapRotation(deg, freeMode);
    get().updateItem(id, { rotation: next });
  },

  commitItem: (id) => {
    const { plan, lastValid } = get();
    const item = plan.items.find((it) => it.id === id);
    if (!item) return;

    // 1) 스냅 적용
    const snapped = applySnaps(item, plan.room);

    // 2) 경계 검사 — 실패 시 마지막 유효 위치로 복원
    let finalItem = snapped;
    let outOfBounds = false;
    if (!isInsideRoom(snapped, plan.room)) {
      outOfBounds = true;
      const last = lastValid[id];
      if (last) {
        finalItem = { ...snapped, x: last.x, y: last.y, rotation: last.rotation };
      }
    }

    // 3) 겹침 검사
    const others = plan.items.filter((it) => it.id !== id);
    const overlapsList = others.filter((other) => rectsOverlap(finalItem, other));
    const overlap = overlapsList.length > 0;

    // 4) 문 막음 검사
    const doorBlocked = plan.openings.some((op) =>
      doorBlockedBy(op, plan.room, [finalItem]),
    );

    // 5) 반영
    const newItems = plan.items.map((it) => (it.id === id ? finalItem : it));
    // 이번 가구가 다른 가구들과 어떤 관계인지 flags도 갱신.
    const newFlags: Record<string, ValidationFlags> = { ...get().flags };
    newFlags[id] = { outOfBounds: false, overlap, doorBlocked }; // outOfBounds는 복원 후라 false
    // overlap된 상대도 빨강 표시되도록 갱신
    for (const o of overlapsList) {
      const prev = newFlags[o.id] ?? { outOfBounds: false, overlap: false, doorBlocked: false };
      newFlags[o.id] = { ...prev, overlap: true };
    }

    set((s) => ({
      plan: { ...s.plan, items: newItems, updatedAt: new Date().toISOString() },
      flags: newFlags,
      lastValid: {
        ...s.lastValid,
        [id]: { x: finalItem.x, y: finalItem.y, rotation: finalItem.rotation },
      },
      warning: outOfBounds
        ? "가구가 방 밖으로 나가 마지막 유효 위치로 되돌렸습니다."
        : overlap
          ? "다른 가구와 겹쳐 있습니다."
          : doorBlocked
            ? "문 스윙 영역을 가구가 막고 있습니다."
            : null,
    }));
  },

  removeItem: (id) =>
    set((s) => {
      const { [id]: _omitFlag, ...restFlags } = s.flags;
      const { [id]: _omitValid, ...restValid } = s.lastValid;
      void _omitFlag;
      void _omitValid;
      return {
        plan: {
          ...s.plan,
          items: s.plan.items.filter((it) => it.id !== id),
          updatedAt: new Date().toISOString(),
        },
        flags: restFlags,
        lastValid: restValid,
        selectedId: s.selectedId === id ? null : s.selectedId,
      };
    }),

  select: (id) => set({ selectedId: id }),

  addOpening: (op) =>
    set((s) => ({
      plan: {
        ...s.plan,
        openings: [...s.plan.openings, { ...op, id: uid("op") }],
        updatedAt: new Date().toISOString(),
      },
    })),

  removeOpening: (id) =>
    set((s) => ({
      plan: {
        ...s.plan,
        openings: s.plan.openings.filter((o) => o.id !== id),
        updatedAt: new Date().toISOString(),
      },
    })),

  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),

  clearWarning: () => set({ warning: null }),

  loadPlan: (p) => {
    const lv: State["lastValid"] = {};
    for (const it of p.items) lv[it.id] = { x: it.x, y: it.y, rotation: it.rotation };
    set({ plan: p, selectedId: null, flags: {}, lastValid: lv, warning: null });
  },
}));

// helper for tests / outside store
export function isPointInPolygon(_p: Point, _poly: Point[]): boolean {
  // re-export — leave to geometry consumers directly.
  return false;
}
