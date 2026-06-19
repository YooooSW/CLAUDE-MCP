"use client";

import { create } from "zustand";
import type { Room } from "../types";

export interface QuickBox {
  id: string;
  label: string;
  /** 중심점 mm */
  x: number;
  y: number;
  width: number; // mm
  depth: number; // mm
  rotation: number; // degree
}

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

type State = {
  room: Room;
  boxes: QuickBox[];
  selectedId: string | null;
  /** 라벨 입력 대기 중인 박스 id. 캔버스에 input 오버레이 띄움. */
  pendingLabelId: string | null;
  showGrid: boolean;
  step: 1 | 2;
};

type Actions = {
  setRectRoom: (W: number, D: number) => void;
  setLRoom: (W: number, D: number, cutW: number, cutD: number) => void;
  setStep: (s: 1 | 2) => void;

  addBox: (b: Omit<QuickBox, "id" | "label">) => string;
  updateBox: (id: string, patch: Partial<QuickBox>) => void;
  setLabel: (id: string, label: string) => void;
  finishLabel: () => void;
  rotateBox: (id: string, by?: number) => void;
  removeBox: (id: string) => void;

  select: (id: string | null) => void;
  toggleGrid: () => void;

  reset: () => void;
};

export const useQuickStore = create<State & Actions>((set) => ({
  room: rectRoom(4000, 3000),
  boxes: [],
  selectedId: null,
  pendingLabelId: null,
  showGrid: true,
  step: 1,

  setRectRoom: (W, D) => set({ room: rectRoom(W, D), boxes: [], selectedId: null }),
  setLRoom: (W, D, cutW, cutD) =>
    set({
      room: lRoom(W, D, Math.min(cutW, W - 500), Math.min(cutD, D - 500)),
      boxes: [],
      selectedId: null,
    }),

  setStep: (s) => set({ step: s }),

  addBox: (b) => {
    const id = uid("box");
    const nextLabel = `가구`;
    set((s) => ({
      boxes: [...s.boxes, { ...b, id, label: nextLabel, rotation: 0 }],
      selectedId: id,
      pendingLabelId: id,
    }));
    return id;
  },

  updateBox: (id, patch) =>
    set((s) => ({ boxes: s.boxes.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),

  setLabel: (id, label) =>
    set((s) => ({ boxes: s.boxes.map((b) => (b.id === id ? { ...b, label } : b)) })),

  finishLabel: () => set({ pendingLabelId: null }),

  rotateBox: (id, by = 90) =>
    set((s) => ({
      boxes: s.boxes.map((b) =>
        b.id === id ? { ...b, rotation: (b.rotation + by) % 360 } : b,
      ),
    })),

  removeBox: (id) =>
    set((s) => ({
      boxes: s.boxes.filter((b) => b.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
      pendingLabelId: s.pendingLabelId === id ? null : s.pendingLabelId,
    })),

  select: (id) => set({ selectedId: id }),

  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),

  reset: () =>
    set({
      room: rectRoom(4000, 3000),
      boxes: [],
      selectedId: null,
      pendingLabelId: null,
      step: 1,
    }),
}));
