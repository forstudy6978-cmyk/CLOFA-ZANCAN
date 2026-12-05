import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface HeroAtmosphereCanvasProps {
  mouseXRef: React.MutableRefObject<number>;
  mouseYRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

export const HeroAtmosphereCanvas: React.FC<HeroAtmosphereCanvasProps> = ({
  mouseXRef,
  mouseYRef,
  reducedMotion,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 40);
    camera.position.set(0, 0, 8);

    // Multi-depth fine metallic dust motes (strictly subtle warm bronze & champagne gold)
    const particleCount = 135;
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const alphas = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Concentrate motes subtly around right/center halo zone, sparse on far left
      const biasRight = Math.random() < 0.78 ? 0.5 + Math.random() * 6.5 : -6 + Math.random() * 6.5;
      positions[i * 3] = biasRight;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.0; // multi-depth z

      sizes[i] = 1.2 + Math.random() * 3.2;
      alphas[i] = 0.14 + Math.random() * 0.48;
      speeds[i] = 0.04 + Math.random() * 0.12;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uColorGold: { value: new THREE.Color('#C7A77B') },
        uColorBronze: { value: new THREE.Color('#9A7250') },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        varying float vAlpha;
        varying float vDepth;
        uniform float uPixelRatio;

        void main() {
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vDepth = clamp((-mvPosition.z - 4.0) / 8.0, 0.0, 1.0);
          gl_PointSize = aSize * uPixelRatio * (9.0 / max(-mvPosition.z, 1.0));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying float vDepth;
        uniform vec3 uColorGold;
        uniform vec3 uColorBronze;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float soft = smoothstep(0.5, 0.05, dist);
          vec3 col = mix(uColorGold, uColorBronze, vDepth);
          gl_FragColor = vec4(col, soft * vAlpha);
        }
      `,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let disposed = false;
    let isVisible = true;
    let rafId = 0;
    const clock = new THREE.Clock();

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(container);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const renderFrame = () => {
      if (disposed) return;

      if (isVisible) {
        const t = clock.getElapsedTime();
        if (!reducedMotion) {
          const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
          const arr = posAttr.array as Float32Array;
          for (let i = 0; i < particleCount; i++) {
            const idx = i * 3;
            arr[idx + 1] += speeds[i] * 0.0045;
            arr[idx] += Math.sin(t * 0.35 + phases[i]) * 0.0009;
            if (arr[idx + 1] > 3.5) {
              arr[idx + 1] = -3.5;
            }
          }
          posAttr.needsUpdate = true;

          // Subtle multi-depth parallax from pointer coordinates
          camera.position.x += (mouseXRef.current * 0.28 - camera.position.x) * 0.05;
          camera.position.y += (-mouseYRef.current * 0.18 - camera.position.y) * 0.05;
          camera.lookAt(0, 0, 0);
        }
        renderer.render(scene, camera);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [mouseXRef, mouseYRef, reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2]"
    />
  );
};
