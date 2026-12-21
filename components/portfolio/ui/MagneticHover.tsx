'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';
import { useMouse } from './MouseProvider';

interface MagneticHoverProps {
  children: React.ReactNode;
  className?: string;
  pullFactor?: number; // How much it pulls towards the mouse (0 to 1)
  maxPull?: number; // Maximum pixels it can move
}

export function MagneticHover({ children, className = '', pullFactor = 0.5, maxPull = 12 }: MagneticHoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const { isDesktop } = useMouse();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { stiffness: 300, damping: 20, mass: 0.5 };
  const smoothX = useSpring(x, springConfig);
  const smoothY = useSpring(y, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop || !ref.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    
    // Calculate distance from center of the element
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    
    // Calculate pull
    let pullX = (clientX - centerX) * pullFactor;
    let pullY = (clientY - centerY) * pullFactor;

    // Clamp the pull
    if (Math.abs(pullX) > maxPull) pullX = Math.sign(pullX) * maxPull;
    if (Math.abs(pullY) > maxPull) pullY = Math.sign(pullY) * maxPull;

    x.set(pullX);
    y.set(pullY);
  };

  const handleMouseEnter = () => setIsHovered(true);
  
  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  if (!isDesktop) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={`relative inline-block ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      animate={{
        scale: isHovered ? 1.02 : 1,
      }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      style={{ x: smoothX, y: smoothY }}
    >
      {/* Optional: Add a subtle glow when hovered */}
      {isHovered && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-[#1797E6]/10 blur-md rounded-full -z-10 pointer-events-none" 
        />
      )}
      {children}
    </motion.div>
  );
}
