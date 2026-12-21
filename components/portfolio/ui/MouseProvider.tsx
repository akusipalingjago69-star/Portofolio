'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useMotionValue, useSpring, MotionValue, useReducedMotion } from 'framer-motion';

interface MouseContextProps {
  x: MotionValue<number>;
  y: MotionValue<number>;
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  normX: MotionValue<number>; // -1 to 1
  normY: MotionValue<number>; // -1 to 1
  smoothNormX: MotionValue<number>;
  smoothNormY: MotionValue<number>;
  isDesktop: boolean;
}

const MouseContext = createContext<MouseContextProps | null>(null);

export const useMouse = () => {
  const context = useContext(MouseContext);
  if (!context) {
    throw new Error('useMouse must be used within a MouseProvider');
  }
  return context;
};

export const MouseProvider = ({ children }: { children: React.ReactNode }) => {
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(true);

  // Raw coordinates
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  // Normalized coordinates (-1 to 1, where 0 is center)
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  // Spring physics for smooth movement
  const springConfig = { damping: 30, stiffness: 150, mass: 0.5 };
  
  const smoothX = useSpring(x, springConfig);
  const smoothY = useSpring(y, springConfig);
  const smoothNormX = useSpring(normX, springConfig);
  const smoothNormY = useSpring(normY, springConfig);

  useEffect(() => {
    const checkIsDesktop = () => {
      setIsDesktop(window.innerWidth > 768);
    };
    checkIsDesktop();
    window.addEventListener('resize', checkIsDesktop);

    const handleMouseMove = (e: MouseEvent) => {
      if (prefersReducedMotion || window.innerWidth <= 768) return;
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      x.set(clientX);
      y.set(clientY);
      normX.set((clientX / innerWidth) * 2 - 1);
      normY.set((clientY / innerHeight) * 2 - 1);
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', checkIsDesktop);
    };
  }, [prefersReducedMotion, x, y, normX, normY]);

  return (
    <MouseContext.Provider 
      value={{ 
        x, y, smoothX, smoothY, 
        normX, normY, smoothNormX, smoothNormY,
        isDesktop: isDesktop && !prefersReducedMotion 
      }}
    >
      {children}
    </MouseContext.Provider>
  );
};
