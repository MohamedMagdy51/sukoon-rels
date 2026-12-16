import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SCENE_PALETTE } from './scenePalette';

function buildProceduralTileCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // High-contrast crisp checkerboard + directional "TOP" arrow to make flipY & rotation obvious!
  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const dark = ((x + y) / step) % 2 === 0;
      ctx.fillStyle = dark ? SCENE_PALETTE.tileDark : SCENE_PALETTE.tileLight;
      ctx.fillRect(x, y, step, step);
    }
  }
  ctx.strokeStyle = SCENE_PALETTE.tileAccent;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);

  ctx.fillStyle = SCENE_PALETTE.tileAccent;
  ctx.font = 'bold 42px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲ TOP', 128, 128);
  return c;
}

export default function TexturesLab() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [wrapMode, setWrapMode] = useState<'clamp' | 'repeat' | 'mirror'>('repeat');
  const [repeat, setRepeat] = useState(4);
  const [anisotropyOn, setAnisotropyOn] = useState(true);
  const [filterMode, setFilterMode] = useState<'trilinear' | 'nearest'>('trilinear');
  const [rotationDeg, setRotationDeg] = useState(0);
  const [centerCentered, setCenterCentered] = useState(true);
  const [flipY, setFlipY] = useState(true);

  // VRAM Calculator state
  const [res, setRes] = useState<512 | 1024 | 2048 | 4096>(4096);
  const [mapCount, setMapCount] = useState(5);
  const [mipmaps, setMipmaps] = useState(true);

  const stateRef = useRef({
    wrapMode,
    repeat,
    anisotropyOn,
    filterMode,
    rotationDeg,
    centerCentered,
    flipY,
  });
  stateRef.current = {
    wrapMode,
    repeat,
    anisotropyOn,
    filterMode,
    rotationDeg,
    centerCentered,
    flipY,
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SCENE_PALETTE.background);

    const camera = new THREE.PerspectiveCamera(50, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(0, 1.35, 3.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0.2, -1);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const tileCanvas = buildProceduralTileCanvas();
    const texture = new THREE.CanvasTexture(tileCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    // Grazing-angle road/floor to reveal Anisotropy & Wrapping
    const floorGeom = new THREE.PlaneGeometry(9, 14);
    const floorMat = new THREE.MeshBasicMaterial({ map: texture });
    const floor = new THREE.Mesh(floorGeom, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -0.5, -2.5);
    scene.add(floor);

    const resizeObserver = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    });
    resizeObserver.observe(el);

    const clock = new THREE.Clock();
    let rafId = 0;
    let prevSig = '';

    function animate() {
      rafId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const s = stateRef.current;

      const sig = JSON.stringify(s);
      if (sig !== prevSig) {
        prevSig = sig;
        const wrapConst =
          s.wrapMode === 'clamp'
            ? THREE.ClampToEdgeWrapping
            : s.wrapMode === 'repeat'
            ? THREE.RepeatWrapping
            : THREE.MirroredRepeatWrapping;

        texture.wrapS = wrapConst;
        texture.wrapT = wrapConst;
        texture.repeat.set(s.repeat, s.repeat);
        texture.anisotropy = s.anisotropyOn ? Math.min(8, maxAniso) : 1;
        texture.magFilter =
          s.filterMode === 'nearest' ? THREE.NearestFilter : THREE.LinearFilter;
        texture.minFilter =
          s.filterMode === 'nearest'
            ? THREE.NearestFilter
            : THREE.LinearMipmapLinearFilter;
        texture.center.set(s.centerCentered ? 0.5 : 0, s.centerCentered ? 0.5 : 0);
        texture.rotation = THREE.MathUtils.degToRad(s.rotationDeg);
        texture.flipY = s.flipY;
        texture.needsUpdate = true;
      }

      controls.update(delta);
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      floorGeom.dispose();
      floorMat.dispose();
      texture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  const rawVramMB = (res * res * 4 * (mipmaps ? 1.333 : 1) * mapCount) / (1024 * 1024);
  const ktx2VramMB = rawVramMB / 6;

  return (
    <div className="space-y-4">
      {/* Live Sampler Controls */}
      <div className="grid gap-3 rounded-lg border border-border bg-elevated/60 p-3.5 text-xs sm:grid-cols-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-ink-muted">Wrapping:</span>
          {[
            { id: 'clamp', label: '❌ ClampToEdge' },
            { id: 'repeat', label: '✅ Repeat' },
            { id: 'mirror', label: 'Mirrored' },
          ].map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setWrapMode(w.id as typeof wrapMode)}
              className={`rounded border px-2.5 py-1 font-mono text-[11px] ${
                wrapMode === w.id
                  ? 'border-accent bg-accent text-accent-ink font-semibold'
                  : 'border-border bg-bg text-ink-secondary'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-ink-secondary">
          <label className="inline-flex items-center gap-1.5">
            <span>repeat: {repeat}×</span>
            <input
              type="range"
              min={1}
              max={8}
              value={repeat}
              onChange={(e) => setRepeat(Number(e.target.value))}
              className="w-20 accent-[var(--token-accent)]"
            />
          </label>
          <label className="inline-flex items-center gap-1.5">
            <span>rot: {rotationDeg}°</span>
            <input
              type="range"
              min={0}
              max={180}
              step={15}
              value={rotationDeg}
              onChange={(e) => setRotationDeg(Number(e.target.value))}
              className="w-20 accent-[var(--token-accent)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono">
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-ink-secondary">
            <input
              type="checkbox"
              checked={anisotropyOn}
              onChange={(e) => setAnisotropyOn(e.target.checked)}
              className="accent-[var(--token-accent)]"
            />
            <span>anisotropy ({anisotropyOn ? '8× حاد' : '1× مطفي'})</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-1.5 text-ink-secondary">
            <input
              type="checkbox"
              checked={flipY}
              onChange={(e) => setFlipY(e.target.checked)}
              className="accent-[var(--token-accent)]"
            />
            <span>flipY: {String(flipY)}</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono">
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-ink-secondary">
            <input
              type="checkbox"
              checked={centerCentered}
              onChange={(e) => setCenterCentered(e.target.checked)}
              className="accent-[var(--token-accent)]"
            />
            <span>center: {centerCentered ? '(0.5, 0.5)' : '(0, 0)'}</span>
          </label>

          <button
            type="button"
            onClick={() => setFilterMode((f) => (f === 'trilinear' ? 'nearest' : 'trilinear'))}
            className="rounded border border-border bg-bg px-2 py-0.5 text-[11px] text-ink"
          >
            Filter: {filterMode === 'trilinear' ? 'LinearMipmapLinear' : 'Nearest (Pixel Art)'}
          </button>
        </div>
      </div>

      {/* WebGL Canvas */}
      <div className="relative overflow-hidden rounded-lg border border-border-strong bg-canvas">
        <div ref={containerRef} className="h-68 w-full sm:h-76" />
      </div>

      {/* Live VRAM Explosion Calculator */}
      <div className="rounded-xl border border-border bg-bg p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-ink">
            حاسبة انفجار الـ VRAM الحقيقية (<code>W × H × 4 × 1.333</code>)
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-ink-secondary">
            <input
              type="checkbox"
              checked={mipmaps}
              onChange={(e) => setMipmaps(e.target.checked)}
              className="accent-[var(--token-accent)]"
            />
            Mipmaps (+33.3%)
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex gap-1.5">
            {([512, 1024, 2048, 4096] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRes(r)}
                className={`rounded border px-2.5 py-1 font-mono ${
                  res === r
                    ? 'border-accent bg-accent text-accent-ink font-semibold'
                    : 'border-border bg-surface text-ink-secondary'
                }`}
              >
                {r}px
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 font-mono text-ink-secondary">
            <span>عدد الخرائط: {mapCount}</span>
            <input
              type="range"
              min={1}
              max={10}
              value={mapCount}
              onChange={(e) => setMapCount(Number(e.target.value))}
              className="w-24 accent-[var(--token-accent)]"
            />
          </label>
        </div>

        <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-danger/35 bg-danger/8 p-3">
            <div className="text-[11px] text-ink-secondary">PNG / JPG / WebP (غير مضغوط في الكارت)</div>
            <div className="mt-1 font-mono text-xl font-bold text-danger">
              {rawVramMB.toFixed(1)} MB VRAM
            </div>
          </div>
          <div className="rounded-lg border border-success/35 bg-success/8 p-3">
            <div className="text-[11px] text-ink-secondary">KTX2 / Basis Universal (مضغوط في الكارت ~6× أقل)</div>
            <div className="mt-1 font-mono text-xl font-bold text-success">
              ~{ktx2VramMB.toFixed(1)} MB VRAM
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
