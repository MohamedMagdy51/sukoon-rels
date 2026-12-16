import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SCENE_PALETTE } from './scenePalette';

export default function CamerasControlsLab() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cameraType, setCameraType] = useState<'perspective' | 'orthographic'>('perspective');
  const [fov, setFov] = useState(55);
  const [zoom, setZoom] = useState(1);
  const [zFightingMode, setZFightingMode] = useState<'good' | 'bad'>('good');
  const [enableDamping, setEnableDamping] = useState(true);

  const stateRef = useRef({ cameraType, fov, zoom, zFightingMode, enableDamping });
  stateRef.current = { cameraType, fov, zoom, zFightingMode, enableDamping };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SCENE_PALETTE.background);

    const aspect = el.clientWidth / el.clientHeight;
    const frustumSize = 8;

    const perspCam = new THREE.PerspectiveCamera(55, aspect, 0.5, 50);
    perspCam.position.set(4.2, 3.2, 6.2);

    const orthoCam = new THREE.OrthographicCamera(
      (-frustumSize * aspect) / 2,
      (frustumSize * aspect) / 2,
      frustumSize / 2,
      -frustumSize / 2,
      0.5,
      50
    );
    orthoCam.position.copy(perspCam.position);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);

    const perspControls = new OrbitControls(perspCam, renderer.domElement);
    const orthoControls = new OrbitControls(orthoCam, renderer.domElement);
    perspControls.enableDamping = true;
    orthoControls.enableDamping = true;
    orthoControls.enabled = false;

    scene.add(new THREE.GridHelper(14, 14, 0x334155, 0x1e293b));
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const dir = new THREE.DirectionalLight(0xffffff, 2);
    dir.position.set(5, 8, 5);
    scene.add(dir);

    // 3 identical cubes at different Z depths to reveal perspective vs orthographic
    const cubeGeom = new THREE.BoxGeometry(1.1, 1.1, 1.1);
    const colors = [SCENE_PALETTE.sky, SCENE_PALETTE.amber, SCENE_PALETTE.emerald];
    const cubes = [-3, 0, 3].map((z, i) => {
      const m = new THREE.Mesh(
        cubeGeom,
        new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.35 })
      );
      m.position.set(0, 0.6, z);
      scene.add(m);
      return m;
    });

    // Two ultra-close overlapping planes (0.0012 units apart) for Z-Fighting demo!
    const planeGeom = new THREE.PlaneGeometry(3.2, 2.2);
    const matA = new THREE.MeshBasicMaterial({ color: SCENE_PALETTE.amber, side: THREE.DoubleSide });
    const matB = new THREE.MeshBasicMaterial({ color: SCENE_PALETTE.sky, side: THREE.DoubleSide });
    const planeA = new THREE.Mesh(planeGeom, matA);
    const planeB = new THREE.Mesh(planeGeom, matB);
    planeA.position.set(2.5, 1.2, 0);
    planeB.position.set(2.5, 1.2, 0.0008);
    scene.add(planeA, planeB);

    const resizeObserver = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return;
      const a = el.clientWidth / el.clientHeight;
      perspCam.aspect = a;
      perspCam.updateProjectionMatrix();
      orthoCam.left = (-frustumSize * a) / 2;
      orthoCam.right = (frustumSize * a) / 2;
      orthoCam.top = frustumSize / 2;
      orthoCam.bottom = -frustumSize / 2;
      orthoCam.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    });
    resizeObserver.observe(el);

    const clock = new THREE.Clock();
    let rafId = 0;
    let lastType: 'perspective' | 'orthographic' = 'perspective';

    function animate() {
      rafId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const s = stateRef.current;

      // Sync camera position when switching mode
      if (lastType !== s.cameraType) {
        if (s.cameraType === 'orthographic') {
          orthoCam.position.copy(perspCam.position);
          orthoControls.target.copy(perspControls.target);
          perspControls.enabled = false;
          orthoControls.enabled = true;
        } else {
          perspCam.position.copy(orthoCam.position);
          perspControls.target.copy(orthoControls.target);
          orthoControls.enabled = false;
          perspControls.enabled = true;
        }
        lastType = s.cameraType;
      }

      const nearVal = s.zFightingMode === 'bad' ? 0.00005 : 0.5;
      const farVal = s.zFightingMode === 'bad' ? 500000 : 50;

      if (
        perspCam.fov !== s.fov ||
        perspCam.zoom !== s.zoom ||
        perspCam.near !== nearVal ||
        perspCam.far !== farVal
      ) {
        perspCam.fov = s.fov;
        perspCam.zoom = s.zoom;
        perspCam.near = nearVal;
        perspCam.far = farVal;
        perspCam.updateProjectionMatrix();
      }

      if (orthoCam.zoom !== s.zoom) {
        orthoCam.zoom = s.zoom;
        orthoCam.updateProjectionMatrix();
      }

      perspControls.enableDamping = s.enableDamping;
      orthoControls.enableDamping = s.enableDamping;

      if (s.cameraType === 'perspective') {
        perspControls.update(delta);
        renderer.render(scene, perspCam);
      } else {
        orthoControls.update(delta);
        renderer.render(scene, orthoCam);
      }
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      perspControls.dispose();
      orthoControls.dispose();
      cubeGeom.dispose();
      cubes.forEach((c) => (c.material as THREE.Material).dispose());
      planeGeom.dispose();
      matA.dispose();
      matB.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-lg border border-border bg-elevated/60 p-3.5 text-xs sm:grid-cols-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCameraType('perspective')}
            className={`rounded-md border px-3 py-1.5 font-mono font-semibold ${
              cameraType === 'perspective'
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-border bg-bg text-ink-secondary'
            }`}
          >
            PerspectiveCamera
          </button>
          <button
            type="button"
            onClick={() => setCameraType('orthographic')}
            className={`rounded-md border px-3 py-1.5 font-mono font-semibold ${
              cameraType === 'orthographic'
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-border bg-bg text-ink-secondary'
            }`}
          >
            OrthographicCamera
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setZFightingMode((m) => (m === 'good' ? 'bad' : 'good'))}
            className={`rounded-md border px-3 py-1.5 font-mono font-semibold ${
              zFightingMode === 'bad'
                ? 'border-danger bg-danger/15 text-danger'
                : 'border-success/50 bg-success/12 text-success'
            }`}
          >
            {zFightingMode === 'bad'
              ? '💥 Z-Fighting ON (near=0.00005, far=500000)'
              : '✅ Depth سليم (near=0.5, far=50)'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {cameraType === 'perspective' && (
            <label className="inline-flex items-center gap-2 font-mono text-ink-secondary">
              <span>FOV: {fov}°</span>
              <input
                type="range"
                min={20}
                max={110}
                value={fov}
                onChange={(e) => setFov(Number(e.target.value))}
                className="w-24 accent-[var(--token-accent)]"
              />
            </label>
          )}
          <label className="inline-flex items-center gap-2 font-mono text-ink-secondary">
            <span>zoom: {zoom.toFixed(1)}×</span>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-24 accent-[var(--token-accent)]"
            />
          </label>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-ink-secondary">
          <input
            type="checkbox"
            checked={enableDamping}
            onChange={(e) => setEnableDamping(e.target.checked)}
            className="accent-[var(--token-accent)]"
          />
          <span>controls.enableDamping ({enableDamping ? 'ناعم' : 'حاد'})</span>
        </label>
      </div>

      <p className="text-xs text-ink-secondary">
        الـ 3 مكعبات نفس الحجم بالظبط — بدّل لـ <code className="text-accent">OrthographicCamera</code>{' '}
        وشوف إزاي كلهم بقوا بنفس الحجم، وفعّل <strong className="text-danger">Z-Fighting ON</strong>{' '}
        ولف الكاميرا حوالين اللوحتين المتلاصقتين على اليمين عشان تشوف الرعشة الحقيقية للـ Z-Buffer!
      </p>

      <div className="relative overflow-hidden rounded-lg border border-border-strong bg-canvas">
        <div ref={containerRef} className="h-72 w-full sm:h-80" />
        <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded bg-black/65 px-2 py-1 text-[10.5px] text-slate-300">
          اسحب للتدوير · Scroll للزوم
        </div>
      </div>
    </div>
  );
}
