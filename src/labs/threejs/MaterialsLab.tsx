import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SCENE_PALETTE } from './scenePalette';

type MaterialKind = 'standard' | 'physical' | 'basic' | 'lambert' | 'phong' | 'normal';

export default function MaterialsLab() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [matKind, setMatKind] = useState<MaterialKind>('standard');
  const [metalness, setMetalness] = useState(1.0);
  const [roughness, setRoughness] = useState(0.18);
  const [hasEnvironment, setHasEnvironment] = useState(true);
  const [alphaMode, setAlphaMode] = useState<'opaque' | 'depthBug' | 'alphaTest'>('opaque');

  const stateRef = useRef({ matKind, metalness, roughness, hasEnvironment, alphaMode });
  stateRef.current = { matKind, metalness, roughness, hasEnvironment, alphaMode };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SCENE_PALETTE.background);

    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(0, 1.3, 4.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;

    const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
    dirLight.position.set(4, 5, 4);
    scene.add(dirLight);

    // Main PBR hero knot
    const knotGeom = new THREE.TorusKnotGeometry(0.85, 0.28, 128, 32);
    const mats: Record<MaterialKind, THREE.Material> = {
      standard: new THREE.MeshStandardMaterial({ color: SCENE_PALETTE.gold, metalness: 1, roughness: 0.18 }),
      physical: new THREE.MeshPhysicalMaterial({
        color: SCENE_PALETTE.gold,
        metalness: 1,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      }),
      basic: new THREE.MeshBasicMaterial({ color: SCENE_PALETTE.gold }),
      lambert: new THREE.MeshLambertMaterial({ color: SCENE_PALETTE.gold }),
      phong: new THREE.MeshPhongMaterial({ color: SCENE_PALETTE.gold, shininess: 90 }),
      normal: new THREE.MeshNormalMaterial(),
    };
    const heroMesh = new THREE.Mesh(knotGeom, mats.standard);
    scene.add(heroMesh);

    // Transparency cutout demo planes (procedural alpha circle grid)
    const alphaCanvas = document.createElement('canvas');
    alphaCanvas.width = 256;
    alphaCanvas.height = 256;
    const ctx = alphaCanvas.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = SCENE_PALETTE.cutoutGreen;
    for (let y = 32; y < 256; y += 64) {
      for (let x = 32; x < 256; x += 64) {
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const alphaTex = new THREE.CanvasTexture(alphaCanvas);
    alphaTex.colorSpace = THREE.SRGBColorSpace;

    const planeGeom = new THREE.PlaneGeometry(2.1, 2.1);
    const frontCutoutMat = new THREE.MeshStandardMaterial({
      map: alphaTex,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: true,
    });
    const backCutoutMat = new THREE.MeshStandardMaterial({
      color: SCENE_PALETTE.sky,
      roughness: 0.4,
      side: THREE.DoubleSide,
    });
    const frontPlane = new THREE.Mesh(planeGeom, frontCutoutMat);
    const backPlane = new THREE.Mesh(planeGeom, backCutoutMat);
    frontPlane.position.set(0, 0, 0.55);
    backPlane.position.set(0, 0, -0.55);
    const alphaGroup = new THREE.Group();
    alphaGroup.add(frontPlane, backPlane);
    alphaGroup.visible = false;
    scene.add(alphaGroup);

    const resizeObserver = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    });
    resizeObserver.observe(el);

    const clock = new THREE.Clock();
    let rafId = 0;
    let lastAlphaMode = '';

    function animate() {
      rafId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const s = stateRef.current;

      scene.environment = s.hasEnvironment ? envRT.texture : null;

      if (s.alphaMode === 'opaque') {
        heroMesh.visible = true;
        alphaGroup.visible = false;
        heroMesh.material = mats[s.matKind];
        if (s.matKind === 'standard' || s.matKind === 'physical') {
          const pbr = mats[s.matKind] as THREE.MeshStandardMaterial;
          pbr.metalness = s.metalness;
          pbr.roughness = s.roughness;
        }
        heroMesh.rotation.y += delta * 0.45;
      } else {
        heroMesh.visible = false;
        alphaGroup.visible = true;
        if (lastAlphaMode !== s.alphaMode) {
          lastAlphaMode = s.alphaMode;
          if (s.alphaMode === 'depthBug') {
            frontCutoutMat.transparent = true;
            frontCutoutMat.depthWrite = true;
            frontCutoutMat.alphaTest = 0;
          } else {
            frontCutoutMat.transparent = false;
            frontCutoutMat.depthWrite = true;
            frontCutoutMat.alphaTest = 0.5;
          }
          frontCutoutMat.needsUpdate = true;
        }
        alphaGroup.rotation.y += delta * 0.4;
      }

      controls.update(delta);
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      knotGeom.dispose();
      Object.values(mats).forEach((m) => m.dispose());
      planeGeom.dispose();
      alphaTex.dispose();
      frontCutoutMat.dispose();
      backCutoutMat.dispose();
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-lg border border-border bg-elevated/60 p-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(['standard', 'physical', 'basic', 'lambert', 'phong', 'normal'] as MaterialKind[]).map(
              (k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setAlphaMode('opaque');
                    setMatKind(k);
                  }}
                  className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                    alphaMode === 'opaque' && matKind === k
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-border bg-bg text-ink-secondary'
                  }`}
                >
                  {k}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => setHasEnvironment((v) => !v)}
            className={`rounded-md border px-3 py-1 font-mono text-[11px] font-bold ${
              hasEnvironment
                ? 'border-success/50 bg-success/15 text-success'
                : 'border-danger/60 bg-danger/15 text-danger'
            }`}
          >
            scene.environment: {hasEnvironment ? 'ON (IBL)' : 'OFF (المعدن يسود!)'}
          </button>
        </div>

        {(matKind === 'standard' || matKind === 'physical') && alphaMode === 'opaque' && (
          <div className="flex flex-wrap items-center gap-5 border-t border-border pt-2.5 font-mono text-ink-secondary">
            <label className="inline-flex items-center gap-2">
              <span>metalness: {metalness.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={metalness}
                onChange={(e) => setMetalness(Number(e.target.value))}
                className="w-28 accent-[var(--token-accent)]"
              />
            </label>
            <label className="inline-flex items-center gap-2">
              <span>roughness: {roughness.toFixed(2)}</span>
              <input
                type="range"
                min={0.02}
                max={1}
                step={0.02}
                value={roughness}
                onChange={(e) => setRoughness(Number(e.target.value))}
                className="w-28 accent-[var(--token-accent)]"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
          <span className="text-ink-muted">تجربة الشفافية والـ Depth:</span>
          <button
            type="button"
            onClick={() => setAlphaMode('depthBug')}
            className={`rounded border px-2.5 py-1 font-mono text-[11px] ${
              alphaMode === 'depthBug'
                ? 'border-danger bg-danger/15 text-danger font-bold'
                : 'border-border bg-bg text-ink-secondary'
            }`}
          >
            ❌ transparent + depthWrite: true
          </button>
          <button
            type="button"
            onClick={() => setAlphaMode('alphaTest')}
            className={`rounded border px-2.5 py-1 font-mono text-[11px] ${
              alphaMode === 'alphaTest'
                ? 'border-success bg-success/15 text-success font-bold'
                : 'border-border bg-bg text-ink-secondary'
            }`}
          >
            ✅ Cutout (alphaTest: 0.5)
          </button>
        </div>
      </div>

      <p className="text-xs text-ink-secondary">
        خلي <code>metalness = 1.0</code> واضغط على{' '}
        <strong className="text-danger">scene.environment: OFF</strong> عشان تشوف بعينك ليه المعدن
        بيطلع أسود كحل من غير Environment Map رغم وجود <code>DirectionalLight</code>!
      </p>

      <div className="relative overflow-hidden rounded-lg border border-border-strong bg-canvas">
        <div ref={containerRef} className="h-72 w-full sm:h-80" />
      </div>
    </div>
  );
}
