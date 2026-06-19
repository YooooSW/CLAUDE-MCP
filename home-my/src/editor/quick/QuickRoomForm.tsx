"use client";

import { useState } from "react";
import { useQuickStore } from "./store";

type Shape = "rect" | "l";

export function QuickRoomForm({ onDone }: { onDone: () => void }) {
  const setRectRoom = useQuickStore((s) => s.setRectRoom);
  const setLRoom = useQuickStore((s) => s.setLRoom);

  const [shape, setShape] = useState<Shape>("rect");
  const [W, setW] = useState(4000);
  const [D, setD] = useState(3000);
  const [cutW, setCutW] = useState(1500);
  const [cutD, setCutD] = useState(1200);

  const apply = () => {
    if (shape === "rect") setRectRoom(W, D);
    else setLRoom(W, D, cutW, cutD);
    onDone();
  };

  return (
    <div className="max-w-md w-full space-y-5">
      <div>
        <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)] mb-1">
          STEP 1 of 2
        </div>
        <h2 className="text-[24px] font-bold tracking-[-0.02em]">방의 치수를 입력하세요</h2>
        <p className="text-[13px] text-[var(--soft)] mt-1.5 leading-relaxed">
          줄자로 잰 실제 치수를 mm로 입력합니다. 1m = 1000mm.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setShape("rect")}
          className={`flex-1 border px-3 py-2 text-[13px] ${shape === "rect" ? "border-[var(--ink)] bg-[var(--panel)]" : "border-[var(--line)] text-[var(--ink2)]"}`}
        >
          직사각형
        </button>
        <button
          type="button"
          onClick={() => setShape("l")}
          className={`flex-1 border px-3 py-2 text-[13px] ${shape === "l" ? "border-[var(--ink)] bg-[var(--panel)]" : "border-[var(--line)] text-[var(--ink2)]"}`}
        >
          L자형
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <NumField label="가로 W (mm)" value={W} onChange={setW} min={1000} max={20000} />
        <NumField label="세로 D (mm)" value={D} onChange={setD} min={1000} max={20000} />
        {shape === "l" && (
          <>
            <NumField label="잘린 코너 가로" value={cutW} onChange={setCutW} min={500} max={W - 500} />
            <NumField label="잘린 코너 세로" value={cutD} onChange={setCutD} min={500} max={D - 500} />
          </>
        )}
      </div>

      {shape === "l" && (
        <p className="text-[11px] text-[var(--soft)]">
          ※ 우상단 코너가 잘린 L자입니다.
        </p>
      )}

      <button
        type="button"
        onClick={apply}
        className="w-full bg-[var(--accent)] hover:bg-[var(--accent-ink)] text-white text-[14px] font-bold py-3 transition-colors"
      >
        다음 — 가구 그리기 →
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
          if (Number.isFinite(n)) onChange(n);
        }}
        className="w-full border border-[var(--line)] bg-white text-[14px] mono px-2.5 py-1.5 focus:outline-none focus:border-[var(--ink)]"
      />
    </label>
  );
}
