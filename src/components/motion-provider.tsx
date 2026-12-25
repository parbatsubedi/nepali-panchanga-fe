"use client";

import { LazyMotion, MotionConfig } from "motion/react";

// Loaded after the first render, to keep animation code out of the initial scripts.
const features = () => import("./motion-features").then((m) => m.default);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
