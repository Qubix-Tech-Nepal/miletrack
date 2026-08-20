import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Background3DSceneProps {
  className?: string;
}

export function Background3DScene({ className = '' }: Background3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    // 1. SCENE SETUP - Light, High-End Architectural Aesthetics
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf8fafc, 0.018);

    // 2. CAMERA SETUP (Isometric perspective matching reference screenshot)
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    camera.position.set(24, 18, 30);
    camera.lookAt(0, 2, 0);

    // 3. RENDERER
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 4. LIGHTING
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xe2e8f0, 1.5);
    dirLight.position.set(30, 45, 25);
    scene.add(dirLight);

    const pointLight1 = new THREE.PointLight(0x38bdf8, 1.2, 50);
    pointLight1.position.set(-15, 12, 10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x818cf8, 1.0, 50);
    pointLight2.position.set(15, 10, -10);
    scene.add(pointLight2);

    // 5. ISOMETRIC ARCHITECTURAL GRID BASE
    const gridHelper = new THREE.GridHelper(70, 35, 0xdbeafe, 0xf1f5f9);
    gridHelper.position.y = -0.05;
    scene.add(gridHelper);

    // 6. ARCHITECTURAL CITY BLOCKS / BUILDINGS (Matching reference screenshot)
    const buildingsGroup = new THREE.Group();
    const buildingMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.65,
      roughness: 0.15,
      metalness: 0.05,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.5,
    });

    const buildingPositions = [
      // Left cluster
      { x: -14, z: 6, w: 5.5, h: 7, d: 5.5 },
      { x: -18, z: -4, w: 4.5, h: 10, d: 4.5 },
      { x: -10, z: -10, w: 4, h: 5.5, d: 4 },
      { x: -20, z: 12, w: 6, h: 8.5, d: 6 },
      { x: -8, z: 12, w: 3.5, h: 4, d: 3.5 },

      // Center-back cluster
      { x: -4, z: -16, w: 5, h: 12, d: 5 },
      { x: 4, z: -18, w: 6, h: 9, d: 6 },
      { x: 0, z: -8, w: 3.5, h: 3, d: 3.5 },

      // Right cluster
      { x: 12, z: 8, w: 6, h: 8, d: 6 },
      { x: 16, z: -2, w: 5, h: 11, d: 5 },
      { x: 20, z: 6, w: 4.5, h: 6.5, d: 4.5 },
      { x: 8, z: -10, w: 4, h: 5, d: 4 },
      { x: 18, z: -14, w: 5.5, h: 9.5, d: 5.5 },
    ];

    buildingPositions.forEach((b) => {
      const geo = new THREE.BoxGeometry(b.w, b.h, b.d);
      const mesh = new THREE.Mesh(geo, buildingMat);
      mesh.position.set(b.x, b.h / 2, b.z);

      // Add crisp architectural outlines
      const edges = new THREE.EdgesGeometry(geo);
      const line = new THREE.LineSegments(edges, edgeMat);
      mesh.add(line);

      buildingsGroup.add(mesh);
    });
    scene.add(buildingsGroup);

    // 7. WEAVING MILEAGE ROUTE HIGHWAYS / SPLINE RIBBONS (Light Blue & Purple ribbons from screenshot)
    // Route 1 (Primary Cyan-Blue Arc)
    const curvePoints1 = [
      new THREE.Vector3(-22, 1.2, 14),
      new THREE.Vector3(-14, 2.5, 4),
      new THREE.Vector3(-4, 4.2, 0),
      new THREE.Vector3(6, 3.0, 4),
      new THREE.Vector3(16, 4.8, 12),
      new THREE.Vector3(22, 2.0, 4),
      new THREE.Vector3(14, 3.5, -8),
      new THREE.Vector3(0, 5.0, -12),
      new THREE.Vector3(-12, 3.2, -6),
      new THREE.Vector3(-22, 1.2, 14),
    ];
    const spline1 = new THREE.CatmullRomCurve3(curvePoints1, true, 'centripetal', 0.4);

    const tubeGeo1 = new THREE.TubeGeometry(spline1, 140, 0.32, 10, true);
    const tubeMat1 = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55,
      roughness: 0.2,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
    });
    const tubeMesh1 = new THREE.Mesh(tubeGeo1, tubeMat1);
    scene.add(tubeMesh1);

    // Route 2 (Secondary Indigo-Violet Cross Route)
    const curvePoints2 = [
      new THREE.Vector3(20, 1.5, -12),
      new THREE.Vector3(10, 4.0, -4),
      new THREE.Vector3(-2, 2.8, 4),
      new THREE.Vector3(-16, 3.6, 8),
      new THREE.Vector3(-6, 4.5, -6),
      new THREE.Vector3(8, 2.2, -14),
      new THREE.Vector3(20, 1.5, -12),
    ];
    const spline2 = new THREE.CatmullRomCurve3(curvePoints2, true, 'centripetal', 0.4);

    const tubeGeo2 = new THREE.TubeGeometry(spline2, 120, 0.26, 10, true);
    const tubeMat2 = new THREE.MeshStandardMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.5,
      roughness: 0.2,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.2,
    });
    const tubeMesh2 = new THREE.Mesh(tubeGeo2, tubeMat2);
    scene.add(tubeMesh2);

    // Animated Probe Vehicles / GPS Waypoint Markers
    const probeGeo = new THREE.SphereGeometry(0.55, 20, 20);
    const probeMat1 = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.8,
    });
    const probe1 = new THREE.Mesh(probeGeo, probeMat1);
    scene.add(probe1);

    const probeMat2 = new THREE.MeshStandardMaterial({
      color: 0x4f46e5,
      emissive: 0x818cf8,
      emissiveIntensity: 0.8,
    });
    const probe2 = new THREE.Mesh(probeGeo, probeMat2);
    scene.add(probe2);

    // Waypoint Pin Markers on Buildings
    const pinGroup = new THREE.Group();
    const pinGeo = new THREE.ConeGeometry(0.4, 1.2, 16);
    pinGeo.rotateX(Math.PI);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.5,
    });

    const pinCoords = [
      { x: -14, y: 7.6, z: 6 },
      { x: 12, y: 8.6, z: 8 },
      { x: -4, y: 12.6, z: -16 },
      { x: 16, y: 11.6, z: -2 },
    ];
    pinCoords.forEach((p) => {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.set(p.x, p.y, p.z);
      pinGroup.add(pin);
    });
    scene.add(pinGroup);

    // 8. CANVAS TEXTURE FOR FALLING STARS & DIRT PARTICLES
    const createParticleTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.2, 'rgba(230, 242, 255, 0.9)');
        gradient.addColorStop(0.5, 'rgba(180, 210, 245, 0.35)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 64, 64);

        // Center sparkle glint
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(32, 10);
        ctx.lineTo(32, 54);
        ctx.moveTo(10, 32);
        ctx.lineTo(54, 32);
        ctx.stroke();
      }
      return new THREE.CanvasTexture(canvas);
    };

    const particleTexture = createParticleTexture();

    // 9. FALLING STAR PARTICLES & DUST/DIRT MOTES
    const particleCount = 650;
    const pGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const phases = new Float32Array(particleCount);

    const starBlue = new THREE.Color(0x38bdf8);
    const starGold = new THREE.Color(0xf59e0b);
    const dirtSlate = new THREE.Color(0x64748b);
    const dirtLight = new THREE.Color(0x94a3b8);
    const dirtCharcoal = new THREE.Color(0x475569);

    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;
      positions[idx] = (Math.random() - 0.5) * 80;
      positions[idx + 1] = Math.random() * 55 - 10;
      positions[idx + 2] = (Math.random() - 0.5) * 60;

      velocities[idx] = (Math.random() - 0.5) * 0.03;
      velocities[idx + 1] = -(0.03 + Math.random() * 0.055); // continuous downward fall
      velocities[idx + 2] = (Math.random() - 0.5) * 0.03;

      phases[i] = Math.random() * Math.PI * 2;

      const r = Math.random();
      if (r < 0.28) {
        colors[idx] = starBlue.r;
        colors[idx + 1] = starBlue.g;
        colors[idx + 2] = starBlue.b;
      } else if (r < 0.44) {
        colors[idx] = starGold.r;
        colors[idx + 1] = starGold.g;
        colors[idx + 2] = starGold.b;
      } else if (r < 0.72) {
        colors[idx] = dirtSlate.r;
        colors[idx + 1] = dirtSlate.g;
        colors[idx + 2] = dirtSlate.b;
      } else if (r < 0.88) {
        colors[idx] = dirtLight.r;
        colors[idx + 1] = dirtLight.g;
        colors[idx + 2] = dirtLight.b;
      } else {
        colors[idx] = dirtCharcoal.r;
        colors[idx + 1] = dirtCharcoal.g;
        colors[idx + 2] = dirtCharcoal.b;
      }
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.9,
      map: particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // 10. MOUSE INTERACTION & DRIFT
    let mouse = { x: 0, y: 0 };
    let target = { x: 0, y: 0 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // 11. ANIMATION LOOP
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth camera orbit around the isometric scene
      target.x += (mouse.x * 0.08 - target.x) * 0.04;
      target.y += (mouse.y * 0.06 - target.y) * 0.04;

      const baseAngle = 0.65;
      const camRadius = 38;
      camera.position.x = Math.sin(baseAngle + target.x) * camRadius;
      camera.position.y = 18 + target.y * 6;
      camera.position.z = Math.cos(baseAngle + target.x) * camRadius;
      camera.lookAt(0, 3, 0);

      // Animate probe lights traversing the ribbons
      const t1 = (elapsed * 0.05) % 1;
      const pt1 = spline1.getPointAt(t1);
      probe1.position.copy(pt1);

      const t2 = (elapsed * 0.06 + 0.45) % 1;
      const pt2 = spline2.getPointAt(t2);
      probe2.position.copy(pt2);

      // Bob pin markers
      pinGroup.children.forEach((pin, i) => {
        pin.position.y = pinCoords[i].y + Math.sin(elapsed * 2.5 + i) * 0.25;
        pin.rotation.y = elapsed * 1.5;
      });

      // Animate falling star and dirt particles
      const pos = pGeo.attributes.position as THREE.BufferAttribute;
      const array = pos.array as Float32Array;

      for (let i = 0; i < particleCount; i++) {
        const idx = i * 3;

        // Fall downward
        array[idx + 1] += velocities[idx + 1];

        // Atmospheric swirl
        const windX = Math.sin(elapsed * 1.2 + phases[i]) * 0.02;
        const windZ = Math.cos(elapsed * 0.85 + phases[i]) * 0.018;
        array[idx] += velocities[idx] + windX;
        array[idx + 2] += velocities[idx + 2] + windZ;

        // Kinetic mouse breeze deflection
        const dx = array[idx] - (mouse.x * 25);
        const dy = array[idx + 1] - (mouse.y * 15);
        const distSq = dx * dx + dy * dy;
        if (distSq < 64) {
          array[idx] += (dx / Math.sqrt(distSq)) * 0.04;
          array[idx + 1] += 0.02;
        }

        // Loop / Respawn at top
        if (array[idx + 1] < -5) {
          array[idx + 1] = 30 + Math.random() * 12;
          array[idx] = (Math.random() - 0.5) * 80;
          array[idx + 2] = (Math.random() - 0.5) * 60;
        }
      }
      pos.needsUpdate = true;

      // Gentle twinkle
      pMat.size = 0.9 + Math.sin(elapsed * 3) * 0.12;

      renderer.render(scene, camera);
    };

    animate();

    // 12. RESIZE LISTENER
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      ro.disconnect();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      tubeGeo1.dispose();
      tubeMat1.dispose();
      tubeGeo2.dispose();
      tubeMat2.dispose();
      probeGeo.dispose();
      probeMat1.dispose();
      probeMat2.dispose();
      pinGeo.dispose();
      pinMat.dispose();
      buildingMat.dispose();
      edgeMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      particleTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}
