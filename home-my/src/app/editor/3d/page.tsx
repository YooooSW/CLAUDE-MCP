import { Shell3D } from "@/editor/three/Shell3D";

export const metadata = {
  title: "3D 배치 — Home My",
  description:
    "방을 3D로 보고 가구를 직접 배치해보는 프로토타입. Three.js + react-three-fiber.",
};

export default function ThreeDEditorPage() {
  return <Shell3D />;
}
