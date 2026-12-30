import { tsParticles, type Container } from "tsparticles-engine";
import { loadSlim } from "tsparticles-slim";

/**
 * Initialize ambient floating dust particles over the hero stage.
 */
export async function initHeroParticles(
  elementId: string,
  shouldPause: boolean
): Promise<Container | null> {
  await loadSlim(tsParticles);
  const container = await tsParticles.load(elementId, {
    fullScreen: { enable: false },
    fpsLimit: 60,
    detectRetina: true,
    background: { color: "transparent" },
    particles: {
      number: { value: 46, density: { enable: true, area: 1100 } },
      color: { value: ["#FFF3D6", "#F7DCA6", "#E9C688"] },
      shape: { type: "circle" },
      opacity: {
        value: { min: 0.14, max: 0.54 },
        animation: {
          enable: true,
          speed: 0.45,
          minimumValue: 0.1,
          sync: false,
        },
      },
      size: { value: { min: 1.1, max: 3.0 } },
      move: {
        enable: true,
        direction: "right",
        straight: false,
        angle: { value: 18, offset: 0 },
        speed: { min: 0.45, max: 1.35 },
        random: true,
        outModes: { default: "out" },
      },
      wobble: { enable: true, distance: 4, speed: 2.2 },
    },
    interactivity: {
      detectsOn: "window",
      events: {
        onHover: { enable: false },
        onClick: { enable: false },
        resize: true,
      },
    },
  });

  if (shouldPause && container) {
    container.pause();
  }

  return container ?? null;
}
