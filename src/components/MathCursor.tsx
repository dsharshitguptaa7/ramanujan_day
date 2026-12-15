"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export function MathCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const springX = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (prefersReducedMotion) return;
    const finePointer = window.matchMedia("(pointer: fine)");
    if (!finePointer.matches) return;

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [prefersReducedMotion, rawX, rawY]);

  if (prefersReducedMotion || !visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: springX,
        y: springY,
        opacity: visible ? 1 : 0,
      }}
      className="pointer-events-none fixed top-0 left-0 z-50 -translate-x-1/2 -translate-y-1/2 hidden lg:flex items-center justify-center"
    >
      <div className="relative h-7 w-7 rounded-full border border-[#D6AE55]/45 transition-opacity duration-200">
        <span className="absolute top-1/2 left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D6AE55]" />
        <span className="absolute -top-2 left-1/2 h-1.5 w-px -translate-x-1/2 bg-[#D6AE55]/40" />
        <span className="absolute -bottom-2 left-1/2 h-1.5 w-px -translate-x-1/2 bg-[#D6AE55]/40" />
        <span className="absolute top-1/2 -left-2 h-px w-1.5 -translate-y-1/2 bg-[#D6AE55]/40" />
        <span className="absolute top-1/2 -right-2 h-px w-1.5 -translate-y-1/2 bg-[#D6AE55]/40" />
      </div>
    </motion.div>
  );
}
