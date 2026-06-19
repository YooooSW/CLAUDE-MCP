"use client";

import { Canvas } from "@react-three/fiber";
import { Grid, OrbitControls, TransformControls } from "@react-three/drei";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Group, Object3D } from "three";
import { useThreeStore, type Furniture3D } from "./store";

const MM_TO_M = 0.001;

export default function Scene3D() {
  const room = useThreeStore((s) => s.room);
  const items = useThreeStore((s) => s.items);
  const showGrid = useThreeStore((s) => s.showGrid);
  const select = useThreeStore((s) => s.select);

  const roomW = room.width * MM_TO_M;
  const roomD = room.depth * MM_TO_M;
  const roomH = room.height * MM_TO_M;

  const camDist = Math.max(roomW, roomD) * 1.4;

  return (
    <Canvas
      shadows
      camera={{
        position: [camDist, camDist * 0.9, camDist],
        fov: 45,
        near: 0.05,
        far: 100,
      }}
      onPointerMissed={() => select(null)}
    >
      <color attach="background" args={["#f7f5ef"]} />

      <ambientLight intensity={0.55} />
      <directionalLight
        position={[roomW * 0.8, roomH * 2, roomD * 0.6]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-roomW}
        shadow-camera-right={roomW}
        shadow-camera-top={roomD}
        shadow-camera-bottom={-roomD}
        shadow-camera-near={0.1}
        shadow-camera-far={roomH * 5}
      />

      {/* 바닥 */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[roomW / 2, 0, roomD / 2]}
        receiveShadow
      >
        <planeGeometry args={[roomW, roomD]} />
        <meshStandardMaterial color="#e9e2d2" />
      </mesh>

      {/* 벽 */}
      <RoomWalls W={roomW} D={roomD} H={roomH} />

      {showGrid && (
        <Grid
          args={[roomW * 1.5, roomD * 1.5]}
          position={[roomW / 2, 0.001, roomD / 2]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#c8c2b3"
          sectionSize={1}
          sectionThickness={1}
          sectionColor="#938f80"
          fadeDistance={Math.max(roomW, roomD) * 3}
          fadeStrength={1.2}
          infiniteGrid={false}
        />
      )}

      <SceneContent items={items} room={room} />
    </Canvas>
  );
}

function SceneContent({
  items,
  room,
}: {
  items: Furniture3D[];
  room: { width: number; depth: number; height: number };
}) {
  const selectedId = useThreeStore((s) => s.selectedId);
  const mode = useThreeStore((s) => s.transformMode);
  const updateItem = useThreeStore((s) => s.updateItem);
  const [orbitEnabled, setOrbitEnabled] = useState(true);
  const [selectedObj, setSelectedObj] = useState<Object3D | null>(null);

  const roomW = room.width * MM_TO_M;
  const roomD = room.depth * MM_TO_M;

  const registerSelected = useCallback(
    (id: string, group: Group | null) => {
      if (id === selectedId) setSelectedObj(group ?? null);
    },
    [selectedId],
  );

  // selectedId 바뀔 때 selectedObj 리셋 (다른 가구 클릭 시)
  useEffect(() => {
    if (!selectedId) setSelectedObj(null);
  }, [selectedId]);

  return (
    <>
      {items.map((it) => (
        <FurnitureNode
          key={it.id}
          item={it}
          isSelected={it.id === selectedId}
          onRegister={(g) => registerSelected(it.id, g)}
        />
      ))}

      {selectedObj && (
        <TransformControls
          object={selectedObj}
          mode={mode}
          showY={false}
          translationSnap={0.05}
          rotationSnap={Math.PI / 12}
          onMouseDown={() => setOrbitEnabled(false)}
          onMouseUp={() => setOrbitEnabled(true)}
          onObjectChange={() => {
            if (!selectedObj || !selectedId) return;
            const x = selectedObj.position.x;
            const z = selectedObj.position.z;
            const ry = selectedObj.rotation.y;
            const clampedX = Math.max(0.01, Math.min(roomW - 0.01, x));
            const clampedZ = Math.max(0.01, Math.min(roomD - 0.01, z));
            if (clampedX !== x) selectedObj.position.x = clampedX;
            if (clampedZ !== z) selectedObj.position.z = clampedZ;
            updateItem(selectedId, {
              x: clampedX * 1000,
              z: clampedZ * 1000,
              rotationY: (ry * 180) / Math.PI,
            });
          }}
        />
      )}

      <OrbitControls
        makeDefault
        enabled={orbitEnabled}
        target={[roomW / 2, 0.5, roomD / 2]}
        minDistance={1}
        maxDistance={20}
        maxPolarAngle={Math.PI / 2 - 0.02}
      />
    </>
  );
}

function RoomWalls({ W, D, H }: { W: number; D: number; H: number }) {
  const wallColor = "#fbfaf5";
  const thickness = 0.04;
  return (
    <group>
      <mesh position={[W / 2, H / 2, -thickness / 2]} receiveShadow>
        <boxGeometry args={[W, H, thickness]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
      <mesh position={[-thickness / 2, H / 2, D / 2]} receiveShadow>
        <boxGeometry args={[thickness, H, D]} />
        <meshStandardMaterial color={wallColor} />
      </mesh>
    </group>
  );
}

function FurnitureNode({
  item,
  isSelected,
  onRegister,
}: {
  item: Furniture3D;
  isSelected: boolean;
  onRegister: (g: Group | null) => void;
}) {
  const select = useThreeStore((s) => s.select);
  const groupRef = useRef<Group | null>(null);

  const w = item.width * MM_TO_M;
  const d = item.depth * MM_TO_M;
  const h = item.height * MM_TO_M;

  // 선택 안 된 상태에서만 store → ref 동기화 (TransformControls가 잡고 있을 땐 안 건드림)
  useEffect(() => {
    if (!groupRef.current) return;
    if (!isSelected) {
      groupRef.current.position.set(item.x * MM_TO_M, h / 2, item.z * MM_TO_M);
      groupRef.current.rotation.y = (item.rotationY * Math.PI) / 180;
    }
  }, [item.x, item.z, item.rotationY, isSelected, h]);

  // 선택 시 selectedObj에 자신을 등록
  useEffect(() => {
    if (isSelected) onRegister(groupRef.current);
    // unmount/unselect 시 등록 해제는 SceneContent의 selectedId effect가 처리
  }, [isSelected, onRegister]);

  return (
    <group
      ref={groupRef}
      name={item.id}
      position={[item.x * MM_TO_M, h / 2, item.z * MM_TO_M]}
      rotation={[0, (item.rotationY * Math.PI) / 180, 0]}
      onPointerDown={(e) => {
        e.stopPropagation();
        select(item.id);
      }}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={item.color}
          roughness={0.7}
          emissive={isSelected ? "#5a6e3a" : "#000"}
          emissiveIntensity={isSelected ? 0.18 : 0}
        />
      </mesh>
      <mesh position={[0, h / 2 + 0.002, -d / 2 + 0.005]}>
        <boxGeometry args={[w, 0.005, 0.01]} />
        <meshStandardMaterial color="#24221c" />
      </mesh>
    </group>
  );
}
