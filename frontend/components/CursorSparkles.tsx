"use client";

import { useEffect } from "react";

const COLORS = ["#ec4f86", "#f6a6c4", "#e6b655", "#ffffff"];
const STAR_SHAPE =
  "polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)";

export default function CursorSparkles() {
  useEffect(() => {
    const hasMouse = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!hasMouse || reduceMotion) return;

    const layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText =
      "position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden";
    document.body.appendChild(layer);

    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;

    function spawn(x: number, y: number) {
      const size = 8 + Math.random() * 10;
      const star = document.createElement("span");
      star.style.cssText = [
        "position:absolute",
        `left:${x}px`,
        `top:${y}px`,
        `width:${size}px`,
        `height:${size}px`,
        `margin:${-size / 2}px 0 0 ${-size / 2}px`,
        `background:${COLORS[Math.floor(Math.random() * COLORS.length)]}`,
        `clip-path:${STAR_SHAPE}`,
      ].join(";");
      layer.appendChild(star);

      const driftX = (Math.random() - 0.5) * 40;
      const driftY = 20 + Math.random() * 30;
      const animation = star.animate(
        [
          { transform: "translate(0, 0) rotate(0deg) scale(1)", opacity: 1 },
          {
            transform: `translate(${driftX}px, ${driftY}px) rotate(120deg) scale(0)`,
            opacity: 0,
          },
        ],
        { duration: 700 + Math.random() * 400, easing: "ease-out" },
      );
      animation.onfinish = () => star.remove();
    }

    function onMove(event: PointerEvent) {
      const now = performance.now();
      const distance = Math.hypot(event.clientX - lastX, event.clientY - lastY);
      if (now - lastTime < 45 || distance < 14) return;
      lastX = event.clientX;
      lastY = event.clientY;
      lastTime = now;
      spawn(event.clientX, event.clientY);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      layer.remove();
    };
  }, []);

  return null;
}