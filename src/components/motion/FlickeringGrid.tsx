"use client";

import { useEffect, useRef } from "react";

interface FlickeringGridProps {
  /** Distance between cells, matching the desk mat's dot grid. */
  pitch?: number;
  /** Side of each lit cell, in CSS pixels. */
  size?: number;
  /** Highest opacity a bone cell reaches. */
  maxOpacity?: number;
  /** Share of cells that re-roll their brightness each second. */
  flickerChance?: number;
  /** Share of cells drawn in signal red instead of bone. */
  redShare?: number;
  /** Redraws per second; a flicker reads the same at 12 as at 60, for a fifth of the work. */
  fps?: number;
  /** Draw one still frame and stop. */
  still?: boolean;
  className?: string;
}

/**
 * A grid of faint cells that light and fade at random, like figures being checked on a ledger. Adapted from Magic
 * UI's Flickering Grid on 21st.dev (https://21st.dev/@dillionverma/components/flickering-grid): colours come from
 * the page's tokens, a few cells are signal red, it redraws at a low frame rate, pauses while the tab is hidden or
 * the canvas is off screen, and draws a single still frame when `still` is set (reduced motion).
 */
export function FlickeringGrid({
  pitch = 24,
  size = 4,
  maxOpacity = 0.34,
  flickerChance = 0.12,
  redShare = 0.05,
  fps = 12,
  still = false,
  className = "",
}: FlickeringGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const tokens = getComputedStyle(document.documentElement);
    const rgb = (name: string, fallback: string) => {
      // Let the canvas parse the token, so any CSS colour format works.
      ctx.fillStyle = tokens.getPropertyValue(name).trim() || fallback;
      const hex = ctx.fillStyle;
      return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ");
    };
    const bone = rgb("--color-ink", "#f3f0e8");
    const red = rgb("--color-redline", "#e26a49");

    let cols = 0;
    let rows = 0;
    let level = new Float32Array(0);
    let isRed = new Uint8Array(0);
    let dpr = 1;

    const roll = (i: number) => {
      // Most cells stay near dark; a few rise towards the maximum.
      level[i] = Math.random() ** 2.4 * maxOpacity;
    };

    const setup = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      cols = Math.ceil(width / pitch) + 1;
      rows = Math.ceil(height / pitch) + 1;
      level = new Float32Array(cols * rows);
      isRed = new Uint8Array(cols * rows);
      for (let i = 0; i < level.length; i++) {
        roll(i);
        isRed[i] = Math.random() < redShare ? 1 : 0;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const side = size * dpr;
      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows; row++) {
          const i = col * rows + row;
          const opacity = isRed[i] ? Math.min(level[i] * 1.8, 0.6) : level[i];
          if (opacity < 0.01) continue;
          ctx.fillStyle = `rgba(${isRed[i] ? red : bone}, ${opacity})`;
          // Centred on the mat's dots, which sit on every multiple of the pitch.
          ctx.fillRect(col * pitch * dpr - side / 2, row * pitch * dpr - side / 2, side, side);
        }
      }
    };

    setup();
    draw();
    if (still) {
      const observer = new ResizeObserver(() => {
        setup();
        draw();
      });
      observer.observe(canvas);
      return () => observer.disconnect();
    }

    let frame = 0;
    let last = 0;
    let visible = true;
    const interval = 1000 / fps;

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      if (!visible || document.hidden) {
        last = time;
        return;
      }
      const elapsed = time - last;
      if (elapsed < interval) return;
      // Cap the step so returning to a tab does not re-roll everything at once.
      const seconds = Math.min(elapsed, 250) / 1000;
      last = time;
      for (let i = 0; i < level.length; i++) {
        if (Math.random() < flickerChance * seconds) roll(i);
      }
      draw();
    };
    frame = requestAnimationFrame((time) => {
      last = time;
      tick(time);
    });

    const resize = new ResizeObserver(() => {
      setup();
      draw();
    });
    resize.observe(canvas);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    view.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
    };
  }, [pitch, size, maxOpacity, flickerChance, redShare, fps, still]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none block size-full ${className}`} />;
}
