'use client';

import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { useMouse } from './MouseProvider';

export function GlobalPerspective({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  const { smoothNormX, smoothNormY, isDesktop } = useMouse();

  // Max 2 degrees rotation for the entire page
  const rotateX = useTransform(smoothNormY, [-1, 1], [1, -1]);
  const rotateY = useTransform(smoothNormX, [-1, 1], [-1, 1]);

  if (!isDesktop) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        perspective: '2000px',
      }}
    >
      {children}
    </motion.div>
  );
}
