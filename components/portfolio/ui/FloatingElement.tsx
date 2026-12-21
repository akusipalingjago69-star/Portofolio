'use client';

import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { useMouse } from './MouseProvider';

interface FloatingElementProps {
  children: React.ReactNode;
  className?: string;
  depth?: number; // 0 to 1, where 1 is maximum parallax movement
  idleFloat?: boolean; // Whether it should float up and down when idle
  floatDuration?: number;
}

export function FloatingElement({ 
  children, 
  className = '', 
  depth = 0.5, 
  idleFloat = true,
  floatDuration = 4
}: FloatingElementProps) {
  const { smoothNormX, smoothNormY, isDesktop } = useMouse();

  // Max movement based on depth (e.g., depth 1 = max 40px movement)
  const maxMove = depth * 40;

  // Parallax offsets based on global mouse
  const parallaxX = useTransform(smoothNormX, [-1, 1], [-maxMove, maxMove]);
  const parallaxY = useTransform(smoothNormY, [-1, 1], [-maxMove, maxMove]);

  if (!isDesktop) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      style={{
        x: parallaxX,
        y: parallaxY,
      }}
    >
      <motion.div
        animate={idleFloat ? {
          y: [0, -10 * depth, 0],
        } : {}}
        transition={idleFloat ? {
          duration: floatDuration,
          repeat: Infinity,
          ease: "easeInOut",
        } : {}}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
