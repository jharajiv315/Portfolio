import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";

const CURTAIN_EASE = [0.22, 1, 0.36, 1];
const COLUMN_DELAYS = [0, 0.1, 0.2, 0.07, 0.15];

/**
 * Voyager-inspired staggered 5-column curtain intro with Apple-style cursive "hello" writing reveal.
 * Styled in a minimalistic light warm-linen palette (#F3EFE6 / #FAF7F2 / #1C1917 / #B84A1C).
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

    // 1. Calmly write "hello", pause briefly so it breathes, then lift the 5 columns
    const openTimer = setTimeout(() => {
      setPhase("opening");
    }, 2750);

    // 2. Unmount overlay after the last staggered column clears the viewport
    const doneTimer = setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      finishIntro();
    }, 4150);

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
      {/* 5 Staggered Vertical Curtain Columns (Warm Alabaster Light Theme) */}
      <div className="absolute inset-0 grid grid-cols-5">
        {COLUMN_DELAYS.map((delay, i) => (
          <motion.div
            key={i}
            initial={{ y: "0%" }}
            animate={isOpening ? { y: "-105%" } : { y: "0%" }}
            transition={{
              duration: 1.15,
              delay: isOpening ? delay : 0,
              ease: CURTAIN_EASE,
            }}
            className="relative h-full w-full bg-[#F3EFE6] border-r border-[#E8E1D5]/55 last:border-r-0"
            style={{ willChange: "transform" }}
          >
            {/* Subtle Warm Terracotta-Ivory Ambient Glow across center columns */}
            {i >= 1 && i <= 3 && (
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(184,74,28,0.08),rgba(255,253,249,0.45)_55%,transparent_80%)]" />
            )}
          </motion.div>
        ))}
      </div>

      {/* Foreground Writing Stage */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={isOpening ? { opacity: 0, y: -22 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: CURTAIN_EASE }}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6"
      >
        {/* Center Cursive "hello" Reveal */}
        <div className="relative flex flex-col items-center">
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.15, 1], opacity: [0, 1, 0.9] }}
            transition={{ duration: 0.6, ease: CURTAIN_EASE }}
            className="mb-3 h-2 w-2 rounded-full bg-[#B84A1C] shadow-[0_0_12px_rgba(184,74,28,0.45)]"
          />

          <div className="relative overflow-hidden px-5 py-2">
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
                clipPath: { duration: 1.9, delay: 0.3, ease: [0.32, 0.04, 0.22, 1] },
                opacity: { duration: 0.65, delay: 0.3 },
                scale: { duration: 1.9, delay: 0.3, ease: CURTAIN_EASE },
              }}
              style={{
                fontFamily: '"Sacramento", cursive',
                willChange: "clip-path, transform, opacity",
              }}
              className="text-7xl sm:text-8xl md:text-9xl font-normal tracking-normal text-[#1C1917] drop-shadow-[0_6px_24px_rgba(184,74,28,0.1)]"
            >
              hello
            </motion.h1>
          </div>
        </div>

        {/* Minimalist Bottom Corner Labels */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: CURTAIN_EASE }}
          className="absolute bottom-7 left-6 right-6 sm:bottom-9 sm:left-10 sm:right-10 flex items-center justify-between text-xs font-sans tracking-wide text-[#57534E]"
        >
          <span>Rajiv Jha</span>
          <button
            type="button"
            onClick={() => setPhase("opening")}
            className="cursor-pointer rounded-full border border-[#E8E1D5] bg-white/75 px-3.5 py-1 text-[11px] font-medium text-[#57534E] backdrop-blur-sm transition-colors hover:border-[#B84A1C]/50 hover:text-[#B84A1C]"
          >
            Skip →
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
