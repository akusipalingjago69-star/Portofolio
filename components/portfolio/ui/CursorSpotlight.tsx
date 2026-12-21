'use client';

import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { useMouse } from './MouseProvider';

export function CursorSpotlight() {
  const { smoothX, smoothY, isDesktop } = useMouse();

  // Offset the spotlight so the center of the gradient is at the cursor
  const x = useTransform(smoothX, (v) => v - 300);
  const y = useTransform(smoothY, (v) => v - 300);

  if (!isDesktop) return null;

  return (
    <motion.div
      className="pointer-events-none fixed top-0 left-0 w-[600px] h-[600px] z-0 opacity-20"
      style={{
        x,
        y,
        background: 'radial-gradient(circle, rgba(23,151,230,0.4) 0%, transparent 60%)',
        mixBlendMode: 'screen',
      }}
    />
  );
}
