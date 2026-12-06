'use client';

import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

/** Thin neon bar along the bottom edge that fills as the story is read. Hidden when motion is reduced. */
export function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      className="fixed inset-x-0 bottom-0 z-30 h-1 origin-left bg-neon glow-neon"
      style={{ scaleX, display: reduce ? 'none' : undefined }}
      aria-hidden
    />
  );
}
