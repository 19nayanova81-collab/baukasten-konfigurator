import { Suspense, useRef, useEffect, useState } from "react";
import { Canvas, useLoader, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as THREE from "three";
import { useConfigStore, useSelectedModule } from "@/stores/useConfigStore";

/** Auto-center and scale the loaded model */
function ModuleModel({ meshUrl }: { meshUrl: string }) {
  const gltf = useLoader(GLTFLoader, meshUrl);
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!gltf.scene || !groupRef.current) return;

    // Clear previous children
    while (groupRef.current.children.length > 0) {
      groupRef.current.remove(groupRef.current.children[0]);
    }

    const cloned = gltf.scene.clone();

    // Compute bounding box
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    console.log("[Viewer3D] Model loaded:", meshUrl, {
      rawSize: `${size.x.toFixed(1)}×${size.y.toFixed(1)}×${size.z.toFixed(1)}`,
      center: `${center.x.toFixed(1)},${center.y.toFixed(1)},${center.z.toFixed(1)}`,
    });

    // Scale to fit in a ~2m view: target the largest dimension to be 2 units
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = maxDim > 0 ? 2 / maxDim : 1;

    cloned.scale.set(scale, scale, scale);

    // Re-center after scaling: bottom at Y=0, centered on X and Z
    const scaledBox = new THREE.Box3().setFromObject(cloned);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);
    cloned.position.set(
      -scaledCenter.x,
      -scaledBox.min.y, // bottom at Y=0
      -scaledCenter.z
    );

    // Make materials visible — ensure meshes are opaque and colored
    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        // Fix invisible materials
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            const stdMat = mat as THREE.MeshStandardMaterial;
            if (stdMat.transparent && stdMat.opacity >= 0.99) {
              stdMat.transparent = false;
            }
            // If material has no color or is black, set a default
            if (!stdMat.color || (stdMat.color.r === 0 && stdMat.color.g === 0 && stdMat.color.b === 0)) {
              stdMat.color = new THREE.Color("#8899aa");
            }
          }
        }
      }
    });

    groupRef.current.add(cloned);
  }, [gltf, meshUrl]);

  return <group ref={groupRef} />;
}

/** Camera controller that resets when module changes */
function CameraReset({ moduleId }: { moduleId: string }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(3, 2, 3);
    camera.lookAt(0, 0.5, 0);
    camera.updateProjectionMatrix();
  }, [camera, moduleId]);
  return null;
}

/** Scene contents */
function Scene({ meshUrl, moduleId }: { meshUrl: string; moduleId: string }) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />
      <directionalLight position={[-3, 4, -3]} intensity={0.5} />

      {/* Model */}
      <Suspense
        fallback={
          <mesh position={[0, 1, 0]}>
            <boxGeometry args={[0.5, 0.5, 0.5]} />
            <meshStandardMaterial color="#c96b14" wireframe />
          </mesh>
        }
      >
        <ModuleModel meshUrl={meshUrl} />
      </Suspense>

      {/* Ground grid — 10 units wide, subdivided into 20 cells */}
      <gridHelper args={[10, 20, "#aaaaaa", "#dddddd"]} />

      {/* Camera */}
      <CameraReset moduleId={moduleId} />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.1}
        minDistance={0.3}
        maxDistance={30}
        target={[0, 0.5, 0]}
      />
    </>
  );
}

/** Main 3D viewer component */
export function Viewer3D() {
  const selectedModule = useSelectedModule();
  const catalog = useConfigStore((s) => s.catalog);
  const [error, setError] = useState<string | null>(null);

  if (!selectedModule || !catalog) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-100 rounded-lg">
        <div className="text-center text-gray-500">
          <svg className="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <p className="text-sm">Wähle ein Grundmodul, um das 3D-Modell zu sehen</p>
        </div>
      </div>
    );
  }

  const meshUrl = `/catalog/${selectedModule.mesh}`;
  const { x, y, z } = selectedModule.dimensions_mm;

  if (error) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-100 rounded-lg">
        <div className="bg-red-50 text-red-700 rounded-lg p-4 max-w-md">
          <p className="font-semibold">3D-Fehler</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary onError={(err) => setError(err.message)}>
      <div className="viewer-container rounded-lg overflow-hidden bg-gray-50 border border-gray-200 relative" style={{ height: "100%" }}>
        <Canvas
          shadows
          camera={{ position: [3, 2, 3], fov: 50, near: 0.01, far: 200 }}
          gl={{ antialias: true, preserveDrawingBuffer: true }}
          style={{ background: "linear-gradient(180deg, #e8ecf0 0%, #d0d5db 100%)" }}
        >
          <Scene meshUrl={meshUrl} moduleId={selectedModule.id} />
        </Canvas>

        {/* Module info overlay */}
        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded px-3 py-1.5 text-xs text-gray-600 font-mono">
          {selectedModule.artikelnr} · {x}×{y}×{z} mm
        </div>
      </div>
    </ErrorBoundary>
  );
}

import { Component, type ErrorInfo, type ReactNode } from "react";

interface EBProps { children: ReactNode; onError: (err: Error) => void }
interface EBState { hasError: boolean; error: Error | null }

class ErrorBoundary extends Component<EBProps, EBState> {
  constructor(props: EBProps) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error: Error) { return { hasError: true, error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { this.props.onError(error); }
  render() { return this.props.children; }
}