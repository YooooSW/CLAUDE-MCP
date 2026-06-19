"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect } from "react";
import { CATALOG } from "../lib/catalog";
import { useThreeStore } from "./store";

const Scene3D = dynamic(() => import("./Scene3D"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center text-[var(--soft)] text-sm">
      3D 씬 로딩 중…
    </div>
  ),
});

export function Shell3D() {
  const room = useThreeStore((s) => s.room);
  const items = useThreeStore((s) => s.items);
  const showGrid = useThreeStore((s) => s.showGrid);
  const toggleGrid = useThreeStore((s) => s.toggleGrid);
  const mode = useThreeStore((s) => s.transformMode);
  const setMode = useThreeStore((s) => s.setTransformMode);
  const addFromCatalog = useThreeStore((s) => s.addFromCatalog);
  const selectedId = useThreeStore((s) => s.selectedId);
  const selected = useThreeStore((s) =>
    s.items.find((it) => it.id === s.selectedId),
  );
  const updateItem = useThreeStore((s) => s.updateItem);
  const removeItem = useThreeStore((s) => s.removeItem);
  const setRoom = useThreeStore((s) => s.setRoom);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const tag = t?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || t?.isContentEditable) return;
      if (e.key === "g") setMode("translate");
      else if (e.key === "r") setMode("rotate");
      else if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        removeItem(selectedId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setMode, selectedId, removeItem]);

  return (
    <div className="editor-fullscreen flex flex-col h-[calc(100dvh-57px)]">
      {/* 툴바 */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--ink)] bg-[var(--panel)] gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--soft)]">
            3D PROTOTYPE · A—06
          </span>
          <span className="mono text-[12px] text-[var(--ink2)]">
            {room.width}×{room.depth}×{room.height} mm · 가구 {items.length}
          </span>
          <Link
            href="/editor/quick"
            className="text-[11px] tracking-[0.06em] text-[var(--accent-ink)] hover:underline"
          >
            ← 2D 모드
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex border border-[var(--ink)]">
            <button
              type="button"
              onClick={() => setMode("translate")}
              className={`px-3 py-1.5 text-[12px] ${mode === "translate" ? "bg-[var(--ink)] text-white" : "text-[var(--ink2)]"}`}
            >
              이동 (G)
            </button>
            <button
              type="button"
              onClick={() => setMode("rotate")}
              className={`px-3 py-1.5 text-[12px] border-l border-[var(--ink)] ${mode === "rotate" ? "bg-[var(--ink)] text-white" : "text-[var(--ink2)]"}`}
            >
              회전 (R)
            </button>
          </div>
          <button
            type="button"
            onClick={toggleGrid}
            className={`border px-3 py-1.5 text-[12px] ${showGrid ? "border-[var(--ink)] bg-white" : "border-[var(--line)] text-[var(--ink2)]"}`}
          >
            그리드 {showGrid ? "ON" : "OFF"}
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* 좌측 카탈로그 */}
        <aside className="w-[240px] border-r border-[var(--line)] overflow-y-auto p-4 space-y-5 bg-[var(--paper)]">
          <div className="space-y-3">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)]">
              방 치수 (mm)
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <NumField
                small
                label="W"
                value={room.width}
                onChange={(n) => setRoom(n, room.depth, room.height)}
              />
              <NumField
                small
                label="D"
                value={room.depth}
                onChange={(n) => setRoom(room.width, n, room.height)}
              />
              <NumField
                small
                label="H"
                value={room.height}
                onChange={(n) => setRoom(room.width, room.depth, n)}
              />
            </div>
          </div>

          <div className="border-t border-[var(--line)] pt-5 space-y-2">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)]">
              가구 추가
            </div>
            <ul className="space-y-1.5">
              {CATALOG.map((c) => (
                <li key={c.catalogId}>
                  <button
                    type="button"
                    onClick={() => addFromCatalog(c.catalogId)}
                    className="w-full flex justify-between items-center text-left border border-[var(--line)] hover:border-[var(--accent)] hover:bg-[var(--panel)] px-3 py-2 transition-colors"
                  >
                    <span className="text-[13px] text-[var(--ink)]">{c.name}</span>
                    <span className="mono text-[10.5px] text-[var(--soft)]">
                      {c.width}×{c.depth}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-[var(--soft)] leading-relaxed pt-2">
              방 중앙에 추가됩니다. G(이동) / R(회전) / Delete(삭제). 마우스로 카메라 회전·줌.
            </p>
          </div>
        </aside>

        {/* 캔버스 */}
        <div className="relative flex-1 bg-white">
          <Scene3D />
          {items.length === 0 && (
            <div className="absolute inset-0 pointer-events-none flex items-end justify-center pb-12">
              <div className="text-center text-[var(--soft)] text-[12px] bg-white/70 backdrop-blur px-4 py-2 border border-[var(--line)]">
                좌측에서 가구를 추가해보세요.
              </div>
            </div>
          )}
        </div>

        {/* 우측 속성 */}
        <aside className="w-[240px] border-l border-[var(--line)] overflow-y-auto p-4 bg-[var(--paper)]">
          {!selected ? (
            <div className="space-y-2">
              <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)]">
                속성
              </div>
              <p className="text-[12px] text-[var(--soft)] leading-relaxed">
                씬에서 가구를 클릭하면 여기서 수치를 직접 수정할 수 있습니다.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)]">
                속성
              </div>
              <label className="block">
                <span className="block text-[10px] uppercase tracking-[0.12em] text-[var(--soft)] mb-1">
                  이름
                </span>
                <input
                  type="text"
                  value={selected.name}
                  onChange={(e) => updateItem(selected.id, { name: e.target.value })}
                  className="w-full border border-[var(--line)] bg-white text-[13px] px-2.5 py-1.5 focus:outline-none focus:border-[var(--ink)]"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <NumField
                  label="X (mm)"
                  value={Math.round(selected.x)}
                  onChange={(n) => updateItem(selected.id, { x: n })}
                />
                <NumField
                  label="Z (mm)"
                  value={Math.round(selected.z)}
                  onChange={(n) => updateItem(selected.id, { z: n })}
                />
                <NumField
                  label="W (mm)"
                  value={selected.width}
                  step={50}
                  onChange={(n) => updateItem(selected.id, { width: n })}
                />
                <NumField
                  label="D (mm)"
                  value={selected.depth}
                  step={50}
                  onChange={(n) => updateItem(selected.id, { depth: n })}
                />
                <NumField
                  label="H (mm)"
                  value={selected.height}
                  step={50}
                  onChange={(n) => updateItem(selected.id, { height: n })}
                />
                <NumField
                  label="회전 (°)"
                  value={Math.round(selected.rotationY)}
                  step={15}
                  onChange={(n) => updateItem(selected.id, { rotationY: n })}
                />
              </div>
              <label className="block">
                <span className="block text-[10px] uppercase tracking-[0.12em] text-[var(--soft)] mb-1">
                  색상
                </span>
                <input
                  type="color"
                  value={selected.color}
                  onChange={(e) => updateItem(selected.id, { color: e.target.value })}
                  className="w-full h-9 border border-[var(--line)] cursor-pointer bg-white"
                />
              </label>
              <button
                type="button"
                onClick={() => removeItem(selected.id)}
                className="w-full border border-[#c64a4a] text-[#c64a4a] hover:bg-[#fde9e9] px-3 py-1.5 text-[12px]"
              >
                삭제
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function NumField({
  label,
  value,
  onChange,
  step = 10,
  small = false,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  small?: boolean;
}) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-[0.12em] text-[var(--soft)] mb-1">
        {label}
      </span>
      <input
        type="number"
        value={value}
        step={step}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n)) onChange(n);
        }}
        className={`w-full border border-[var(--line)] bg-white mono px-2 py-1 focus:outline-none focus:border-[var(--ink)] ${small ? "text-[12px]" : "text-[13px]"}`}
      />
    </label>
  );
}
