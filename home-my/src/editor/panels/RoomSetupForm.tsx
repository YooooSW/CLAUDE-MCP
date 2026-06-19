"use client";

import { useState } from "react";
import { useFloorPlanStore } from "../store";

type Shape = "rect" | "l";

export function RoomSetupForm() {
  const setRectRoom = useFloorPlanStore((s) => s.setRectRoom);
  const setLRoom = useFloorPlanStore((s) => s.setLRoom);

  const [shape, setShape] = useState<Shape>("rect");
  const [W, setW] = useState(4000);
  const [D, setD] = useState(3000);
  const [cutW, setCutW] = useState(1500);
  const [cutD, setCutD] = useState(1200);

  const apply = () => {
    if (shape === "rect") setRectRoom(W, D);
    else setLRoom(W, D, Math.min(cutW, W - 500), Math.min(cutD, D - 500));
  };

  return (
    <div className="space-y-4">
      <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)]">
        방 설정
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setShape("rect")}
          className={`flex-1 border px-3 py-2 text-[12px] ${shape === "rect" ? "border-[var(--ink)] bg-[var(--panel)]" : "border-[var(--line)] text-[var(--ink2)]"}`}
        >
          직사각형
        </button>
        <button
          type="button"
          onClick={() => setShape("l")}
          className={`flex-1 border px-3 py-2 text-[12px] ${shape === "l" ? "border-[var(--ink)] bg-[var(--panel)]" : "border-[var(--line)] text-[var(--ink2)]"}`}
        >
          L자형
        </button>
      </div>

      <NumField label="전체 가로 W (mm)" value={W} onChange={setW} min={1000} max={20000} />
      <NumField label="전체 세로 D (mm)" value={D} onChange={setD} min={1000} max={20000} />

      {shape === "l" && (
        <>
          <NumField label="잘린 코너 가로 (mm)" value={cutW} onChange={setCutW} min={500} max={W - 500} />
          <NumField label="잘린 코너 세로 (mm)" value={cutD} onChange={setCutD} min={500} max={D - 500} />
          <p className="text-[11px] text-[var(--soft)] leading-relaxed">
            ※ 우상단 코너가 잘린 L자로 생성됩니다.
          </p>
        </>
      )}

      <button
        type="button"
        onClick={apply}
        className="w-full bg-[var(--accent)] hover:bg-[var(--accent-ink)] text-white text-[13px] font-bold py-2 transition-colors"
      >
        방 적용
      </button>
    </div>
  );
}

function NumField({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-[0.12em] text-[var(--soft)] mb-1">
        {label}
      </span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={50}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (!Number.isFinite(n)) return;
          onChange(n);
        }}
        className="w-full border border-[var(--line)] bg-white text-[14px] mono px-2.5 py-1.5 focus:outline-none focus:border-[var(--ink)]"
      />
    </label>
  );
}
