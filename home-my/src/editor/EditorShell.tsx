"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { RoomSetupForm } from "./panels/RoomSetupForm";
import { FurniturePanel } from "./panels/FurniturePanel";
import { PropertyPanel } from "./panels/PropertyPanel";
import { OpeningPanel } from "./panels/OpeningPanel";
import { useFloorPlanStore } from "./store";
import {
  downloadAsJson,
  loadFromLocalStorage,
  readJsonFile,
  saveToLocalStorage,
} from "./lib/persistence";

const Canvas2DView = dynamic(() => import("./canvas/Canvas2DView"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center text-[var(--soft)] text-sm">
      캔버스 로딩 중…
    </div>
  ),
});

export function EditorShell() {
  const plan = useFloorPlanStore((s) => s.plan);
  const showGrid = useFloorPlanStore((s) => s.showGrid);
  const toggleGrid = useFloorPlanStore((s) => s.toggleGrid);
  const warning = useFloorPlanStore((s) => s.warning);
  const clearWarning = useFloorPlanStore((s) => s.clearWarning);
  const loadPlan = useFloorPlanStore((s) => s.loadPlan);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // mount 시 localStorage에서 복원 시도
  useEffect(() => {
    const saved = loadFromLocalStorage();
    if (saved) loadPlan(saved);
  }, [loadPlan]);

  // 경고 토스트 자동 사라짐
  useEffect(() => {
    if (!warning) return;
    const t = setTimeout(clearWarning, 3000);
    return () => clearTimeout(t);
  }, [warning, clearWarning]);

  // 방 치수 요약
  const xs = plan.room.vertices.map((v) => v.x);
  const ys = plan.room.vertices.map((v) => v.y);
  const W = Math.max(...xs) - Math.min(...xs);
  const D = Math.max(...ys) - Math.min(...ys);

  const handleLoadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const p = await readJsonFile(f);
      loadPlan(p);
    } catch {
      alert("파일을 읽을 수 없습니다.");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="editor-fullscreen flex flex-col h-[calc(100dvh-57px)]">
      {/* 툴바 */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--ink)] bg-[var(--panel)] gap-3">
        <div className="flex items-center gap-3">
          <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--soft)]">
            EDITOR · A—04
          </span>
          <span className="mono text-[12px] text-[var(--ink2)]">
            {W} × {D} mm
          </span>
          <Link
            href="/editor/quick"
            className="text-[11px] tracking-[0.06em] text-[var(--accent-ink)] hover:underline"
          >
            ← 빠른 모드
          </Link>
          <Link
            href="/editor/3d"
            className="text-[11px] tracking-[0.06em] text-[var(--accent-ink)] hover:underline"
          >
            3D 프로토 →
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleGrid}
            className={`border px-3 py-1.5 text-[12px] ${showGrid ? "border-[var(--ink)] bg-white" : "border-[var(--line)] text-[var(--ink2)]"}`}
          >
            그리드 {showGrid ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={() => saveToLocalStorage(plan)}
            className="border border-[var(--ink)] hover:bg-white px-3 py-1.5 text-[12px]"
          >
            저장
          </button>
          <button
            type="button"
            onClick={() => downloadAsJson(plan)}
            className="border border-[var(--ink)] hover:bg-white px-3 py-1.5 text-[12px]"
          >
            JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="border border-[var(--ink)] hover:bg-white px-3 py-1.5 text-[12px]"
          >
            불러오기
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleLoadFile}
          />
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* 좌측 패널 */}
        <aside className="w-[260px] border-r border-[var(--line)] overflow-y-auto p-4 space-y-6 bg-[var(--paper)]">
          <RoomSetupForm />
          <div className="border-t border-[var(--line)] pt-5">
            <FurniturePanel />
          </div>
          <div className="border-t border-[var(--line)] pt-5">
            <OpeningPanel />
          </div>
        </aside>

        {/* 캔버스 */}
        <div className="relative flex-1 bg-white">
          <Canvas2DView />
          {warning && (
            <div className="absolute left-1/2 -translate-x-1/2 top-3 bg-[#fde9e9] border border-[#c64a4a] text-[#7a2c2c] text-[12px] px-3 py-1.5">
              {warning}
            </div>
          )}
        </div>

        {/* 우측 패널 */}
        <aside className="w-[260px] border-l border-[var(--line)] overflow-y-auto p-4 bg-[var(--paper)]">
          <PropertyPanel />
        </aside>
      </div>
    </div>
  );
}
