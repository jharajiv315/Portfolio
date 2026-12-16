import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";

export const APPLE_EASE = [0.22, 1, 0.36, 1];

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  y = 24,
  scale = 0.985,
  duration = 0.75,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration, delay, ease: APPLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxDepth({
  children,
  className = "",
  offset = 32,
  scaleRange = null,
}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  const y = useTransform(smoothProgress, [0, 1], [offset, -offset]);
  const scale = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    scaleRange || [1, 1, 1]
  );

  if (prefersReducedMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      style={{
        y,
        ...(scaleRange ? { scale } : {}),
        willChange: "transform",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AppleSectionFrame({ children, className = "" }) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 95%", "start 32%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 28,
    mass: 0.35,
  });

  const scale = useTransform(smoothProgress, [0, 1], [0.965, 1]);
  const opacity = useTransform(smoothProgress, [0, 0.65, 1], [0.6, 0.96, 1]);
  const y = useTransform(smoothProgress, [0, 1], [28, 0]);

  if (prefersReducedMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      style={{
        scale,
        opacity,
        y,
        willChange: "transform, opacity",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
