"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Stage, Layer, Line, Rect, Circle, Group, Text } from "react-konva";
import type Konva from "konva";
import { useFloorPlanStore } from "../store";
import {
  getCorners,
  getWall,
  pointOnWall,
  polygonBounds,
} from "../lib/geometry";
import { GRID_SIZE } from "../lib/snapping";
import type { FurnitureItem, Opening, Room } from "../types";

const PADDING_PX = 60;

function useStageSize() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(() => {
      if (!ref.current) return;
      const r = ref.current.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(ref.current);
    const r = ref.current.getBoundingClientRect();
    setSize({ w: r.width, h: r.height });
    return () => ro.disconnect();
  }, []);
  return { ref, size };
}

export default function Canvas2DView() {
  const plan = useFloorPlanStore((s) => s.plan);
  const selectedId = useFloorPlanStore((s) => s.selectedId);
  const select = useFloorPlanStore((s) => s.select);
  const moveItem = useFloorPlanStore((s) => s.moveItem);
  const commitItem = useFloorPlanStore((s) => s.commitItem);
  const removeItem = useFloorPlanStore((s) => s.removeItem);
  const showGrid = useFloorPlanStore((s) => s.showGrid);
  const flags = useFloorPlanStore((s) => s.flags);

  const { ref, size } = useStageSize();

  // mm → px 변환 비율. 방 바운딩 + 여백이 캔버스 안에 들어오도록.
  const { scale, offsetX, offsetY } = useMemo(() => {
    const b = polygonBounds(plan.room.vertices);
    const roomW = b.maxX - b.minX;
    const roomH = b.maxY - b.minY;
    if (roomW <= 0 || roomH <= 0) return { scale: 0.1, offsetX: 0, offsetY: 0 };
    const availW = size.w - PADDING_PX * 2;
    const availH = size.h - PADDING_PX * 2;
    const s = Math.min(availW / roomW, availH / roomH);
    const ox = PADDING_PX + (availW - roomW * s) / 2 - b.minX * s;
    const oy = PADDING_PX + (availH - roomH * s) / 2 - b.minY * s;
    return { scale: s, offsetX: ox, offsetY: oy };
  }, [plan.room.vertices, size.w, size.h]);

  const toPx = (x: number, y: number) => ({ x: x * scale + offsetX, y: y * scale + offsetY });
  const toMm = (px: number, py: number) => ({
    x: (px - offsetX) / scale,
    y: (py - offsetY) / scale,
  });

  // Delete 키 삭제
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
        removeItem(selectedId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, removeItem]);

  return (
    <div ref={ref} className="absolute inset-0">
      <Stage
        width={size.w}
        height={size.h}
        onMouseDown={(e) => {
          if (e.target === e.target.getStage()) select(null);
        }}
      >
        <Layer listening={false}>
          {showGrid && (
            <GridBackground
              w={size.w}
              h={size.h}
              scale={scale}
              offsetX={offsetX}
              offsetY={offsetY}
            />
          )}
        </Layer>

        <Layer>
          <RoomShape room={plan.room} toPx={toPx} />
          {plan.openings.map((op) => (
            <OpeningNode key={op.id} opening={op} room={plan.room} toPx={toPx} scale={scale} />
          ))}
        </Layer>

        <Layer>
          {plan.items.map((it) => (
            <FurnitureNode
              key={it.id}
              item={it}
              selected={it.id === selectedId}
              flag={flags[it.id]}
              toPx={toPx}
              toMm={toMm}
              scale={scale}
              onSelect={() => select(it.id)}
              onDragMove={(x, y) => moveItem(it.id, x, y)}
              onDragEnd={() => commitItem(it.id)}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
}

function GridBackground({
  w,
  h,
  scale,
  offsetX,
  offsetY,
}: {
  w: number;
  h: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}) {
  const stepPx = GRID_SIZE * scale;
  if (stepPx < 6) return null; // 너무 빽빽하면 생략
  const lines: React.ReactElement[] = [];
  const startX = ((offsetX % stepPx) + stepPx) % stepPx;
  const startY = ((offsetY % stepPx) + stepPx) % stepPx;
  for (let x = startX; x < w; x += stepPx) {
    lines.push(<Line key={`vx${x}`} points={[x, 0, x, h]} stroke="#e4dfd2" strokeWidth={1} />);
  }
  for (let y = startY; y < h; y += stepPx) {
    lines.push(<Line key={`vy${y}`} points={[0, y, w, y]} stroke="#e4dfd2" strokeWidth={1} />);
  }
  return <>{lines}</>;
}

function RoomShape({
  room,
  toPx,
}: {
  room: Room;
  toPx: (x: number, y: number) => { x: number; y: number };
}) {
  const points = room.vertices.flatMap((v) => {
    const p = toPx(v.x, v.y);
    return [p.x, p.y];
  });
  return (
    <Line
      points={points}
      closed
      stroke="#24221c"
      strokeWidth={2}
      fill="#fbfaf5"
    />
  );
}

function FurnitureNode({
  item,
  selected,
  flag,
  toPx,
  toMm,
  scale,
  onSelect,
  onDragMove,
  onDragEnd,
}: {
  item: FurnitureItem;
  selected: boolean;
  flag: { outOfBounds: boolean; overlap: boolean; doorBlocked: boolean } | undefined;
  toPx: (x: number, y: number) => { x: number; y: number };
  toMm: (px: number, py: number) => { x: number; y: number };
  scale: number;
  onSelect: () => void;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: () => void;
}) {
  const center = toPx(item.x, item.y);
  const w = item.width * scale;
  const h = item.depth * scale;
  const isBad = !!flag && (flag.overlap || flag.outOfBounds || flag.doorBlocked);

  return (
    <Group
      x={center.x}
      y={center.y}
      rotation={item.rotation}
      draggable
      onMouseDown={onSelect}
      onTap={onSelect}
      onDragMove={(e: Konva.KonvaEventObject<DragEvent>) => {
        const mm = toMm(e.target.x(), e.target.y());
        onDragMove(mm.x, mm.y);
      }}
      onDragEnd={onDragEnd}
    >
      <Rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        fill={isBad ? "rgba(220, 80, 80, 0.18)" : "rgba(90, 110, 58, 0.16)"}
        stroke={isBad ? "#c64a4a" : selected ? "#5a6e3a" : "#24221c"}
        strokeWidth={selected || isBad ? 2 : 1}
      />
      {/* 정면 표시 (depth- 쪽) */}
      <Line
        points={[-w / 2, -h / 2, w / 2, -h / 2]}
        stroke={isBad ? "#c64a4a" : "#24221c"}
        strokeWidth={2}
      />
      <Text
        x={-w / 2}
        y={-h / 2 - 16}
        text={item.name}
        fontSize={11}
        fontFamily="Pretendard"
        fill="#5e5b51"
        listening={false}
      />
    </Group>
  );
}

function OpeningNode({
  opening,
  room,
  toPx,
  scale,
}: {
  opening: Opening;
  room: Room;
  toPx: (x: number, y: number) => { x: number; y: number };
  scale: number;
}) {
  const { dir, normal, length } = pointOnWall(room, opening.wallIndex, 0);
  const { start } = getWall(room, opening.wallIndex);
  const offset = Math.min(opening.offset, Math.max(0, length - opening.width));
  const aMm = { x: start.x + dir.x * offset, y: start.y + dir.y * offset };
  const bMm = {
    x: start.x + dir.x * (offset + opening.width),
    y: start.y + dir.y * (offset + opening.width),
  };
  const a = toPx(aMm.x, aMm.y);
  const b = toPx(bMm.x, bMm.y);
  void normal;

  if (opening.type === "window") {
    return (
      <Line
        points={[a.x, a.y, b.x, b.y]}
        stroke="#3a6ea5"
        strokeWidth={4}
      />
    );
  }

  // door: 벽 위에 흰선 + 스윙 1/4원
  const swingR = opening.width * scale;
  const swingCenter = a;
  const angleStart = Math.atan2(dir.y, dir.x);
  const sweepInward = (normal.x * 0 + normal.y * 0) || 1; // dummy
  void sweepInward;
  // 안쪽으로 1/4원 그리기. start → start + 90도 회전한 방향.
  const arcPoints: number[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = angleStart + (Math.PI / 2) * t;
    arcPoints.push(swingCenter.x + Math.cos(angle) * swingR);
    arcPoints.push(swingCenter.y + Math.sin(angle) * swingR);
  }
  return (
    <Group>
      <Line points={[a.x, a.y, b.x, b.y]} stroke="#fbfaf5" strokeWidth={6} />
      <Line points={[a.x, a.y, b.x, b.y]} stroke="#24221c" strokeWidth={1} dash={[3, 3]} />
      <Line points={arcPoints} stroke="#938f80" strokeWidth={1} dash={[4, 4]} />
    </Group>
  );
}

// 유틸 export — eslint가 unused로 잡지 않도록.
export { getCorners };
