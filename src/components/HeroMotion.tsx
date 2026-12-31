"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroBackdropMotion({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0.88, scale: 1.03 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.35, ease: CALM_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeroTextMotion({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay, ease: CALM_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
