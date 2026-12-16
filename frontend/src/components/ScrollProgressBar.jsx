import React from "react";
import { motion, useScroll, useSpring, useReducedMotion } from "framer-motion";

/**
 * Razor-thin Apple-style scroll progress indicator pinned to the top edge.
 */
export default function ScrollProgressBar() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2.5px] origin-left bg-gradient-to-r from-[#B84A1C] via-[#D46534] to-[#B84A1C] z-[60] pointer-events-none"
    />
  );
}

