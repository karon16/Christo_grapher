"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

const CALM_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Reveal({
  children,
  className,
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.65,
        delay: delayMs / 1000,
        ease: CALM_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
