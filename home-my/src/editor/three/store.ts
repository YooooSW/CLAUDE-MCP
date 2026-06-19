"use client";

import { create } from "zustand";
import { CATALOG } from "../lib/catalog";
import type { FurnitureCategory } from "../types";

/**
 * 단위: 저장은 mm. three에 넘길 때 /1000 변환해 m 단위로 사용.
 */

export interface Room3D {
  /** mm. 직사각형 룸 한정 (1주 프로토). */
  width: number;
  depth: number;
  height: number;
}

export interface Furniture3D {
  id: string;
  catalogId: string;
  name: string;
  category: FurnitureCategory;
  /** mm — 바닥 위 중심점 좌표. y는 바닥에 붙음 (0). */
  x: number;
  z: number;
  /** mm */
  width: number;
  depth: number;
  height: number;
  /** Y축 회전 (도). */
  rotationY: number;
  color: string;
}

const CATEGORY_COLOR: Record<FurnitureCategory, string> = {
  bed: "#b89c7a",
  sofa: "#7a8a9c",
  table: "#a89576",
  desk: "#8a7d68",
  chair: "#9a8c7e",
  storage: "#6e655a",
  etc: "#888",
};

function uid(prefix = "id"): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

type State = {
  room: Room3D;
  items: Furniture3D[];
  selectedId: string | null;
  /** 'translate' | 'rotate'  */
  transformMode: "translate" | "rotate";
  showGrid: boolean;
};

type Actions = {
  setRoom: (W: number, D: number, H: number) => void;
  addFromCatalog: (catalogId: string) => void;
  updateItem: (id: string, patch: Partial<Furniture3D>) => void;
  removeItem: (id: string) => void;
  select: (id: string | null) => void;
  setTransformMode: (m: "translate" | "rotate") => void;
  toggleGrid: () => void;
};

export const useThreeStore = create<State & Actions>((set, get) => ({
  room: { width: 4000, depth: 3000, height: 2400 },
  items: [],
  selectedId: null,
  transformMode: "translate",
  showGrid: true,

  setRoom: (W, D, H) =>
    set({ room: { width: W, depth: D, height: H } }),

  addFromCatalog: (catalogId) => {
    const entry = CATALOG.find((c) => c.catalogId === catalogId);
    if (!entry) return;
    const { room } = get();
    const newItem: Furniture3D = {
      id: uid("item3d"),
      catalogId: entry.catalogId,
      name: entry.name,
      category: entry.category,
      x: room.width / 2,
      z: room.depth / 2,
      width: entry.width,
      depth: entry.depth,
      height: entry.height,
      rotationY: 0,
      color: CATEGORY_COLOR[entry.category],
    };
    set((s) => ({ items: [...s.items, newItem], selectedId: newItem.id }));
  },

  updateItem: (id, patch) =>
    set((s) => ({
      items: s.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    })),

  removeItem: (id) =>
    set((s) => ({
      items: s.items.filter((it) => it.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  select: (id) => set({ selectedId: id }),

  setTransformMode: (m) => set({ transformMode: m }),

  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
}));
