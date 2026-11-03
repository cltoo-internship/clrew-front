import { RefObject, useEffect } from "react";

import {
  advanceHalftoneStreak,
  createHalftoneStreak,
  getHalftoneLevel,
  HALFTONE_LEVELS,
  HalftoneStreak,
} from "@/util/halftone-util";

const CELL_SIZE = 8;
const STREAK_COUNT = 22;
const FRAME_INTERVAL_MS = 1000 / 24;
const DOT_COLOR = "118, 255, 20";

// canvas 에 연두색 하프톤 줄무늬를 그린다. paused 이거나 동작 줄이기 설정이면 한 장면만 그리고 멈춘다
export const useHalftoneStreaks = (
  canvasRef: RefObject<HTMLCanvasElement>,
  paused = false,
) => {
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")
      .matches;
    let cols = 0;
    let rows = 0;
    let tick = 0;
    let streaks: HalftoneStreak[] = [];

    const draw = () => {
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      const paths = Array.from({ length: HALFTONE_LEVELS }, () => new Path2D());
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * CELL_SIZE + CELL_SIZE / 2;
          const y = row * CELL_SIZE + CELL_SIZE / 2;
          const level = getHalftoneLevel(streaks, col, row, cols, tick);
          if (level === 0) continue;
          const radius =
            (CELL_SIZE / 2) * (0.45 + 0.5 * (level / HALFTONE_LEVELS));
          paths[level - 1].moveTo(x + radius, y);
          paths[level - 1].arc(x, y, radius, 0, Math.PI * 2);
        }
      }
      paths.forEach((path, index) => {
        context.fillStyle = `rgba(${DOT_COLOR}, ${
          0.45 + 0.55 * ((index + 1) / HALFTONE_LEVELS)
        })`;
        context.fill(path);
      });
    };

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      cols = Math.ceil(canvas.clientWidth / CELL_SIZE);
      rows = Math.ceil(canvas.clientHeight / CELL_SIZE);
      streaks = Array.from({ length: STREAK_COUNT }, () =>
        createHalftoneStreak(cols, rows, Math.random, true),
      );
      draw();
    };

    resize();
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    observer?.observe(canvas);

    if (paused || reduceMotion) {
      return () => observer?.disconnect();
    }

    let frameId = 0;
    let lastFrameAt = performance.now();
    const loop = (now: number) => {
      frameId = requestAnimationFrame(loop);
      if (now - lastFrameAt < FRAME_INTERVAL_MS) return;
      const seconds = (now - lastFrameAt) / 1000;
      lastFrameAt = now;
      streaks = streaks.map(streak =>
        advanceHalftoneStreak(streak, seconds, cols, rows),
      );
      tick++;
      draw();
    };
    frameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      observer?.disconnect();
    };
  }, [canvasRef, paused]);
};
