"use client";

import { useState } from "react";
import { useFloorPlanStore } from "../store";

export function OpeningPanel() {
  const room = useFloorPlanStore((s) => s.plan.room);
  const openings = useFloorPlanStore((s) => s.plan.openings);
  const addOpening = useFloorPlanStore((s) => s.addOpening);
  const removeOpening = useFloorPlanStore((s) => s.removeOpening);

  const [type, setType] = useState<"door" | "window">("door");
  const [wallIndex, setWallIndex] = useState(0);
  const [offset, setOffset] = useState(500);
  const [width, setWidth] = useState(900);

  const wallCount = room.vertices.length;

  return (
    <div className="space-y-3">
      <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)]">
        문 / 창문
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setType("door")}
          className={`flex-1 border px-2 py-1.5 text-[12px] ${type === "door" ? "border-[var(--ink)] bg-[var(--panel)]" : "border-[var(--line)] text-[var(--ink2)]"}`}
        >
          문
        </button>
        <button
          type="button"
          onClick={() => setType("window")}
          className={`flex-1 border px-2 py-1.5 text-[12px] ${type === "window" ? "border-[var(--ink)] bg-[var(--panel)]" : "border-[var(--line)] text-[var(--ink2)]"}`}
        >
          창문
        </button>
      </div>

      <label className="block">
        <span className="block text-[10px] uppercase tracking-[0.12em] text-[var(--soft)] mb-1">
          벽 번호 (0 ~ {wallCount - 1})
        </span>
        <input
          type="number"
          value={wallIndex}
          min={0}
          max={wallCount - 1}
          onChange={(e) => setWallIndex(Math.max(0, Math.min(wallCount - 1, Number(e.target.value))))}
          className="w-full border border-[var(--line)] bg-white text-[13px] mono px-2 py-1 focus:outline-none focus:border-[var(--ink)]"
        />
      </label>
      <label className="block">
        <span className="block text-[10px] uppercase tracking-[0.12em] text-[var(--soft)] mb-1">
          벽 시작에서 offset (mm)
        </span>
        <input
          type="number"
          value={offset}
          step={50}
          onChange={(e) => setOffset(Number(e.target.value))}
          className="w-full border border-[var(--line)] bg-white text-[13px] mono px-2 py-1 focus:outline-none focus:border-[var(--ink)]"
        />
      </label>
      <label className="block">
        <span className="block text-[10px] uppercase tracking-[0.12em] text-[var(--soft)] mb-1">
          폭 (mm)
        </span>
        <input
          type="number"
          value={width}
          step={50}
          onChange={(e) => setWidth(Number(e.target.value))}
          className="w-full border border-[var(--line)] bg-white text-[13px] mono px-2 py-1 focus:outline-none focus:border-[var(--ink)]"
        />
      </label>

      <button
        type="button"
        onClick={() =>
          addOpening({
            type,
            wallIndex,
            offset,
            width,
            swing: type === "door" ? "in" : "none",
          })
        }
        className="w-full bg-[var(--ink)] text-white text-[13px] font-semibold py-2 hover:bg-[var(--accent-ink)]"
      >
        추가
      </button>

      {openings.length > 0 && (
        <ul className="space-y-1.5 pt-2">
          {openings.map((o) => (
            <li
              key={o.id}
              className="flex justify-between items-center text-[12px] border border-[var(--line)] px-2.5 py-1.5"
            >
              <span>
                {o.type === "door" ? "문" : "창"} · 벽 {o.wallIndex} · {o.offset}mm
              </span>
              <button
                type="button"
                onClick={() => removeOpening(o.id)}
                className="text-[11px] text-[#c64a4a] hover:underline"
              >
                삭제
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
