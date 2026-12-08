import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Eye, EyeOff, Layers, RotateCcw } from 'lucide-react';
import { MODELS_3D, type ModelShowcaseItem } from '../data/clinicData';

type FinishPreset = 'natural' | 'clinical' | 'pearl';

const FINISH_OPTIONS: { id: FinishPreset; label: string }[] = [
  { id: 'natural', label: 'Natural A1' },
  { id: 'pearl', label: 'Bleach Pearl' },
  { id: 'clinical', label: 'Cutaway View' },
];

export default function DentalStudio3DViewer() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [activeModelId, setActiveModelId] = useState<ModelShowcaseItem['id']>('anatomy');
  const [viewerActivated, setViewerActivated] = useState(false);
  const [viewerReady, setViewerReady] = useState(false);
  const [viewerError, setViewerError] = useState<string | null>(null);
  const [exploded, setExploded] = useState(0);
  const [finish, setFinish] = useState<FinishPreset>('natural');
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  const activeModel = MODELS_3D.find((m) => m.id === activeModelId) ?? MODELS_3D[0];

  const activeModelIdRef = useRef(activeModelId);
  const explodedTargetRef = useRef(exploded);
  const finishRef = useRef<FinishPreset>(finish);
  const isVisibleRef = useRef(true);
  const requestRenderRef = useRef<() => void>(() => {});
  const loadModelRef = useRef<(modelId: ModelShowcaseItem['id']) => void>(() => {});
  const resetCameraRef = useRef<() => void>(() => {});
  const applyFinishRef = useRef<(preset: FinishPreset) => void>(() => {});

  useEffect(() => {
    activeModelIdRef.current = activeModelId;
    if (viewerActivated) {
      loadModelRef.current(activeModelId);
    }
  }, [activeModelId, viewerActivated]);

  useEffect(() => {
    explodedTargetRef.current = exploded;
    requestRenderRef.current();
  }, [exploded]);

  useEffect(() => {
    finishRef.current = finish;
    applyFinishRef.current(finish);
    requestRenderRef.current();
  }, [finish]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || viewerActivated) return;

    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setViewerActivated(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '120px 0px', threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [viewerActivated]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
        if (isVisibleRef.current && !document.hidden) {
          requestRenderRef.current();
        }
      },
      { threshold: 0.05 },
    );

    visibilityObserver.observe(el);

    const handleVisibilityChange = () => {
      if (!document.hidden && isVisibleRef.current) {
        requestRenderRef.current();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (!viewerActivated) return;
    const mount = canvasMountRef.current;
    if (!mount) return;

    let disposed = false;
    let frameId = 0;
    let renderer: import('three').WebGLRenderer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let cleanupListeners: (() => void) | null = null;

    async function initThreeScene() {
      try {
        const [THREE, { OrbitControls }, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([
          import('three'),
          import('three/addons/controls/OrbitControls.js'),
          import('three/addons/loaders/GLTFLoader.js'),
          import('three/addons/environments/RoomEnvironment.js'),
        ]);

        if (disposed || !mount) return;

        const isSoftwareGl = (() => {
          const probe = document.createElement('canvas').getContext('webgl2');
          if (!probe) return true;
          const ext = probe.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
          const gpu = String(probe.getParameter(param));
          probe.getExtension('WEBGL_lose_context')?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        })();

        const width = Math.max(mount.clientWidth, 320);
        const height = Math.max(mount.clientHeight, 360);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x161d31);
        scene.fog = new THREE.Fog(0x161d31, 6.5, 16);

        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
        camera.position.set(2.4, 1.35, 3.3);

        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.shadowMap.enabled = !isSoftwareGl;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        const canvas = renderer.domElement;
        canvas.className = 'w-full h-full block outline-none cursor-grab active:cursor-grabbing';
        canvas.setAttribute('aria-label', 'Interactive 3D Dental Model Canvas');
        mount.innerHTML = '';
        mount.appendChild(canvas);

        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
        scene.environment = envRT.texture;
        roomEnv.dispose();
        pmremGenerator.dispose();

        // Warm gold key light + cool navy-sky fill + champagne rim light
        const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
        keyLight.position.set(3.5, 5.2, 4.0);
        keyLight.castShadow = !isSoftwareGl;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 16;
        keyLight.shadow.camera.left = -2.2;
        keyLight.shadow.camera.right = 2.2;
        keyLight.shadow.camera.top = 2.2;
        keyLight.shadow.camera.bottom = -2.2;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
        scene.add(keyLight);

        const hemiLight = new THREE.HemisphereLight(0xcdd8f2, 0x22293d, 0.9);
        scene.add(hemiLight);

        const rimLight = new THREE.DirectionalLight(0xe4c37a, 1.3);
        rimLight.position.set(-4.0, 2.5, -3.5);
        scene.add(rimLight);

        // Soft luminous pedestal glow disc on dark navy studio floor
        const shadowCanvas = document.createElement('canvas');
        shadowCanvas.width = 256;
        shadowCanvas.height = 256;
        const sctx = shadowCanvas.getContext('2d');
        if (sctx) {
          const grad = sctx.createRadialGradient(128, 128, 12, 128, 128, 120);
          grad.addColorStop(0, 'rgba(6, 9, 18, 0.68)');
          grad.addColorStop(0.55, 'rgba(6, 9, 18, 0.24)');
          grad.addColorStop(1, 'rgba(6, 9, 18, 0.0)');
          sctx.fillStyle = grad;
          sctx.fillRect(0, 0, 256, 256);
        }
        const shadowTex = new THREE.CanvasTexture(shadowCanvas);
        shadowTex.colorSpace = THREE.SRGBColorSpace;
        const contactShadow = new THREE.Mesh(
          new THREE.PlaneGeometry(3.2, 3.2),
          new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
          }),
        );
        contactShadow.rotation.x = -Math.PI / 2;
        contactShadow.position.y = -1.24;
        scene.add(contactShadow);

        const controls = new OrbitControls(camera, canvas);
        controls.enableDamping = !isSoftwareGl;
        controls.dampingFactor = 0.06;
        controls.enablePan = false;
        controls.minDistance = 2.0;
        controls.maxDistance = 6.2;
        controls.minPolarAngle = 0.35;
        controls.maxPolarAngle = Math.PI * 0.68;
        controls.target.set(0, 0.05, 0);

        const modelContainer = new THREE.Group();
        scene.add(modelContainer);

        const gltfLoader = new GLTFLoader();
        const modelCache = new Map<string, import('three').Group>();

        let currentExploded = 0;
        let lastTickTime = performance.now();
        let renderBusy = false;
        let renderDirty = false;
        const defaultCamPos = new THREE.Vector3(2.4, 1.35, 3.3);
        const targetCamPos = new THREE.Vector3(2.4, 1.35, 3.3);
        let camTransitionActive = false;

        function afterDraw(cb: () => void) {
          if (!renderer || disposed) return;
          const gl = renderer.getContext() as WebGL2RenderingContext;
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) return;
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
        }

        function applyExplodedOffsets(factor: number) {
          modelContainer.traverse((child) => {
            if (child.userData.baseY === undefined) return;
            const explodeOffset = Number(child.userData.explodeY ?? 0);
            child.position.y = Number(child.userData.baseY) + explodeOffset * factor;
          });
        }

        const requestRender = () => {
          if (disposed || !renderer) return;
          if (!isVisibleRef.current || document.hidden) return;
          if (renderBusy) {
            renderDirty = true;
            return;
          }
          renderBusy = true;
          frameId = requestAnimationFrame((now) => {
            if (disposed || !renderer) return;
            renderDirty = false;
            const dt = Math.min((now - lastTickTime) / 1000, 0.05);
            lastTickTime = now;

            let needsFollowUp = false;

            if (Math.abs(currentExploded - explodedTargetRef.current) > 0.002) {
              currentExploded = THREE.MathUtils.damp(
                currentExploded,
                explodedTargetRef.current,
                8,
                dt || 0.016,
              );
              applyExplodedOffsets(currentExploded);
              needsFollowUp = true;
            } else if (currentExploded !== explodedTargetRef.current) {
              currentExploded = explodedTargetRef.current;
              applyExplodedOffsets(currentExploded);
            }

            if (camTransitionActive) {
              camera.position.lerp(targetCamPos, 1 - Math.exp(-7 * (dt || 0.016)));
              if (camera.position.distanceTo(targetCamPos) < 0.015) {
                camera.position.copy(targetCamPos);
                camTransitionActive = false;
              } else {
                needsFollowUp = true;
              }
            }

            const controlsMoved = controls.update();
            if (controlsMoved && controls.enableDamping) {
              needsFollowUp = true;
            }

            renderer.render(scene, camera);

            const finishFrame = () => {
              renderBusy = false;
              if (renderDirty || needsFollowUp) {
                requestRender();
              }
            };

            if (isSoftwareGl) {
              afterDraw(finishFrame);
            } else {
              finishFrame();
            }
          });
        };

        requestRenderRef.current = requestRender;

        const applyFinishMaterials = (preset: FinishPreset) => {
          modelContainer.traverse((child) => {
            if (!(child instanceof THREE.Mesh)) return;
            const name = child.name;
            const mat = child.material;
            if (!(mat instanceof THREE.MeshPhysicalMaterial || mat instanceof THREE.MeshStandardMaterial)) {
              return;
            }

            if (name.includes('EnamelCrown') || name.includes('ZirconiaCrown')) {
              if (preset === 'pearl') {
                mat.color.setHex(0xfbfaf7);
                mat.opacity = 0.96;
                mat.transparent = false;
              } else if (preset === 'clinical') {
                mat.color.setHex(0xf4efe6);
                mat.opacity = name.includes('EnamelCrown') ? 0.42 : 0.95;
                mat.transparent = name.includes('EnamelCrown');
              } else {
                mat.color.setHex(0xf5f0e6);
                mat.opacity = name.includes('EnamelCrown') ? 0.88 : 1.0;
                mat.transparent = name.includes('EnamelCrown');
              }
              mat.needsUpdate = true;
            }
          });
        };

        applyFinishRef.current = applyFinishMaterials;

        function upgradeLoadedSceneMaterials(root: import('three').Object3D, modelId: ModelShowcaseItem['id']) {
          root.traverse((child) => {
            if (!(child instanceof THREE.Mesh)) return;
            child.castShadow = !isSoftwareGl;
            child.receiveShadow = !isSoftwareGl;

            const name = child.name;
            child.userData.baseY = child.position.y;

            if (name.includes('EnamelCrown') || name.includes('ZirconiaCrown')) {
              child.userData.explodeY = 0.72;
            } else if (name.includes('TitaniumAbutment') || name.includes('DentinCore')) {
              child.userData.explodeY = 0.24;
            } else if (name.includes('GingivalCollar') || name.includes('OperatoryLampHead')) {
              child.userData.explodeY = 0.42;
            } else if (name.includes('TitaniumFixture') || name.includes('PulpChamber')) {
              child.userData.explodeY = -0.35;
            } else if (name.includes('ChairHeadrest')) {
              child.userData.explodeY = 0.35;
            } else if (name.includes('ChairBackrest')) {
              child.userData.explodeY = 0.16;
            } else {
              child.userData.explodeY = 0;
            }

            const oldMat = child.material as import('three').MeshStandardMaterial;
            const baseColor = oldMat?.color ? oldMat.color.clone() : new THREE.Color(0xf5f0e6);

            if (name.includes('EnamelCrown') || name.includes('ZirconiaCrown')) {
              child.material = new THREE.MeshPhysicalMaterial({
                color: baseColor,
                roughness: 0.12,
                metalness: 0.02,
                clearcoat: 1.0,
                clearcoatRoughness: 0.08,
                ior: 1.62,
                transparent: name.includes('EnamelCrown'),
                opacity: name.includes('EnamelCrown') ? 0.88 : 1.0,
                depthWrite: !name.includes('EnamelCrown'),
              });
            } else if (name.includes('Titanium') || name.includes('LampArm')) {
              child.material = new THREE.MeshPhysicalMaterial({
                color: name.includes('Abutment') || name.includes('LampArm') ? new THREE.Color(0xdca785) : baseColor,
                roughness: 0.22,
                metalness: 0.92,
                anisotropy: 0.78,
                clearcoat: 0.25,
              });
            } else {
              child.material = new THREE.MeshStandardMaterial({
                color: baseColor,
                roughness: modelId === 'operatory' ? 0.58 : 0.42,
                metalness: name.includes('Base') || name.includes('Pedestal') ? 0.65 : 0.04,
              });
            }
          });
        }

        function buildProceduralFallback(modelId: ModelShowcaseItem['id']): import('three').Group {
          const group = new THREE.Group();
          if (modelId === 'implant') {
            const fixture = new THREE.Mesh(
              new THREE.CylinderGeometry(0.28, 0.19, 1.05, 24),
              new THREE.MeshStandardMaterial({ color: 0x949ba1, metalness: 0.9, roughness: 0.26 }),
            );
            fixture.name = 'TitaniumFixture';
            fixture.position.y = -0.58;
            const crown = new THREE.Mesh(
              new THREE.SphereGeometry(0.48, 24, 20),
              new THREE.MeshPhysicalMaterial({ color: 0xf6f1e7, roughness: 0.14, clearcoat: 1.0 }),
            );
            crown.name = 'ZirconiaCrown';
            crown.position.y = 0.48;
            group.add(fixture, crown);
          } else {
            const crown = new THREE.Mesh(
              new THREE.SphereGeometry(0.58, 28, 22),
              new THREE.MeshPhysicalMaterial({
                color: 0xf7f3ea,
                roughness: 0.12,
                clearcoat: 1.0,
                transparent: true,
                opacity: 0.88,
              }),
            );
            crown.name = 'EnamelCrown';
            crown.scale.set(1, 0.85, 0.92);
            crown.position.y = 0.32;
            const dentin = new THREE.Mesh(
              new THREE.CylinderGeometry(0.38, 0.16, 1.15, 22),
              new THREE.MeshStandardMaterial({ color: 0xe6d2ab, roughness: 0.45 }),
            );
            dentin.name = 'DentinCore';
            dentin.position.y = -0.25;
            group.add(crown, dentin);
          }
          upgradeLoadedSceneMaterials(group, modelId);
          return group;
        }

        const loadModel = async (modelId: ModelShowcaseItem['id']) => {
          const spec = MODELS_3D.find((m) => m.id === modelId) ?? MODELS_3D[0];
          modelContainer.clear();

          let loadedGroup = modelCache.get(spec.glbPath);
          if (!loadedGroup) {
            try {
              const gltf = await gltfLoader.loadAsync(spec.glbPath);
              loadedGroup = gltf.scene;
              upgradeLoadedSceneMaterials(loadedGroup, modelId);
              modelCache.set(spec.glbPath, loadedGroup);
            } catch {
              loadedGroup = buildProceduralFallback(modelId);
              modelCache.set(spec.glbPath, loadedGroup);
            }
          }

          if (disposed) return;
          const instance = loadedGroup.clone();
          modelContainer.add(instance);
          applyFinishMaterials(finishRef.current);
          applyExplodedOffsets(explodedTargetRef.current);
          setViewerReady(true);
          requestRender();
        };

        loadModelRef.current = (id) => {
          void loadModel(id);
        };

        resetCameraRef.current = () => {
          targetCamPos.copy(defaultCamPos);
          controls.target.set(0, 0.05, 0);
          camTransitionActive = true;
          requestRender();
        };

        const onControlStart = () => {
          camTransitionActive = false;
        };
        const onControlChange = () => {
          requestRender();
        };
        controls.addEventListener('start', onControlStart);
        controls.addEventListener('change', onControlChange);

        const onContextLost = (e: Event) => {
          e.preventDefault();
          setViewerError('3D graphics context paused. Showing clinical poster.');
        };
        const onContextRestored = () => {
          setViewerError(null);
          requestRender();
        };
        canvas.addEventListener('webglcontextlost', onContextLost);
        canvas.addEventListener('webglcontextrestored', onContextRestored);

        resizeObserver = new ResizeObserver((entries) => {
          if (disposed || !renderer) return;
          const rect = entries[0]?.contentRect;
          if (!rect || rect.width < 10 || rect.height < 10) return;
          camera.aspect = rect.width / rect.height;
          camera.updateProjectionMatrix();
          renderer.setSize(rect.width, rect.height);
          requestRender();
        });
        resizeObserver.observe(mount);

        cleanupListeners = () => {
          controls.removeEventListener('start', onControlStart);
          controls.removeEventListener('change', onControlChange);
          canvas.removeEventListener('webglcontextlost', onContextLost);
          canvas.removeEventListener('webglcontextrestored', onContextRestored);
          controls.dispose();
          envRT.dispose();
          shadowTex.dispose();
        };

        await loadModel(activeModelIdRef.current);
      } catch {
        if (!disposed) {
          setViewerError('Interactive 3D preview requires WebGL. Static clinical render displayed.');
        }
      }
    }

    void initThreeScene();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver?.disconnect();
      cleanupListeners?.();
      renderer?.dispose();
    };
  }, [viewerActivated]);

  const handleManualLoad = useCallback(() => {
    setViewerError(null);
    setViewerActivated(true);
  }, []);

  return (
    <section
      id="interactive-3d"
      ref={sectionRef}
      aria-labelledby="heading-3d-studio"
      className="py-16 lg:py-24 border-t border-[#2B3552] bg-[#111728] text-[#F6EFE2]"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#E4C37A] tracking-wide mb-2">
              Digital Diagnostics &amp; 3D Anatomy
            </p>
            <h2
              id="heading-3d-studio"
              className="text-3xl lg:text-4xl font-semibold text-[#F6EFE2] leading-tight text-balance"
            >
              Inspect restorations in interactive 3D before your visit
            </h2>
          </div>
          <p className="text-sm text-[#C8C0B4] max-w-md leading-relaxed">
            Engineered with progressive lazy loading: your initial page renders immediately while
            lightweight glTF binaries load on demand.
          </p>
        </div>

        {/* Model Selector Tabs */}
        <div
          role="tablist"
          aria-label="Select 3D dental showcase model"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#182036] border border-[#2B3552] rounded-lg mb-6"
        >
          {MODELS_3D.map((model) => {
            const isSelected = model.id === activeModelId;
            return (
              <button
                key={model.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveModelId(model.id)}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#E4C37A] text-[#111728]'
                    : 'text-[#C8C0B4] hover:text-[#F6EFE2]'
                }`}
              >
                {model.label}
              </button>
            );
          })}
        </div>

        {/* 3D Viewport Frame */}
        <div className="relative rounded-xl border border-[#2B3552] bg-[#161D31] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Interactive Canvas / Poster Stage */}
            <div className="lg:col-span-8 relative min-h-[400px] lg:min-h-[500px] bg-[#161D31]">
              {(!viewerActivated || !viewerReady || viewerError) && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#161D31]">
                  <img
                    src={activeModel.posterPath}
                    alt={activeModel.title}
                    width={1200}
                    height={900}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111728]/90 via-[#111728]/35 to-transparent flex flex-col justify-end p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-[#F6EFE2]">
                          {viewerError ?? activeModel.title}
                        </p>
                        <p className="text-xs text-[#C8C0B4] mt-1">
                          {activeModel.polyBudget} · Interactive WebGL pauses automatically when
                          off-screen
                        </p>
                      </div>
                      {!viewerActivated && (
                        <button
                          type="button"
                          onClick={handleManualLoad}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#E4C37A] text-[#111728] hover:bg-[#EDD08E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Box className="w-4 h-4" aria-hidden="true" />
                          <span>Load 3D View</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Isolated Three.js Mount Container */}
              <div ref={canvasMountRef} className="w-full h-[400px] lg:h-[500px]" />

              {/* Collapsible Bottom Control Dock */}
              {viewerReady && !viewerError && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[92%] max-w-[660px] flex flex-col items-center pointer-events-none">
                  <button
                    type="button"
                    onClick={() => setControlsCollapsed((prev) => !prev)}
                    className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 mb-1.5 text-xs font-medium rounded-t-md bg-[#111728] border border-b-0 border-[#2B3552] text-[#E4C37A] hover:text-[#F6EFE2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {controlsCollapsed ? (
                      <>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Show 3D Controls</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Hide Controls</span>
                      </>
                    )}
                  </button>

                  {!controlsCollapsed && (
                    <div className="pointer-events-auto w-full rounded-lg bg-[#111728]/95 border border-[#2B3552] px-4 py-3 text-[#F6EFE2] flex flex-wrap items-center justify-between gap-4">
                      <label className="flex items-center gap-3 text-xs font-medium flex-1 min-w-[180px]">
                        <Layers className="w-4 h-4 text-[#E4C37A] shrink-0" aria-hidden="true" />
                        <span className="whitespace-nowrap">Exploded View</span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.02}
                          value={exploded}
                          onChange={(e) => setExploded(parseFloat(e.target.value))}
                          aria-label="Exploded anatomy separation"
                          className="w-full accent-[#E4C37A] cursor-pointer"
                        />
                        <span className="tabular-nums w-8 text-right text-[#E4C37A]">
                          {Math.round(exploded * 100)}%
                        </span>
                      </label>

                      <div className="flex items-center gap-1.5">
                        {FINISH_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setFinish(opt.id)}
                            className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              finish === opt.id
                                ? 'bg-[#E4C37A] text-[#111728]'
                                : 'bg-[#1D2640] text-[#F6EFE2] hover:bg-[#273354]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}

                        <button
                          type="button"
                          onClick={() => resetCameraRef.current()}
                          aria-label="Reset 3D camera position"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded bg-[#1D2640] text-[#F6EFE2] hover:bg-[#273354] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reset</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Companion Clinical Context Column */}
            <div className="lg:col-span-4 p-6 lg:p-8 border-t lg:border-t-0 lg:border-l border-[#2B3552] bg-[#182036] flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-semibold text-[#E4C37A] tracking-wide mb-2">
                  {activeModel.polyBudget}
                </p>
                <h3 className="text-2xl font-semibold text-[#F6EFE2] leading-snug mb-3">
                  {activeModel.title}
                </h3>
                <p className="text-sm text-[#C8C0B4] leading-relaxed mb-6">
                  {activeModel.description}
                </p>

                <dl className="space-y-3 border-t border-[#2B3552] pt-5 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#C8C0B4]">Asset Path</dt>
                    <dd className="font-medium text-[#F6EFE2] text-xs font-mono truncate max-w-[200px]">
                      {activeModel.glbPath}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#C8C0B4]">Loading Mode</dt>
                    <dd className="font-medium text-[#F6EFE2]">Lazy / On-Demand</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#C8C0B4]">Interaction</dt>
                    <dd className="font-medium text-[#F6EFE2]">Drag to orbit · Scroll to zoom</dd>
                  </div>
                </dl>
              </div>

              <div className="pt-4 border-t border-[#2B3552]">
                <a
                  href="#appointment"
                  className="w-full inline-flex items-center justify-center px-5 py-3 text-sm font-semibold rounded-lg bg-[#E4C37A] text-[#111728] hover:bg-[#EDD08E] transition-colors whitespace-nowrap"
                >
                  Book a 3D Diagnostic Scan
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
