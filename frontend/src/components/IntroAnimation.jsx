import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";

const CURTAIN_EASE = [0.22, 1, 0.36, 1];
const COLUMN_DELAYS = [0, 0.07, 0.14, 0.05, 0.11];

/**
 * Voyager-inspired staggered 5-column curtain intro with Apple-style cursive "hello" writing reveal.
 * Uses the portfolio's Obsidian (#1C1917), Terracotta (#B84A1C), and Warm Linen (#FAF7F2) palette.
 */
export default function IntroAnimation({ onFinish, onComplete }) {
  const [phase, setPhase] = useState("writing"); // "writing" -> "opening" -> "done"

  const finishIntro = useCallback(() => {
    setPhase("done");
    if (onFinish) onFinish();
    else if (onComplete) onComplete();
  }, [onFinish, onComplete]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      finishIntro();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // 1. Write "hello" cleanly, hold briefly, then lift the 5 staggered columns
    const openTimer = setTimeout(() => {
      setPhase("opening");
    }, 1850);

    // 2. Unmount overlay once the last staggered column has cleared the viewport
    const doneTimer = setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      finishIntro();
    }, 2850);

    return () => {
      clearTimeout(openTimer);
      clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [finishIntro]);

  if (phase === "done") return null;

  const isOpening = phase === "opening";

  return (
    <div
      className="fixed inset-0 z-[9999] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* 5 Staggered Vertical Curtain Columns */}
      <div className="absolute inset-0 grid grid-cols-5">
        {COLUMN_DELAYS.map((delay, i) => (
          <motion.div
            key={i}
            initial={{ y: "0%" }}
            animate={isOpening ? { y: "-105%" } : { y: "0%" }}
            transition={{
              duration: 0.85,
              delay: isOpening ? delay : 0,
              ease: CURTAIN_EASE,
            }}
            className="relative h-full w-full bg-[#1C1917]"
            style={{ willChange: "transform" }}
          >
            {/* Subtle Terracotta Ambient Glow across center columns */}
            {i >= 1 && i <= 3 && (
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(184,74,28,0.22),transparent_70%)]" />
            )}
          </motion.div>
        ))}
      </div>

      {/* Foreground Writing Stage (fades smoothly before curtains lift) */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={isOpening ? { opacity: 0, y: -18 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: CURTAIN_EASE }}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6"
      >
        {/* Center Cursive "hello" Reveal */}
        <div className="relative flex flex-col items-center">
          {/* Initial subtle Terracotta pulse dot */}
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.15, 1], opacity: [0, 1, 0.85] }}
            transition={{ duration: 0.45, ease: CURTAIN_EASE }}
            className="mb-3 h-2 w-2 rounded-full bg-[#B84A1C] shadow-[0_0_14px_rgba(184,74,28,0.8)]"
          />

          {/* Cursive Handwriting Clip-Path Reveal */}
          <div className="relative overflow-hidden px-4 py-2">
            <motion.h1
              initial={{
                clipPath: "inset(0 100% 0 0)",
                opacity: 0.35,
                scale: 0.97,
              }}
              animate={{
                clipPath: "inset(0 0% 0 0)",
                opacity: 1,
                scale: 1,
              }}
              transition={{
                clipPath: { duration: 1.35, delay: 0.2, ease: [0.35, 0.05, 0.25, 1] },
                opacity: { duration: 0.5, delay: 0.2 },
                scale: { duration: 1.35, delay: 0.2, ease: CURTAIN_EASE },
              }}
              style={{
                fontFamily: '"Sacramento", cursive',
                willChange: "clip-path, transform, opacity",
              }}
              className="text-7xl sm:text-8xl md:text-9xl font-normal tracking-normal text-[#FAF7F2] drop-shadow-[0_4px_24px_rgba(184,74,28,0.28)]"
            >
              hello
            </motion.h1>
          </div>
        </div>

        {/* Minimalist Bottom Corner Labels (matching reference) */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: CURTAIN_EASE }}
          className="absolute bottom-7 left-6 right-6 sm:bottom-9 sm:left-10 sm:right-10 flex items-center justify-between text-xs font-sans tracking-wide text-[#FAF7F2]/65"
        >
          <span>Rajiv Jha</span>
          <button
            type="button"
            onClick={() => setPhase("opening")}
            className="cursor-pointer rounded-full border border-[#FAF7F2]/15 bg-[#FAF7F2]/5 px-3 py-1 text-[11px] text-[#FAF7F2]/75 backdrop-blur-sm transition-colors hover:border-[#B84A1C]/60 hover:text-[#FAF7F2]"
          >
            Skip →
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
