"use client";

import { motion, useReducedMotion } from "framer-motion";

interface FloatingSymbol {
  id: string;
  symbol: string;
  top: string;
  left: string;
  sizeClass: string;
  duration: number;
  delay: number;
  opacity: number;
}

const FLOATING_SYMBOLS: FloatingSymbol[] = [
  {
    id: "sym-sum",
    symbol: "∑",
    top: "14%",
    left: "7%",
    sizeClass: "text-3xl md:text-4xl",
    duration: 14,
    delay: 0,
    opacity: 0.08,
  },
  {
    id: "sym-pi",
    symbol: "π",
    top: "26%",
    left: "89%",
    sizeClass: "text-2xl md:text-3xl",
    duration: 17,
    delay: 1.5,
    opacity: 0.09,
  },
  {
    id: "sym-inf",
    symbol: "∞",
    top: "44%",
    left: "5%",
    sizeClass: "text-3xl md:text-4xl",
    duration: 19,
    delay: 0.8,
    opacity: 0.07,
  },
  {
    id: "sym-1729",
    symbol: "1729",
    top: "58%",
    left: "91%",
    sizeClass: "text-sm md:text-base font-mono tracking-widest",
    duration: 16,
    delay: 2.2,
    opacity: 0.09,
  },
  {
    id: "sym-zeta",
    symbol: "ζ(s)",
    top: "74%",
    left: "8%",
    sizeClass: "text-lg md:text-xl font-mono",
    duration: 18,
    delay: 1.1,
    opacity: 0.08,
  },
  {
    id: "sym-pn",
    symbol: "p(n)",
    top: "86%",
    left: "87%",
    sizeClass: "text-base md:text-lg font-mono",
    duration: 15,
    delay: 0.4,
    opacity: 0.08,
  },
];

export function MathCanvas() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle architectural coordinate grid */}
      <div className="absolute inset-0 math-grid-bg opacity-70" />

      {/* Subtle radial depth vignette (no heavy neon glow) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(16, 24, 43, 0.35) 0%, rgba(8, 13, 27, 0.92) 75%)",
        }}
      />

      {/* Floating mathematical symbols */}
      {FLOATING_SYMBOLS.map((item) =>
        prefersReducedMotion ? (
          <span
            key={item.id}
            style={{
              top: item.top,
              left: item.left,
              opacity: item.opacity,
            }}
            className={`absolute select-none font-serif text-[#D6AE55] ${item.sizeClass}`}
          >
            {item.symbol}
          </span>
        ) : (
          <motion.span
            key={item.id}
            style={{
              top: item.top,
              left: item.left,
            }}
            initial={{ opacity: item.opacity, y: 0 }}
            animate={{
              opacity: [item.opacity, item.opacity * 1.6, item.opacity],
              y: [-10, 10, -10],
            }}
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute select-none font-serif text-[#D6AE55] ${item.sizeClass}`}
          >
            {item.symbol}
          </motion.span>
        )
      )}
    </div>
  );
}
