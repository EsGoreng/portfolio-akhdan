"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import type { Container } from "tsparticles-engine";
import { STAGE_LOADING_LABELS } from "@/config/stage3d";
import { createThreeLoaders } from "@/lib/three/loaders";
import { initHeroParticles } from "@/lib/three/particles";
import {
  createLibraryScene,
  LIB_ATLAS_NAMES,
} from "@/lib/three/scenes/libraryScene";
import {
  createOutdoorScene,
  OUTDOOR_ATLAS_NAMES,
} from "@/lib/three/scenes/outdoorScene";
import {
  createWorkspaceScene,
  WORKSPACE_ATLAS_NAMES,
} from "@/lib/three/scenes/workspaceScene";
import type {
  SceneId,
  StageSceneController,
  StageSharedState,
} from "@/types/stage3d";

interface Stage3DProps {
  sharedStateRef: React.MutableRefObject<StageSharedState>;
  onProgress: (pct: number, label: string) => void;
  onWorkspaceReady: () => void;
  onLoadError: () => void;
  onTickRaf?: (now: number) => void;
}

export function Stage3D({
  sharedStateRef,
  onProgress,
  onWorkspaceReady,
  onLoadError,
  onTickRaf,
}: Stage3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const particlesEl = particlesRef.current;
    if (!canvas || !particlesEl) return;

    let disposed = false;
    let rafId = 0;
    let particlesContainer: Container | null = null;
    const state = sharedStateRef.current;

    if (state.prefersReducedMotion) {
      particlesEl.dataset.paused = "true";
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const loaders = createThreeLoaders(renderer);

    const scenes: Record<Exclude<SceneId, "none">, StageSceneController> = {
      workspace: createWorkspaceScene(loaders, state),
      library: createLibraryScene(loaders, state),
      outdoor: createOutdoorScene(loaders, state),
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const aspect = w / Math.max(1, h);
      renderer.setSize(w, h, false);
      Object.values(scenes).forEach((ctrl) => ctrl.resize(aspect, state));
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    let targetPointerX = 0;
    let targetPointerY = 0;
    let smoothRotX = 0;
    let smoothRotY = 0;
    let smoothOffsetX = 0;
    let smoothOffsetY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetPointerX = Math.max(-1, Math.min(1, nx));
      targetPointerY = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      targetPointerX = 0;
      targetPointerY = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);

    initHeroParticles("heroParticles", !state.particlesEnabled)
      .then((container) => {
        if (disposed) {
          container?.destroy();
          return;
        }
        particlesContainer = container;
      })
      .catch((err) => {
        console.error("tsParticles init error:", err);
      });

    let loadedSteps = 0;
    // Workspace: atlases + udinTex + roomModel + characterModel;
    // Library: atlases + model; Outdoor: atlases + leafTex + model; + 1 warmup
    const totalSteps =
      WORKSPACE_ATLAS_NAMES.length +
      3 +
      (LIB_ATLAS_NAMES.length + 1) +
      (OUTDOOR_ATLAS_NAMES.length + 2) +
      1;
    const bumpProgress = (label: string) => {
      loadedSteps = Math.min(totalSteps, loadedSteps + 1);
      onProgress(loadedSteps / totalSteps, label);
    };

    Promise.all([
      scenes.workspace.load(bumpProgress),
      scenes.library.load(bumpProgress),
      scenes.outdoor.load(bumpProgress),
    ])
      .then(() => {
        if (disposed) return;

        // Pre-compile shaders and upload textures to GPU before revealing the page
        // so scrolling into library or outdoor sections has no first-frame stutter.
        renderer.compile(scenes.workspace.scene, scenes.workspace.camera);
        renderer.compile(scenes.library.scene, scenes.library.camera);
        renderer.compile(scenes.outdoor.scene, scenes.outdoor.camera);
        const warmupTarget = new THREE.WebGLRenderTarget(1, 1);
        const prevTarget = renderer.getRenderTarget();
        renderer.setRenderTarget(warmupTarget);
        renderer.render(scenes.outdoor.scene, scenes.outdoor.camera);
        renderer.render(scenes.library.scene, scenes.library.camera);
        renderer.render(scenes.workspace.scene, scenes.workspace.camera);
        renderer.setRenderTarget(prevTarget);
        warmupTarget.dispose();

        bumpProgress(STAGE_LOADING_LABELS.warmingUp);
        onWorkspaceReady();
      })
      .catch((err) => {
        if (disposed) return;
        console.error("Failed to load 3D assets:", err);
        onLoadError();
      });

    const timer = new THREE.Timer();
    timer.connect(document);
    let elapsedAtmo = 0;
    let particlesPaused = !state.particlesEnabled || state.prefersReducedMotion;

    const animate = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      onTickRaf?.(now);

      timer.update(now);
      const dt = Math.min(0.05, timer.getDelta());

      const shouldRunParticles =
        state.particlesEnabled &&
        !state.prefersReducedMotion &&
        state.stageRenderActive &&
        state.activeStageScene !== "none";
      if (particlesContainer && shouldRunParticles === particlesPaused) {
        if (shouldRunParticles) {
          particlesContainer.play();
        } else {
          particlesContainer.pause();
        }
        particlesPaused = !shouldRunParticles;
      }

      if (!state.stageRenderActive || state.activeStageScene === "none") {
        return;
      }

      if (!state.prefersReducedMotion) {
        elapsedAtmo += dt;
      }

      const activeScale = state.parallaxEnabled ? state.parallaxScale : 0;
      const maxYaw = THREE.MathUtils.degToRad(1.35) * activeScale;
      const maxPitch = THREE.MathUtils.degToRad(0.55) * activeScale;
      const targetRotY = -targetPointerX * maxYaw;
      const targetRotX = -targetPointerY * maxPitch;
      const targetOffX = targetPointerX * 0.24 * activeScale;
      const targetOffY = -targetPointerY * 0.12 * activeScale;

      const camLerp = 1 - Math.exp(-dt * 2.8);
      smoothRotX += (targetRotX - smoothRotX) * camLerp;
      smoothRotY += (targetRotY - smoothRotY) * camLerp;
      smoothOffsetX += (targetOffX - smoothOffsetX) * camLerp;
      smoothOffsetY += (targetOffY - smoothOffsetY) * camLerp;

      if (state.particlesEnabled && state.parallaxEnabled) {
        const px = (-smoothOffsetX * 55).toFixed(2);
        const py = (smoothOffsetY * 55).toFixed(2);
        particlesEl.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      } else {
        particlesEl.style.transform = "translate3d(0, 0, 0)";
      }

      const activeCtrl = scenes[state.activeStageScene];
      activeCtrl.update(dt, elapsedAtmo, state, {
        smoothRotX,
        smoothRotY,
        smoothOffsetX,
        smoothOffsetY,
      });
      renderer.render(activeCtrl.scene, activeCtrl.camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      particlesContainer?.destroy();
      Object.values(scenes).forEach((ctrl) => ctrl.dispose());
      loaders.dispose();
      timer.dispose();
      renderer.dispose();
    };
  }, [onLoadError, onProgress, onTickRaf, onWorkspaceReady, sharedStateRef]);

  return (
    <div
      className="fixed inset-0 z-[1] h-dvh w-full overflow-hidden bg-plaster"
      id="stageFixed"
    >
      <div
        className="absolute inset-0 size-full overflow-hidden bg-[#C7BFB1] [clip-path:inset(0%_0%_0%_0%_round_0px)]"
        id="heroMask"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block size-full touch-pan-y"
          id="heroCanvas"
          width={1440}
          height={900}
          role="img"
          aria-label="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
        />
        <div
          ref={particlesRef}
          className="pointer-events-none absolute -inset-6 z-[6] transition-opacity duration-[350ms] ease-in-out will-change-transform data-[paused=true]:opacity-0"
          id="heroParticles"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
