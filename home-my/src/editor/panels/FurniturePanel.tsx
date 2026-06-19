"use client";

import { CATALOG } from "../lib/catalog";
import { useFloorPlanStore } from "../store";

export function FurniturePanel() {
  const addItemFromCatalog = useFloorPlanStore((s) => s.addItemFromCatalog);

  return (
    <div className="space-y-3">
      <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)]">
        가구 카탈로그
      </div>
      <ul className="space-y-1.5">
        {CATALOG.map((c) => (
          <li key={c.catalogId}>
            <button
              type="button"
              onClick={() => addItemFromCatalog(c.catalogId)}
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
      <p className="text-[11px] text-[var(--soft)] leading-relaxed">
        클릭하면 방 중앙에 추가됩니다. 추가 후 PropertyPanel에서 실제 치수로 수정할 수 있습니다.
      </p>
    </div>
  );
}
