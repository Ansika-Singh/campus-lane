"use client";

import { motion } from "framer-motion";

interface ProgressDotsProps {
  filled: number;
  capacity?: number;
  size?: "sm" | "md";
}

export function ProgressDots({
  filled,
  capacity = 6,
  size = "md",
}: ProgressDotsProps) {
  const dotClass = size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3";

  return (
    <div
      className="inline-flex items-center gap-1.5"
      role="img"
      aria-label={`${Math.min(filled, capacity)} of ${capacity} students joined`}
    >
      {Array.from({ length: capacity }).map((_, idx) => {
        const isFilled = idx < filled;
        return (
          <motion.span
            key={idx}
            initial={false}
            animate={{
              scale: isFilled ? 1 : 0.88,
              backgroundColor: isFilled ? "#FC8019" : "#EAD9CC",
              borderColor: isFilled ? "#E2570F" : "#D4BEB0",
            }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className={`${dotClass} rounded-full border inline-block`}
          />
        );
      })}
    </div>
  );
}
