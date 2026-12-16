import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SCENE_PALETTE } from './scenePalette';

interface Telemetry {
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  fps: number;
}

export default function DebugProfilingLab() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [useInstancing, setUseInstancing] = useState(false);
  const [showHelpers, setShowHelpers] = useState(true);
  const [shaderDebug, setShaderDebug] = useState<'standard' | 'normalRGB' | 'uvRGB'>('standard');
  const [telemetry, setTelemetry] = useState<Telemetry>({
    calls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    fps: 60,
  });

  const leakActionRef = useRef<((withDispose: boolean) => void) | null>(null);
  const stateRef = useRef({ useInstancing, showHelpers, shaderDebug });
  stateRef.current = { useInstancing, showHelpers, shaderDebug };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SCENE_PALETTE.background);

    const camera = new THREE.PerspectiveCamera(50, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(5.5, 4.5, 7.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.shadowMap.enabled = true;
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const dirLight = new THREE.DirectionalLight(0xfff4e0, 2);
    dirLight.position.set(4, 6, 3);
    dirLight.castShadow = true;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 16;
    dirLight.shadow.camera.left = -4;
    dirLight.shadow.camera.right = 4;
    dirLight.shadow.camera.top = 4;
    dirLight.shadow.camera.bottom = -4;
    scene.add(dirLight);

    // Visual Helpers
    const helpersGroup = new THREE.Group();
    helpersGroup.add(new THREE.AxesHelper(3));
    helpersGroup.add(new THREE.GridHelper(10, 10, 0x334155, 0x1e293b));
    helpersGroup.add(new THREE.CameraHelper(dirLight.shadow.camera));
    scene.add(helpersGroup);

    // Materials (Standard + Custom GLSL RGB Visual Debuggers!)
    const standardMat = new THREE.MeshStandardMaterial({ color: SCENE_PALETTE.amber, roughness: 0.35 });
    const normalDebugMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormalDir;
        void main() {
          vNormalDir = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormalDir;
        void main() {
          // Remap [-1, 1] -> [0, 1] so negative normals don't clip to black!
          gl_FragColor = vec4(vNormalDir * 0.5 + 0.5, 1.0);
        }
      `,
    });
    const uvDebugMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          gl_FragColor = vec4(vUv, 0.0, 1.0);
        }
      `,
    });

    // 144 cubes: Group A = 144 separate meshes (144 Draw Calls!) vs Group B = 1 InstancedMesh (1 Draw Call!)
    const COUNT = 144;
    const sharedBoxGeom = new THREE.BoxGeometry(0.32, 0.32, 0.32);

    const individualGroup = new THREE.Group();
    const instancedMesh = new THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material>(
      sharedBoxGeom,
      standardMat,
      COUNT
    );
    const matrixHelper = new THREE.Object3D();

    let idx = 0;
    for (let x = -5; x <= 6; x++) {
      for (let z = -5; z <= 6; z++) {
        if (idx >= COUNT) break;
        const px = x * 0.58 - 0.25;
        const pz = z * 0.58 - 0.25;
        const py = 0.35 + Math.sin(x * 0.6) * Math.cos(z * 0.6) * 0.25;

        const mesh = new THREE.Mesh(sharedBoxGeom, standardMat);
        mesh.position.set(px, py, pz);
        individualGroup.add(mesh);

        matrixHelper.position.set(px, py, pz);
        matrixHelper.updateMatrix();
        instancedMesh.setMatrixAt(idx, matrixHelper.matrix);
        idx++;
      }
    }
    instancedMesh.instanceMatrix.needsUpdate = true;

    // Hero mesh for testing dispose() vs VRAM leak
    const leakTestMesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(
      new THREE.SphereGeometry(0.45, 24, 24),
      standardMat
    );
    leakTestMesh.position.set(0, 1.85, 0);
    scene.add(individualGroup, instancedMesh, leakTestMesh);

    const leakedGeometries: THREE.BufferGeometry[] = [];
    leakActionRef.current = (withDispose: boolean) => {
      if (withDispose) {
        leakTestMesh.geometry.dispose();
      } else {
        leakedGeometries.push(leakTestMesh.geometry);
      }
      leakTestMesh.geometry = new THREE.SphereGeometry(
        0.42 + Math.random() * 0.14,
        16 + Math.floor(Math.random() * 16),
        16
      );
    };

    const resizeObserver = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    });
    resizeObserver.observe(el);

    const clock = new THREE.Clock();
    let rafId = 0;
    let frames = 0;
    let lastReport = performance.now();

    function animate() {
      rafId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const s = stateRef.current;

      helpersGroup.visible = s.showHelpers;
      individualGroup.visible = !s.useInstancing;
      instancedMesh.visible = s.useInstancing;

      const activeMat =
        s.shaderDebug === 'standard'
          ? standardMat
          : s.shaderDebug === 'normalRGB'
          ? normalDebugMat
          : uvDebugMat;

      instancedMesh.material = activeMat;
      leakTestMesh.material = activeMat;
      individualGroup.children.forEach((child) => {
        (child as THREE.Mesh).material = activeMat;
      });

      leakTestMesh.rotation.y += delta * 0.8;
      controls.update(delta);
      renderer.render(scene, camera);

      frames++;
      const now = performance.now();
      if (now - lastReport >= 350) {
        const fps = Math.round((frames * 1000) / (now - lastReport));
        setTelemetry({
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          geometries: renderer.info.memory.geometries,
          textures: renderer.info.memory.textures,
          fps,
        });
        frames = 0;
        lastReport = now;
      }
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      sharedBoxGeom.dispose();
      leakTestMesh.geometry.dispose();
      leakedGeometries.forEach((g) => g.dispose());
      standardMat.dispose();
      normalDebugMat.dispose();
      uvDebugMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="space-y-4">
      {/* Live renderer.info Telemetry Dashboard */}
      <div
        dir="ltr"
        className="grid grid-cols-2 gap-2.5 rounded-xl border border-border bg-code-bg p-3 font-mono sm:grid-cols-4"
      >
        <div className="rounded-lg border border-border bg-surface p-2.5">
          <div className="text-[10px] text-ink-muted">render.calls (Draw Calls)</div>
          <div
            className={`mt-0.5 text-xl font-bold ${
              telemetry.calls > 80 ? 'text-danger' : 'text-success'
            }`}
          >
            {telemetry.calls}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-2.5">
          <div className="text-[10px] text-ink-muted">render.triangles</div>
          <div className="mt-0.5 text-xl font-bold text-ink">{telemetry.triangles}</div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-2.5">
          <div className="text-[10px] text-ink-muted">memory.geometries (VRAM)</div>
          <div
            className={`mt-0.5 text-xl font-bold ${
              telemetry.geometries > 10 ? 'text-danger' : 'text-accent'
            }`}
          >
            {telemetry.geometries}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-2.5">
          <div className="text-[10px] text-ink-muted">FPS</div>
          <div className="mt-0.5 text-xl font-bold text-sky-400">{telemetry.fps}</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-elevated/60 p-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setUseInstancing((v) => !v)}
            className={`rounded-md border px-3 py-1.5 font-mono font-semibold ${
              useInstancing
                ? 'border-success/60 bg-success/15 text-success'
                : 'border-danger/60 bg-danger/15 text-danger'
            }`}
          >
            {useInstancing ? '✅ InstancedMesh (1 Draw Call!)' : '❌ 144 Meshes (144+ Draw Calls)'}
          </button>

          <button
            type="button"
            onClick={() => leakActionRef.current?.(false)}
            className="rounded-md border border-danger/45 bg-danger/10 px-2.5 py-1.5 font-mono text-[11px] text-danger hover:bg-danger/20"
          >
            💥 تبديل Geometry بدون dispose()
          </button>
          <button
            type="button"
            onClick={() => leakActionRef.current?.(true)}
            className="rounded-md border border-success/45 bg-success/10 px-2.5 py-1.5 font-mono text-[11px] text-success hover:bg-success/20"
          >
            ✅ تبديل مع dispose()
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-ink-secondary">
            <input
              type="checkbox"
              checked={showHelpers}
              onChange={(e) => setShowHelpers(e.target.checked)}
              className="accent-[var(--token-accent)]"
            />
            Helpers (Axes + ShadowCam)
          </label>

          <select
            value={shaderDebug}
            onChange={(e) => setShaderDebug(e.target.value as typeof shaderDebug)}
            className="rounded border border-border bg-bg px-2 py-1 font-mono text-[11px] text-ink"
          >
            <option value="standard">Shader: Standard</option>
            <option value="normalRGB">RGB Debug: Normal*0.5+0.5</option>
            <option value="uvRGB">RGB Debug: UV (vec4(vUv,0,1))</option>
          </select>
        </div>
      </div>

      {/* WebGL Viewport */}
      <div className="relative overflow-hidden rounded-lg border border-border-strong bg-canvas">
        <div ref={containerRef} className="h-72 w-full sm:h-80" />
      </div>
    </div>
  );
}
