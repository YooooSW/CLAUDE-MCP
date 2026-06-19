"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Stage, Layer, Line, Rect, Group, Text, Transformer } from "react-konva";
import type Konva from "konva";
import { polygonBounds } from "../lib/geometry";
import { GRID_SIZE, snapToGrid } from "../lib/snapping";
import { useQuickStore } from "./store";

const PADDING_PX = 60;
const MIN_BOX_MM = 100;

export interface QuickCanvasHandle {
  exportPng: () => string | null;
}

export default function QuickCanvas({
  onReady,
}: {
  onReady?: (handle: QuickCanvasHandle) => void;
}) {
  const room = useQuickStore((s) => s.room);
  const boxes = useQuickStore((s) => s.boxes);
  const selectedId = useQuickStore((s) => s.selectedId);
  const pendingLabelId = useQuickStore((s) => s.pendingLabelId);
  const showGrid = useQuickStore((s) => s.showGrid);
  const addBox = useQuickStore((s) => s.addBox);
  const updateBox = useQuickStore((s) => s.updateBox);
  const setLabel = useQuickStore((s) => s.setLabel);
  const finishLabel = useQuickStore((s) => s.finishLabel);
  const rotateBox = useQuickStore((s) => s.rotateBox);
  const removeBox = useQuickStore((s) => s.removeBox);
  const select = useQuickStore((s) => s.select);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const selectedGroupRef = useRef<Konva.Group | null>(null);

  const [size, setSize] = useState({ w: 800, h: 600 });
  const [draft, setDraft] = useState<null | { x0: number; y0: number; x1: number; y1: number }>(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(() => {
      if (!wrapRef.current) return;
      const r = wrapRef.current.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(wrapRef.current);
    const r = wrapRef.current.getBoundingClientRect();
    setSize({ w: r.width, h: r.height });
    return () => ro.disconnect();
  }, []);

  // 외부에서 PNG export 호출 가능
  useEffect(() => {
    if (!onReady) return;
    onReady({
      exportPng: () => {
        if (!stageRef.current) return null;
        return stageRef.current.toDataURL({ pixelRatio: 2, mimeType: "image/png" });
      },
    });
  }, [onReady]);

  // scale: mm → px
  const { scale, offsetX, offsetY } = useMemo(() => {
    const b = polygonBounds(room.vertices);
    const roomW = b.maxX - b.minX;
    const roomH = b.maxY - b.minY;
    if (roomW <= 0 || roomH <= 0) return { scale: 0.1, offsetX: 0, offsetY: 0 };
    const availW = size.w - PADDING_PX * 2;
    const availH = size.h - PADDING_PX * 2;
    const s = Math.min(availW / roomW, availH / roomH);
    const ox = PADDING_PX + (availW - roomW * s) / 2 - b.minX * s;
    const oy = PADDING_PX + (availH - roomH * s) / 2 - b.minY * s;
    return { scale: s, offsetX: ox, offsetY: oy };
  }, [room.vertices, size.w, size.h]);

  const toPx = (mmX: number, mmY: number) => ({
    x: mmX * scale + offsetX,
    y: mmY * scale + offsetY,
  });
  const toMm = (pxX: number, pxY: number) => ({
    x: (pxX - offsetX) / scale,
    y: (pxY - offsetY) / scale,
  });

  // Transformer를 선택된 노드에 부착
  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;
    if (selectedId && selectedGroupRef.current) {
      tr.nodes([selectedGroupRef.current]);
      tr.getLayer()?.batchDraw();
    } else {
      tr.nodes([]);
    }
  }, [selectedId, boxes]);

  // 키보드 단축키
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      if (!selectedId) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        removeBox(selectedId);
      } else if (e.key === "r" || e.key === "R") {
        rotateBox(selectedId, 90);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, removeBox, rotateBox]);

  // 드로잉 핸들러
  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    // 박스/Transformer 위에서 시작한 클릭은 그리지 않음
    if (e.target !== e.target.getStage()) return;
    select(null);
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    const mm = toMm(pos.x, pos.y);
    setDraft({ x0: mm.x, y0: mm.y, x1: mm.x, y1: mm.y });
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (!draft) return;
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    const mm = toMm(pos.x, pos.y);
    setDraft({ ...draft, x1: mm.x, y1: mm.y });
  };

  const handleMouseUp = () => {
    if (!draft) return;
    const x0 = snapToGrid(Math.min(draft.x0, draft.x1));
    const y0 = snapToGrid(Math.min(draft.y0, draft.y1));
    const x1 = snapToGrid(Math.max(draft.x0, draft.x1));
    const y1 = snapToGrid(Math.max(draft.y0, draft.y1));
    const w = x1 - x0;
    const d = y1 - y0;
    setDraft(null);
    if (w >= MIN_BOX_MM && d >= MIN_BOX_MM) {
      addBox({
        x: x0 + w / 2,
        y: y0 + d / 2,
        width: w,
        depth: d,
        rotation: 0,
      });
    }
  };

  // 라벨 input 위치 계산 (pendingLabelId 박스의 중심 화면 좌표)
  const labelInputPos = useMemo(() => {
    if (!pendingLabelId) return null;
    const box = boxes.find((b) => b.id === pendingLabelId);
    if (!box) return null;
    const p = toPx(box.x, box.y);
    return p;
  }, [pendingLabelId, boxes, toPx]);

  return (
    <div ref={wrapRef} className="absolute inset-0 cursor-crosshair">
      <Stage
        ref={stageRef}
        width={size.w}
        height={size.h}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchMove={handleMouseMove}
        onTouchEnd={handleMouseUp}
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

        <Layer listening={false}>
          <RoomShape verticesPx={room.vertices.map((v) => toPx(v.x, v.y))} />
        </Layer>

        <Layer>
          {boxes.map((b) => {
            const center = toPx(b.x, b.y);
            const w = b.width * scale;
            const h = b.depth * scale;
            const isSelected = b.id === selectedId;
            return (
              <Group
                key={b.id}
                ref={isSelected ? selectedGroupRef : undefined}
                x={center.x}
                y={center.y}
                rotation={b.rotation}
                draggable
                onMouseDown={(ev) => {
                  ev.cancelBubble = true;
                  select(b.id);
                }}
                onTap={(ev) => {
                  ev.cancelBubble = true;
                  select(b.id);
                }}
                onDblClick={(ev) => {
                  ev.cancelBubble = true;
                  select(b.id);
                  // pendingLabelId를 켜서 input 다시 띄움
                  useQuickStore.setState({ pendingLabelId: b.id });
                }}
                onDragEnd={(ev) => {
                  const mm = toMm(ev.target.x(), ev.target.y());
                  const snapped = { x: snapToGrid(mm.x), y: snapToGrid(mm.y) };
                  updateBox(b.id, snapped);
                  ev.target.position({
                    x: snapped.x * scale + offsetX,
                    y: snapped.y * scale + offsetY,
                  });
                }}
                onTransformEnd={(ev) => {
                  const node = ev.target as Konva.Group;
                  const scaleX = node.scaleX();
                  const scaleY = node.scaleY();
                  node.scaleX(1);
                  node.scaleY(1);
                  const newW = Math.max(MIN_BOX_MM, snapToGrid(b.width * scaleX));
                  const newD = Math.max(MIN_BOX_MM, snapToGrid(b.depth * scaleY));
                  const mm = toMm(node.x(), node.y());
                  updateBox(b.id, {
                    width: newW,
                    depth: newD,
                    x: snapToGrid(mm.x),
                    y: snapToGrid(mm.y),
                    rotation: Math.round(node.rotation()),
                  });
                }}
              >
                <Rect
                  x={-w / 2}
                  y={-h / 2}
                  width={w}
                  height={h}
                  fill="rgba(90, 110, 58, 0.16)"
                  stroke={isSelected ? "#5a6e3a" : "#24221c"}
                  strokeWidth={isSelected ? 2 : 1}
                />
                {/* 정면 표시 */}
                <Line
                  points={[-w / 2, -h / 2, w / 2, -h / 2]}
                  stroke="#24221c"
                  strokeWidth={2}
                />
                <Text
                  x={-w / 2}
                  y={-h / 2 + 4}
                  width={w}
                  align="center"
                  text={b.label}
                  fontSize={Math.min(13, Math.max(10, h / 8))}
                  fontFamily="Pretendard"
                  fontStyle="600"
                  fill="#24221c"
                  listening={false}
                />
                <Text
                  x={-w / 2}
                  y={h / 2 - 14}
                  width={w}
                  align="center"
                  text={`${b.width}×${b.depth}`}
                  fontSize={10}
                  fontFamily="Pretendard"
                  fill="#5e5b51"
                  listening={false}
                />
              </Group>
            );
          })}

          <Transformer
            ref={transformerRef}
            rotateEnabled
            rotationSnaps={[0, 90, 180, 270]}
            anchorSize={8}
            anchorStroke="#5a6e3a"
            anchorFill="#fff"
            borderStroke="#5a6e3a"
            keepRatio={false}
            ignoreStroke
          />

          {/* 드래그 중인 점선 사각형 */}
          {draft && <DraftRect draft={draft} toPx={toPx} scale={scale} />}
        </Layer>
      </Stage>

      {/* 라벨 input 오버레이 */}
      {pendingLabelId && labelInputPos && (
        <LabelInputOverlay
          x={labelInputPos.x}
          y={labelInputPos.y}
          initialLabel={boxes.find((b) => b.id === pendingLabelId)?.label ?? "가구"}
          onCommit={(text) => {
            const trimmed = text.trim() || "가구";
            setLabel(pendingLabelId, trimmed);
            finishLabel();
          }}
          onCancel={finishLabel}
        />
      )}

      {/* 도움말 */}
      {boxes.length === 0 && !draft && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="text-center text-[var(--soft)] text-[13px] leading-relaxed">
            방 안에 마우스를 드래그하면 가구 박스가 만들어집니다.
            <br />
            R: 회전 · Delete: 삭제 · 더블클릭: 라벨 수정
          </div>
        </div>
      )}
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
  if (stepPx < 6) return null;
  const lines: React.ReactElement[] = [];
  const startX = ((offsetX % stepPx) + stepPx) % stepPx;
  const startY = ((offsetY % stepPx) + stepPx) % stepPx;
  for (let x = startX; x < w; x += stepPx) {
    lines.push(<Line key={`vx${x}`} points={[x, 0, x, h]} stroke="#e4dfd2" strokeWidth={1} />);
  }
  for (let y = startY; y < h; y += stepPx) {
    lines.push(<Line key={`hy${y}`} points={[0, y, w, y]} stroke="#e4dfd2" strokeWidth={1} />);
  }
  return <>{lines}</>;
}

