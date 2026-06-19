"use client";

import type { FloorPlan } from "../types";

const LS_KEY = "homemy.floorplan.v1";

export function saveToLocalStorage(plan: FloorPlan) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(plan));
  } catch {
    /* quota or private mode — ignore */
  }
}

export function loadFromLocalStorage(): FloorPlan | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as FloorPlan;
  } catch {
    return null;
  }
}

export function downloadAsJson(plan: FloorPlan) {
  const blob = new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${plan.name || "floorplan"}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function readJsonFile(file: File): Promise<FloorPlan> {
  const text = await file.text();
  return JSON.parse(text) as FloorPlan;
}
