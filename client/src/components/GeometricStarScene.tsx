import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function FallbackGeometricSvg() {
  return (
    <svg
      viewBox="0 0 360 360"
      className="h-full w-full opacity-25 text-[#93C5FD]"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="180" cy="180" r="146" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
      <circle cx="180" cy="180" r="118" stroke="currentColor" strokeWidth="1" />
      <rect
        x="82"
        y="82"
        width="196"
        height="196"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="82"
        y="82"
        width="196"
        height="196"
        transform="rotate(45 180 180)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="180" cy="180" r="54" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function createSquareFrameShape(outerHalf: number, innerHalf: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-outerHalf, -outerHalf);
  shape.lineTo(outerHalf, -outerHalf);
  shape.lineTo(outerHalf, outerHalf);
  shape.lineTo(-outerHalf, outerHalf);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-innerHalf, -innerHalf);
  hole.lineTo(innerHalf, -innerHalf);
  hole.lineTo(innerHalf, innerHalf);
  hole.lineTo(-innerHalf, innerHalf);
  hole.closePath();

  shape.holes.push(hole);
  return shape;
}

function createStarRosetteShape(outerRadius: number, innerRadius: number, points: number) {
  const shape = new THREE.Shape();
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export default function GeometricStarScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const testCanvas = document.createElement("canvas");
    const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
    if (!gl) {
      setFallbackActive(true);
      return;
    }

    const debugExt = gl.getExtension("WEBGL_debug_renderer_info");
    const rendererName = debugExt
      ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || "")
      : String(gl.getParameter(gl.RENDERER) || "");
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: isSoftwareGl ? "low-power" : "high-performance",
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 280);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.innerHTML = "";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const ambientLight = new THREE.AmbientLight(0xe0f0ff, 0.55);
    const keyLight = new THREE.DirectionalLight(0xdcebfa, 1.45);
    keyLight.position.set(4, 5, 6);
    const rimLight = new THREE.DirectionalLight(0x2878d0, 1.15);
    rimLight.position.set(-5, -3, 3);
    scene.add(ambientLight, keyLight, rimLight);

    const khatamGroup = new THREE.Group();
    scene.add(khatamGroup);

    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      metalness: 0.85,
      roughness: 0.22,
      envMapIntensity: 1.2,
    });

    const navyMaterial = new THREE.MeshStandardMaterial({
      color: 0x123b66,
      metalness: 0.52,
      roughness: 0.36,
      envMapIntensity: 0.92,
    });

    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0xdcebfa,
      transparent: true,
      opacity: 0.48,
    });

    const extrudeFrameSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    };

    const squareShape = createSquareFrameShape(1.52, 1.24);
    const frameGeo = new THREE.ExtrudeGeometry(squareShape, extrudeFrameSettings);
    frameGeo.center();

    const frameOne = new THREE.Mesh(frameGeo, goldMaterial);
    const frameTwo = new THREE.Mesh(frameGeo, goldMaterial);
    frameTwo.rotation.z = Math.PI / 4;
    frameTwo.position.z = 0.02;

    const innerShape = createSquareFrameShape(0.95, 0.78);
    const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
      ...extrudeFrameSettings,
      depth: 0.08,
    });
    innerGeo.center();

    const innerOne = new THREE.Mesh(innerGeo, navyMaterial);
    const innerTwo = new THREE.Mesh(innerGeo, navyMaterial);
    innerTwo.rotation.z = Math.PI / 4;
    innerTwo.position.z = -0.02;

    const starShape = createStarRosetteShape(0.62, 0.34, 8);
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      ...extrudeFrameSettings,
      depth: 0.09,
    });
    starGeo.center();
    const centerStar = new THREE.Mesh(starGeo, goldMaterial);
    centerStar.position.z = 0.08;

    const outerRingGeo = new THREE.TorusGeometry(2.38, 0.014, 12, 72);
    const outerRing = new THREE.Mesh(outerRingGeo, goldMaterial);

    const wireEdgesGeo = new THREE.EdgesGeometry(frameGeo, 20);
    const wireOne = new THREE.LineSegments(wireEdgesGeo, lineMaterial);
    wireOne.scale.setScalar(1.22);
    const wireTwo = new THREE.LineSegments(wireEdgesGeo, lineMaterial);
    wireTwo.scale.setScalar(1.22);
    wireTwo.rotation.z = Math.PI / 4;

    khatamGroup.add(frameOne, frameTwo, innerOne, innerTwo, centerStar, outerRing, wireOne, wireTwo);
    khatamGroup.rotation.set(0.18, -0.22, 0.12);

    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;
    let pointerX = 0;
    let pointerY = 0;
    const clock = new THREE.Clock();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) cancelAnimationFrame(rafId);
      if (timeoutId) clearTimeout(timeoutId);
      setFallbackActive(true);
    };

    canvas.addEventListener("webglcontextlost", handleContextLost, false);
    if (!prefersReducedMotion) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
    }

    const renderFrame = () => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        khatamGroup.rotation.z = elapsed * 0.09;
        khatamGroup.rotation.x = 0.16 + Math.sin(elapsed * 0.4) * 0.06 + pointerY * 0.08;
        khatamGroup.rotation.y = -0.22 + Math.cos(elapsed * 0.35) * 0.08 + pointerX * 0.12;
        wireOne.rotation.z = -elapsed * 0.05;
        wireTwo.rotation.z = Math.PI / 4 - elapsed * 0.05;
      }
      renderer.render(scene, camera);

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        timeoutId = window.setTimeout(() => {
          if (!disposed) rafId = requestAnimationFrame(renderFrame);
        }, 70);
      } else {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const nextW = Math.max(entry.contentRect.width, 1);
        const nextH = Math.max(entry.contentRect.height, 1);
        camera.aspect = nextW / nextH;
        camera.updateProjectionMatrix();
        renderer.setSize(nextW, nextH);
        if (prefersReducedMotion) {
          renderer.render(scene, camera);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (timeoutId) clearTimeout(timeoutId);
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      window.removeEventListener("pointermove", handlePointerMove);

      frameGeo.dispose();
      innerGeo.dispose();
      starGeo.dispose();
      outerRingGeo.dispose();
      wireEdgesGeo.dispose();
      goldMaterial.dispose();
      navyMaterial.dispose();
      lineMaterial.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, []);

  if (fallbackActive) {
    return (
      <div className="pointer-events-none flex h-full w-full items-center justify-center">
        <FallbackGeometricSvg />
      </div>
    );
  }

  return <div ref={mountRef} className="pointer-events-none h-full w-full" aria-hidden="true" />;
}
