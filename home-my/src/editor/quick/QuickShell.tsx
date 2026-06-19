"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { useQuickStore } from "./store";
import { QuickRoomForm } from "./QuickRoomForm";
import type { QuickCanvasHandle } from "./QuickCanvas";

const QuickCanvas = dynamic(() => import("./QuickCanvas"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center text-[var(--soft)] text-sm">
      캔버스 로딩 중…
    </div>
  ),
});

export function QuickShell() {
  const step = useQuickStore((s) => s.step);
  const setStep = useQuickStore((s) => s.setStep);
  const room = useQuickStore((s) => s.room);
  const boxes = useQuickStore((s) => s.boxes);
  const showGrid = useQuickStore((s) => s.showGrid);
  const toggleGrid = useQuickStore((s) => s.toggleGrid);
  const removeBox = useQuickStore((s) => s.removeBox);
  const select = useQuickStore((s) => s.select);
  const selectedId = useQuickStore((s) => s.selectedId);

  const canvasHandleRef = useRef<QuickCanvasHandle | null>(null);
  const [exporting, setExporting] = useState(false);

  const xs = room.vertices.map((v) => v.x);
  const ys = room.vertices.map((v) => v.y);
  const W = Math.max(...xs) - Math.min(...xs);
  const D = Math.max(...ys) - Math.min(...ys);

  const downloadPng = () => {
    const url = canvasHandleRef.current?.exportPng();
    if (!url) return;
    setExporting(true);
    const a = document.createElement("a");
    a.href = url;
    a.download = `my-room-${W}x${D}.png`;
    a.click();
    setTimeout(() => setExporting(false), 500);
  };

  return (
    <div className="editor-fullscreen flex flex-col h-[calc(100dvh-57px)]">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--ink)] bg-[var(--panel)] gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--soft)]">
            QUICK EDITOR · A—05
          </span>
          {step === 2 && (
            <span className="mono text-[12px] text-[var(--ink2)]">
              {W} × {D} mm · 가구 {boxes.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {step === 2 && (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="border border-[var(--line)] hover:border-[var(--ink)] px-3 py-1.5 text-[12px]"
              >
                ← 방 다시
              </button>
              <button
                type="button"
                onClick={toggleGrid}
                className={`border px-3 py-1.5 text-[12px] ${showGrid ? "border-[var(--ink)] bg-white" : "border-[var(--line)] text-[var(--ink2)]"}`}
              >
                그리드 {showGrid ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={downloadPng}
                disabled={exporting || boxes.length === 0}
                className="border border-[var(--ink)] hover:bg-white px-3 py-1.5 text-[12px] disabled:opacity-50"
              >
                {exporting ? "저장 중…" : "PNG로 저장"}
              </button>
            </>
          )}
          <Link
            href="/editor"
            className="border border-[var(--line)] hover:border-[var(--ink)] px-3 py-1.5 text-[12px] text-[var(--ink2)] hover:text-[var(--ink)]"
          >
            정밀 모드 →
          </Link>
          <Link
            href="/editor/3d"
            className="border border-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--panel)] px-3 py-1.5 text-[12px]"
          >
            3D 프로토 →
          </Link>
        </div>
      </div>

      {step === 1 ? (
        <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
          <QuickRoomForm onDone={() => setStep(2)} />
        </div>
      ) : (
        <div className="flex flex-1 min-h-0">
          <div className="relative flex-1 bg-white">
            <QuickCanvas onReady={(h) => (canvasHandleRef.current = h)} />
          </div>
          <aside className="hidden md:block w-[240px] border-l border-[var(--line)] overflow-y-auto p-4 bg-[var(--paper)]">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)] mb-3">
              배치한 가구 ({boxes.length})
            </div>
            {boxes.length === 0 ? (
              <p className="text-[12px] text-[var(--soft)] leading-relaxed">
                캔버스에 마우스를 드래그해서 박스를 그려보세요.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {boxes.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => select(b.id)}
                      className={`w-full text-left border px-2.5 py-1.5 transition-colors ${
                        selectedId === b.id
                          ? "border-[var(--accent)] bg-[var(--panel)]"
                          : "border-[var(--line)] hover:border-[var(--ink)]"
                      }`}
                    >
                      <div className="flex justify-between items-baseline">
                        <span className="text-[13px] text-[var(--ink)]">{b.label}</span>
                        <span className="mono text-[10.5px] text-[var(--soft)]">
                          {b.width}×{b.depth}
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {selectedId && (
              <button
                type="button"
                onClick={() => removeBox(selectedId)}
                className="mt-4 w-full border border-[#c64a4a] text-[#c64a4a] hover:bg-[#fde9e9] px-3 py-1.5 text-[12px]"
              >
                선택 가구 삭제
              </button>
            )}
            <div className="mt-6 pt-4 border-t border-[var(--line)] text-[11px] text-[var(--soft)] leading-relaxed">
              <p className="font-semibold mb-1.5 text-[var(--ink2)]">단축키</p>
              <ul className="space-y-1">
                <li>드래그 — 박스 그리기</li>
                <li>R — 90° 회전</li>
                <li>Delete — 삭제</li>
                <li>더블클릭 — 이름 수정</li>
              </ul>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
