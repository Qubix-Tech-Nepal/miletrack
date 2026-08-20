import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ShieldCheck, Navigation, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export type VisualMode = 'irs_shield' | 'fleet_mesh' | 'settlement';

interface Auth3DCanvasProps {
  activeMode?: VisualMode;
  onModeChange?: (mode: VisualMode) => void;
  className?: string;
}

export function Auth3DCanvas({
  activeMode: controlledMode,
  onModeChange,
  className = '',
}: Auth3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [internalMode, setInternalMode] = useState<VisualMode>('irs_shield');
  const currentMode = controlledMode || internalMode;

  const handleSelectMode = (mode: VisualMode) => {
    if (onModeChange) {
      onModeChange(mode);
    } else {
      setInternalMode(mode);
    }
  };

  // State refs for Three.js animation lerping
  const targetCameraPos = useRef(new THREE.Vector3(20, 16, 24));
  const targetLookAt = useRef(new THREE.Vector3(0, 2, 0));
  const activeColorTheme = useRef(new THREE.Color(0x10b981));

  useEffect(() => {
    switch (currentMode) {
      case 'irs_shield':
        targetCameraPos.current.set(18, 14, 22);
        targetLookAt.current.set(0, 1.5, 0);
        activeColorTheme.current.set(0x10b981);
        break;
      case 'fleet_mesh':
        targetCameraPos.current.set(24, 20, 16);
        targetLookAt.current.set(2, 1, -2);
        activeColorTheme.current.set(0x0284c7);
        break;
      case 'settlement':
        targetCameraPos.current.set(14, 22, 26);
        targetLookAt.current.set(-1, 2, 1);
        activeColorTheme.current.set(0x6366f1);
        break;
    }
  }, [currentMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || 600;
    let height = container.clientHeight || 700;

    // 1. SCENE & LIGHT FOG
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);
    scene.fog = new THREE.FogExp2(0xf8fafc, 0.022);

    // 2. CAMERA
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    camera.position.copy(targetCameraPos.current);
    camera.lookAt(targetLookAt.current);

    // 3. RENDERER
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 4. LIGHTS
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
    dirLight.position.set(25, 40, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const dynamicLight = new THREE.PointLight(0x10b981, 2.5, 45);
    dynamicLight.position.set(0, 10, 0);
    scene.add(dynamicLight);

    const secondaryLight = new THREE.PointLight(0x38bdf8, 1.5, 40);
    secondaryLight.position.set(-15, 8, 10);
    scene.add(secondaryLight);

    // 5. ISOMETRIC FLOOR GRID
    const gridHelper = new THREE.GridHelper(60, 30, 0xcfd8dc, 0xe2e8f0);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    // 6. ARCHITECTURAL CITY PODIUMS & HUBS
    const cityGroup = new THREE.Group();
    const hubMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
      metalness: 0.1,
    });
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transmission: 0.85,
      opacity: 0.9,
      transparent: true,
      roughness: 0.1,
      ior: 1.5,
      thickness: 1.2,
    });
    const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.4 });

    const buildingDefs = [
      { x: 0, z: 0, w: 4.5, d: 4.5, h: 7, isHQ: true },
      { x: -7, z: -5, w: 3, d: 3.5, h: 4.5 },
      { x: 7, z: -6, w: 3.2, d: 3, h: 5.2 },
      { x: -8, z: 6, w: 3.5, d: 3, h: 3.8 },
      { x: 8, z: 7, w: 3, d: 3.8, h: 4.2 },
      { x: 0, z: -10, w: 3.5, d: 3, h: 3 },
      { x: -12, z: 0, w: 2.8, d: 2.8, h: 2.5 },
      { x: 12, z: 1, w: 2.8, d: 3, h: 3.2 },
    ];

    buildingDefs.forEach((b) => {
      const geo = new THREE.BoxGeometry(b.w, b.h, b.d);
      const mesh = new THREE.Mesh(geo, b.isHQ ? glassMaterial : hubMaterial);
      mesh.position.set(b.x, b.h / 2, b.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      cityGroup.add(mesh);

      const wireGeo = new THREE.EdgesGeometry(geo);
      const wire = new THREE.LineSegments(wireGeo, edgeMaterial);
      wire.position.copy(mesh.position);
      cityGroup.add(wire);
    });

    scene.add(cityGroup);

    // 7. GLOWING ROUTE SPLINES
    const routePoints1 = [
      new THREE.Vector3(-12, 0.4, 0),
      new THREE.Vector3(-7, 0.6, -5),
      new THREE.Vector3(0, 0.8, 0),
      new THREE.Vector3(7, 0.6, -6),
      new THREE.Vector3(12, 0.4, 1),
    ];
    const curve1 = new THREE.CatmullRomCurve3(routePoints1);
    const tubeGeo1 = new THREE.TubeGeometry(curve1, 64, 0.12, 8, false);
    const tubeMat1 = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.6,
      roughness: 0.2,
    });
    const tube1 = new THREE.Mesh(tubeGeo1, tubeMat1);
    scene.add(tube1);

    const routePoints2 = [
      new THREE.Vector3(-8, 0.4, 6),
      new THREE.Vector3(-2, 0.6, 3),
      new THREE.Vector3(0, 0.8, 0),
      new THREE.Vector3(4, 0.6, 4),
      new THREE.Vector3(8, 0.4, 7),
    ];
    const curve2 = new THREE.CatmullRomCurve3(routePoints2);
    const tubeGeo2 = new THREE.TubeGeometry(curve2, 64, 0.09, 8, false);
    const tubeMat2 = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0284c7,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });
    const tube2 = new THREE.Mesh(tubeGeo2, tubeMat2);
    scene.add(tube2);

    // 8. PULSING WAYPOINT NODES
    const nodeGroup = new THREE.Group();
    const nodeGeo = new THREE.SphereGeometry(0.35, 16, 16);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x10b981,
      emissiveIntensity: 0.8,
      metalness: 0.8,
      roughness: 0.1,
    });

    const waypointPositions = [
      new THREE.Vector3(-12, 0.5, 0),
      new THREE.Vector3(-7, 0.7, -5),
      new THREE.Vector3(0, 7.4, 0),
      new THREE.Vector3(7, 0.7, -6),
      new THREE.Vector3(12, 0.5, 1),
      new THREE.Vector3(-8, 0.5, 6),
      new THREE.Vector3(8, 0.5, 7),
    ];

    const rings: THREE.Mesh[] = [];
    const ringGeo = new THREE.RingGeometry(0.5, 0.65, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
    });

    waypointPositions.forEach((pos) => {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.copy(pos);
      nodeGroup.add(node);

      if (pos.y < 2) {
        const ring = new THREE.Mesh(ringGeo, ringMat.clone());
        ring.position.set(pos.x, 0.05, pos.z);
        nodeGroup.add(ring);
        rings.push(ring);
      }
    });
    scene.add(nodeGroup);

    // 9. ANIMATED PACKET CARRIERS
    const packetGeo = new THREE.SphereGeometry(0.22, 12, 12);
    const packetMat1 = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const packet1 = new THREE.Mesh(packetGeo, packetMat1);
    scene.add(packet1);

    const packetMat2 = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
    const packet2 = new THREE.Mesh(packetGeo, packetMat2);
    scene.add(packet2);

    // MOUSE PARALLAX
    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    container.addEventListener('mousemove', handleMouseMove);

    // RESIZE HANDLER
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 10. ANIMATION LOOP
    let animFrameId: number;
    let clock = new THREE.Clock();

    const currentLook = new THREE.Vector3().copy(targetLookAt.current);

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth camera interpolation towards mode target + mouse parallax
      const camTargetWithMouse = new THREE.Vector3(
        targetCameraPos.current.x + mouseX * 2,
        targetCameraPos.current.y - mouseY * 1.2,
        targetCameraPos.current.z + mouseX * 1.2
      );
      camera.position.lerp(camTargetWithMouse, 0.035);

      currentLook.lerp(targetLookAt.current, 0.035);
      camera.lookAt(currentLook);

      // Light color interpolation
      dynamicLight.color.lerp(activeColorTheme.current, 0.05);

      // Animate packet along curves
      const t1 = (elapsedTime * 0.18) % 1;
      const point1 = curve1.getPoint(t1);
      packet1.position.copy(point1);

      const t2 = (elapsedTime * 0.22 + 0.5) % 1;
      const point2 = curve2.getPoint(t2);
      packet2.position.copy(point2);

      // Animate pulsing rings
      rings.forEach((r, idx) => {
        const scale = 1 + Math.sin(elapsedTime * 3 + idx) * 0.25;
        r.scale.set(scale, scale, 1);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.7 - (scale - 1) * 1.2;
      });

      // City subtle rotation
      cityGroup.rotation.y = Math.sin(elapsedTime * 0.08) * 0.03;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameId);
      container.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className={`relative w-full h-full flex flex-col justify-end p-6 sm:p-8 overflow-hidden bg-slate-50 border-r border-slate-200/80 ${className}`}>
      {/* 3D WebGL Canvas Layer */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Interactive Card & Mode Selector */}
      <div className="relative z-10 space-y-3 pointer-events-none max-w-sm">
        <AnimatePresence mode="wait">
          {currentMode === 'irs_shield' && (
            <motion.div
              key="irs"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 shadow-sm pointer-events-auto space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/80">
                  <ShieldCheck className="w-3 h-3" />
                  IRS Accountable Plan
                </span>
                <span className="text-[11px] font-mono font-semibold text-slate-600">$0.67 / mi</span>
              </div>
              <h4 className="text-xs font-bold text-slate-900 leading-snug">
                Automated Commute Subtraction
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Subtracts statutory home-to-office base commute miles per IRS Rev. Rul. 99-7 with zero tax exposure.
              </p>
            </motion.div>
          )}

          {currentMode === 'fleet_mesh' && (
            <motion.div
              key="mesh"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 shadow-sm pointer-events-auto space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200/80">
                  <Navigation className="w-3 h-3" />
                  GPS Route Telemetry
                </span>
                <span className="text-[11px] font-mono font-semibold text-slate-600">18.4% Intercepted</span>
              </div>
              <h4 className="text-xs font-bold text-slate-900 leading-snug">
                Audit Trail & Route Proof
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Verifies road splines and prevents mileage inflation, weekend leakage, and manual odometer rounding.
              </p>
            </motion.div>
          )}

          {currentMode === 'settlement' && (
            <motion.div
              key="settle"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200/90 shadow-sm pointer-events-auto space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200/80">
                  <Layers className="w-3 h-3" />
                  Direct Settlement
                </span>
                <span className="text-[11px] font-mono font-semibold text-slate-600">NACHA ACH</span>
              </div>
              <h4 className="text-xs font-bold text-slate-900 leading-snug">
                One-Click ERP Disbursement
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Exports approved reimbursement batches directly to Workday, SAP, NetSuite, and payroll systems.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3D Mode Selector Buttons */}
        <div className="p-1 rounded-xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-2xs flex items-center gap-1 pointer-events-auto">
          <button
            type="button"
            onClick={() => handleSelectMode('irs_shield')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer select-none ${
              currentMode === 'irs_shield'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>IRS Shield</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectMode('fleet_mesh')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer select-none ${
              currentMode === 'fleet_mesh'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <Navigation className="w-3 h-3 text-sky-400" />
            <span>GPS Mesh</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectMode('settlement')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer select-none ${
              currentMode === 'settlement'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <Layers className="w-3 h-3 text-indigo-400" />
            <span>Settlement</span>
          </button>
        </div>
      </div>
    </div>
  );
}
