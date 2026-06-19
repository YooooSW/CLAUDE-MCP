"use client";

import { useFloorPlanStore } from "../store";

export function PropertyPanel() {
  const selectedId = useFloorPlanStore((s) => s.selectedId);
  const item = useFloorPlanStore((s) =>
    s.plan.items.find((it) => it.id === s.selectedId),
  );
  const updateItem = useFloorPlanStore((s) => s.updateItem);
  const rotateItem = useFloorPlanStore((s) => s.rotateItem);
  const commitItem = useFloorPlanStore((s) => s.commitItem);
  const removeItem = useFloorPlanStore((s) => s.removeItem);
  const flag = useFloorPlanStore((s) => (s.selectedId ? s.flags[s.selectedId] : undefined));

  if (!selectedId || !item) {
    return (
      <div className="space-y-2">
        <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)]">
          속성
        </div>
        <p className="text-[12px] text-[var(--soft)] leading-relaxed">
          캔버스에서 가구를 선택하면 여기서 수치를 직접 수정할 수 있습니다.
        </p>
      </div>
    );
  }

  const commit = () => commitItem(item.id);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--soft)]">
          속성
        </div>
        {flag && (flag.overlap || flag.doorBlocked) && (
          <span className="text-[10px] text-[#c64a4a]">
            {flag.overlap ? "겹침" : "문 막힘"}
          </span>
        )}
      </div>

      <label className="block">
        <span className="block text-[10px] uppercase tracking-[0.12em] text-[var(--soft)] mb-1">
          이름
        </span>
        <input
          type="text"
          value={item.name}
          onChange={(e) => updateItem(item.id, { name: e.target.value })}
          className="w-full border border-[var(--line)] bg-white text-[13px] px-2.5 py-1.5 focus:outline-none focus:border-[var(--ink)]"
        />
      </label>

      <div className="grid grid-cols-2 gap-2">
        <NumField
          label="X (mm)"
          value={Math.round(item.x)}
          onChange={(n) => updateItem(item.id, { x: n })}
          onBlur={commit}
        />
        <NumField
          label="Y (mm)"
          value={Math.round(item.y)}
          onChange={(n) => updateItem(item.id, { y: n })}
          onBlur={commit}
        />
        <NumField
          label="W (mm)"
          value={item.width}
          onChange={(n) => updateItem(item.id, { width: n })}
          onBlur={commit}
          step={50}
        />
        <NumField
          label="D (mm)"
          value={item.depth}
          onChange={(n) => updateItem(item.id, { depth: n })}
          onBlur={commit}
          step={50}
        />
        <NumField
          label="H (mm)"
          value={item.height}
          onChange={(n) => updateItem(item.id, { height: n })}
          onBlur={commit}
          step={50}
        />
        <NumField
          label="회전 (°)"
          value={Math.round(item.rotation)}
          onChange={(n) => rotateItem(item.id, n, true)}
          onBlur={commit}
          step={15}
        />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => rotateItem(item.id, item.rotation + 90)}
          className="flex-1 border border-[var(--line)] hover:border-[var(--ink)] px-2 py-1.5 text-[12px]"
        >
          +90°
        </button>
        <button
          type="button"
          onClick={() => removeItem(item.id)}
          className="border border-[#c64a4a] text-[#c64a4a] hover:bg-[#fde9e9] px-3 py-1.5 text-[12px]"
        >
          삭제
        </button>
      </div>
    </div>
  );
}

function NumField({
  label,
  value,
  onChange,
  onBlur,
  step = 10,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  onBlur?: () => void;
  step?: number;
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
        onBlur={onBlur}
        className="w-full border border-[var(--line)] bg-white text-[13px] mono px-2 py-1 focus:outline-none focus:border-[var(--ink)]"
      />
    </label>
  );
}