function RoomShape({ verticesPx }: { verticesPx: { x: number; y: number }[] }) {
  const flat = verticesPx.flatMap((p) => [p.x, p.y]);
  return <Line points={flat} closed stroke="#24221c" strokeWidth={2} fill="#fbfaf5" />;
}

function DraftRect({
  draft,
  toPx,
  scale,
}: {
  draft: { x0: number; y0: number; x1: number; y1: number };
  toPx: (x: number, y: number) => { x: number; y: number };
  scale: number;
}) {
  const x0Mm = snapToGrid(Math.min(draft.x0, draft.x1));
  const y0Mm = snapToGrid(Math.min(draft.y0, draft.y1));
  const x1Mm = snapToGrid(Math.max(draft.x0, draft.x1));
  const y1Mm = snapToGrid(Math.max(draft.y0, draft.y1));
  const a = toPx(x0Mm, y0Mm);
  const b = toPx(x1Mm, y1Mm);
  const wMm = x1Mm - x0Mm;
  const dMm = y1Mm - y0Mm;
  return (
    <>
      <Rect
        x={a.x}
        y={a.y}
        width={b.x - a.x}
        height={b.y - a.y}
        stroke="#5a6e3a"
        strokeWidth={1.5}
        dash={[6, 4]}
        fill="rgba(90, 110, 58, 0.08)"
        listening={false}
      />
      <Text
        x={a.x + 6}
        y={a.y + 6}
        text={`${wMm} × ${dMm} mm`}
        fontSize={11}
        fontFamily="Pretendard"
        fill="#46582c"
        listening={false}
      />
    </>
  );
}

function LabelInputOverlay({
  x,
  y,
  initialLabel,
  onCommit,
  onCancel,
}: {
  x: number;
  y: number;
  initialLabel: string;
  onCommit: (text: string) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(initialLabel);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  return (
    <input
      ref={ref}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onCommit(text);
        else if (e.key === "Escape") onCancel();
      }}
      onBlur={() => onCommit(text)}
      placeholder="이름 (예: 침대, 책상)"
      className="absolute z-20 text-[13px] mono bg-white border border-[var(--accent)] px-2 py-1 outline-none shadow-md"
      style={{
        left: x - 70,
        top: y - 13,
        width: 140,
        transform: "translateZ(0)",
      }}
    />
  );
}
