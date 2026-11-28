"use client";

import { useEffect, useRef } from "react";

import { chipHeight, chipWidth, drawArchitectureChip } from "./drawArchitectureChip";

type Pixel = { x: number; y: number; lift: number; glow: number; color: [number, number, number] };

export function ArchitectureArtwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const drawing = context;
    const sprite = document.createElement("canvas");
    sprite.width = chipWidth;
    sprite.height = chipHeight;
    const spriteContext = sprite.getContext("2d");
    if (!spriteContext) return;
    drawArchitectureChip(spriteContext);
    const source = spriteContext.getImageData(0, 0, chipWidth, chipHeight).data;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pixels: Pixel[] = [];
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let size = 7;
    let width = 0;
    let height = 0;
    let lastTime = 0;

    function draw(time: number) {
      frame = 0;
      const delta = lastTime ? Math.min(time - lastTime, 50) : 16;
      lastTime = time;
      const radius = Math.max(44, size * 13);
      let settling = false;
      drawing.clearRect(0, 0, width, height);

      for (const pixel of pixels) {
        const distance = pointer ? Math.hypot(pixel.x - pointer.x, pixel.y - pointer.y) : radius;
        const influence = Math.max(0, 1 - distance / radius) ** 1.45;
        const liftTarget = influence * 38;
        const ease = 1 - Math.exp(-delta / (influence ? 62 : 190));
        pixel.lift += (liftTarget - pixel.lift) * ease;
        pixel.glow += (influence - pixel.glow) * ease;
        settling ||= Math.abs(liftTarget - pixel.lift) > 0.08 || Math.abs(influence - pixel.glow) > 0.005;

        const [red, green, blue] = pixel.color;
        const lift = Math.round(pixel.lift / (size / 3)) * (size / 3);
        if (lift > size / 2) {
          drawing.fillStyle = `rgba(${red},${green},${blue},${pixel.glow * 0.34})`;
          drawing.fillRect(pixel.x, pixel.y, size - 0.65, size - 0.65);
        }
        drawing.fillStyle = `rgb(${Math.round(red + pixel.glow * (255 - red))}, ${Math.round(green + pixel.glow * (255 - green))}, ${blue})`;
        drawing.globalAlpha = 0.73 + pixel.glow * 0.27;
        drawing.fillRect(pixel.x, pixel.y - lift, size - 0.65, size - 0.65);
        drawing.globalAlpha = 1;
      }

      if (settling) frame = requestAnimationFrame(draw);
      else lastTime = 0;
    }

    function resize() {
      if (!canvas || !context) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      pixels = [];
      if (width && height) {
        size = Math.min(width * 0.96 / chipWidth, height * 0.76 / chipHeight, 5.7);
        const left = (width - chipWidth * size) / 2;
        const top = (height - chipHeight * size) * 0.26;
        for (let y = 0; y < chipHeight; y++) {
          for (let x = 0; x < chipWidth; x++) {
            const index = (y * chipWidth + x) * 4;
            if (source[index + 3] < 145) continue;
            pixels.push({
              x: Math.round(left + x * size), y: Math.round(top + y * size),
              color: [source[index], source[index + 1], source[index + 2]], lift: 0, glow: 0,
            });
          }
        }
      }

      if (frame) cancelAnimationFrame(frame);
      draw(performance.now());
    }

    function move(event: PointerEvent) {
      if (!canvas || event.pointerType === "touch" || reducedMotion.matches) return;
      const bounds = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function leave() {
      if (!pointer) return;
      pointer = null;
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function updateMotion() {
      leave();
      resize();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);
    reducedMotion.addEventListener("change", updateMotion);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
      reducedMotion.removeEventListener("change", updateMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="architecture-artwork" aria-hidden="true" />;
}
