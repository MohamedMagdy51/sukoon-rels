import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { SCENE_PALETTE } from './scenePalette';

type Mode = 'winding' | 'box24vs8' | 'dynamic';

function createShared8VertexBox(): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  const s = 0.85;
  const positions = new Float32Array([
    -s, -s,  s, // 0
     s, -s,  s, // 1
     s,  s,  s, // 2
    -s,  s,  s, // 3
    -s, -s, -s, // 4
     s, -s, -s, // 5
     s,  s, -s, // 6
    -s,  s, -s, // 7
  ]);
  const indices = [
    0, 1, 2, 0, 2, 3, // front
    1, 5, 6, 1, 6, 2, // right
    5, 4, 7, 5, 7, 6, // back
    4, 0, 3, 4, 3, 7, // left
    3, 2, 6, 3, 6, 7, // top
    4, 5, 1, 4, 1, 0, // bottom
  ];
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export default function BufferGeometryLab() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('winding');
  const [winding, setWinding] = useState<'CCW' | 'CW'>('CCW');
  const [side, setSide] = useState<'front' | 'double'>('front');
  const [wireframe, setWireframe] = useState(false);
  const [boxType, setBoxType] = useState<'24' | '8'>('24');
  const [needsUpdateOn, setNeedsUpdateOn] = useState(true);
  const [drawPercent, setDrawPercent] = useState(100);
  const [stats, setStats] = useState({ vertices: 0, indices: 0, triangles: 0 });

  const stateRef = useRef({
    mode,
    winding,
    side,
    wireframe,
    boxType,
    needsUpdateOn,
    drawPercent,
  });
  stateRef.current = { mode, winding, side, wireframe, boxType, needsUpdateOn, drawPercent };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SCENE_PALETTE.background);

    const camera = new THREE.PerspectiveCamera(50, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(0, 1.3, 4.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    const dir = new THREE.DirectionalLight(0xfff1d6, 2.2);
    dir.position.set(3, 5, 4);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rim.position.set(-4, -2, -3);
    scene.add(ambient, dir, rim);

    // 1. Winding Order Triangle
    const triGeom = new THREE.BufferGeometry();
    const ccwPos = new Float32Array([0, 1.25, 0, -1.35, -1.0, 0, 1.35, -1.0, 0]);
    const cwPos = new Float32Array([0, 1.25, 0, 1.35, -1.0, 0, -1.35, -1.0, 0]);
    triGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ccwPos), 3));
    triGeom.computeVertexNormals();
    const triMat = new THREE.MeshStandardMaterial({
      color: SCENE_PALETTE.amber,
      roughness: 0.4,
      metalness: 0.1,
    });
    const triMesh = new THREE.Mesh(triGeom, triMat);

    // 2. Box 24 vs 8 vertices
    const box24Geom = new THREE.BoxGeometry(1.7, 1.7, 1.7);
    const box8Geom = createShared8VertexBox();
    const boxMat = new THREE.MeshStandardMaterial({
      color: SCENE_PALETTE.emerald,
      roughness: 0.35,
      metalness: 0.15,
    });
    const boxMesh = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>(
      box24Geom,
      boxMat
    );

    // 3. Dynamic wave plane
    const waveGeom = new THREE.PlaneGeometry(3.6, 3.6, 28, 28);
    const wavePosAttr = waveGeom.attributes.position as THREE.BufferAttribute;
    wavePosAttr.setUsage(THREE.DynamicDrawUsage);
    const waveMat = new THREE.MeshStandardMaterial({
      color: SCENE_PALETTE.sky,
      roughness: 0.35,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    const waveMesh = new THREE.Mesh(waveGeom, waveMat);
    waveMesh.rotation.x = -Math.PI / 2.6;

    scene.add(triMesh, boxMesh, waveMesh);

    const clock = new THREE.Clock();
    let rafId = 0;
    let lastWinding = '';
    let lastBoxType = '';

    const resizeObserver = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    });
    resizeObserver.observe(el);

    function animate() {
      rafId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.elapsedTime;
      const s = stateRef.current;

      triMesh.visible = s.mode === 'winding';
      boxMesh.visible = s.mode === 'box24vs8';
      waveMesh.visible = s.mode === 'dynamic';

      if (s.mode === 'winding') {
        if (lastWinding !== s.winding) {
          lastWinding = s.winding;
          const attr = triGeom.attributes.position as THREE.BufferAttribute;
          (attr.array as Float32Array).set(s.winding === 'CCW' ? ccwPos : cwPos);
          attr.needsUpdate = true;
          triGeom.computeVertexNormals();
        }
        triMat.side = s.side === 'front' ? THREE.FrontSide : THREE.DoubleSide;
        triMat.wireframe = s.wireframe;
      } else if (s.mode === 'box24vs8') {
        if (lastBoxType !== s.boxType) {
          lastBoxType = s.boxType;
          boxMesh.geometry = s.boxType === '24' ? box24Geom : box8Geom;
        }
        boxMat.wireframe = s.wireframe;
        boxMesh.rotation.y += delta * 0.65;
        boxMesh.rotation.x = 0.35;
      } else if (s.mode === 'dynamic') {
        for (let i = 0; i < wavePosAttr.count; i++) {
          const x = wavePosAttr.getX(i);
          const y = wavePosAttr.getY(i);
          wavePosAttr.setZ(i, Math.sin(x * 2.2 + elapsed * 2.8) * Math.cos(y * 2.2 + elapsed * 2) * 0.32);
        }
        if (s.needsUpdateOn) {
          wavePosAttr.needsUpdate = true;
          waveGeom.computeVertexNormals();
        }
        const totalIndices = waveGeom.index ? waveGeom.index.count : wavePosAttr.count;
        const drawCount = Math.floor((totalIndices * s.drawPercent) / 100 / 3) * 3;
        waveGeom.setDrawRange(0, drawCount);
        waveMat.wireframe = s.wireframe;
      }

      controls.update(delta);
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      triGeom.dispose();
      triMat.dispose();
      box24Geom.dispose();
      box8Geom.dispose();
      boxMat.dispose();
      waveGeom.dispose();
      waveMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    if (mode === 'winding') {
      setStats({ vertices: 3, indices: 0, triangles: 1 });
    } else if (mode === 'box24vs8') {
      setStats({ vertices: boxType === '24' ? 24 : 8, indices: 36, triangles: 12 });
    } else {
      const totalTri = 28 * 28 * 2;
      setStats({
        vertices: 29 * 29,
        indices: totalTri * 3,
        triangles: Math.floor((totalTri * drawPercent) / 100),
      });
    }
  }, [mode, boxType, drawPercent]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'winding', label: '1. Winding Order (CCW vs CW)' },
          { id: 'box24vs8', label: '2. لغز المكعب: 24 vs 8 Vertices' },
          { id: 'dynamic', label: '3. needsUpdate + setDrawRange' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMode(t.id as Mode)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              mode === t.id
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-border bg-bg text-ink-secondary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-elevated/60 p-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {mode === 'winding' && (
            <>
              <button
                type="button"
                onClick={() => setWinding((w) => (w === 'CCW' ? 'CW' : 'CCW'))}
                className={`rounded-md border px-3 py-1.5 font-mono font-semibold ${
                  winding === 'CCW'
                    ? 'border-success/50 bg-success/15 text-success'
                    : 'border-danger/50 bg-danger/15 text-danger'
                }`}
              >
                Order: {winding} ({winding === 'CCW' ? 'Front مرئي' : 'Back مقصوص!'})
              </button>
              <button
                type="button"
                onClick={() => setSide((s) => (s === 'front' ? 'double' : 'front'))}
                className="rounded-md border border-border bg-bg px-3 py-1.5 font-mono text-ink"
              >
                side: {side === 'front' ? 'FrontSide' : 'DoubleSide'}
              </button>
            </>
          )}

          {mode === 'box24vs8' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBoxType('24')}
                className={`rounded-md border px-3 py-1.5 font-mono font-semibold ${
                  boxType === '24'
                    ? 'border-success/50 bg-success/15 text-success'
                    : 'border-border bg-bg text-ink-secondary'
                }`}
              >
                ✅ 24 Vertices (حواف حادة)
              </button>
              <button
                type="button"
                onClick={() => setBoxType('8')}
                className={`rounded-md border px-3 py-1.5 font-mono font-semibold ${
                  boxType === '8'
                    ? 'border-danger/50 bg-danger/15 text-danger'
                    : 'border-border bg-bg text-ink-secondary'
                }`}
              >
                ❌ 8 Vertices (Smooth مكوّر!)
              </button>
            </div>
          )}

          {mode === 'dynamic' && (
            <>
              <label className="inline-flex cursor-pointer items-center gap-2 font-mono">
                <input
                  type="checkbox"
                  checked={needsUpdateOn}
                  onChange={(e) => setNeedsUpdateOn(e.target.checked)}
                  className="accent-[var(--token-accent)]"
                />
                <span className={needsUpdateOn ? 'text-success' : 'text-danger'}>
                  pos.needsUpdate = {String(needsUpdateOn)}
                </span>
              </label>

              <label className="inline-flex items-center gap-2 font-mono text-ink-secondary">
                <span>setDrawRange: {drawPercent}%</span>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={drawPercent}
                  onChange={(e) => setDrawPercent(Number(e.target.value))}
                  className="w-28 accent-[var(--token-accent)]"
                />
              </label>
            </>
          )}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-ink-secondary">
          <input
            type="checkbox"
            checked={wireframe}
            onChange={(e) => setWireframe(e.target.checked)}
            className="accent-[var(--token-accent)]"
          />
          wireframe
        </label>
      </div>

      {/* WebGL Viewport */}
      <div className="relative overflow-hidden rounded-lg border border-border-strong bg-canvas">
        <div ref={containerRef} className="h-72 w-full sm:h-80" />
        <div
          dir="ltr"
          className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap gap-2 rounded bg-scrim px-2.5 py-1.5 font-mono text-xs text-ink"
        >
          <span>Vertices: {stats.vertices}</span>
          <span>|</span>
          <span>Indices: {stats.indices}</span>
          <span>|</span>
          <span>Triangles: {stats.triangles}</span>
        </div>
        <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded bg-black/65 px-2 py-1 text-[10.5px] text-slate-300">
          اسحب بالماوس لتدوير الكاميرا (OrbitControls)
        </div>
      </div>
    </div>
  );
}
