import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export const GlowBg: React.FC = () => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 50, stiffness: 400, mass: 0.5 };
  const glowX = useSpring(mouseX, springConfig);
  const glowY = useSpring(mouseY, springConfig);

  const [floatingElements, setFloatingElements] = useState<{ id: number; x: number; y: number; size: number; delay: number; duration: number; type: 'heart' | 'star' }[]>([]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Generate floating hearts and stars
    const elements = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100, // percentage width
      y: 70 + Math.random() * 30, // bottom portion of screen
      size: 10 + Math.random() * 20, // px
      delay: Math.random() * 5,
      duration: 15 + Math.random() * 15,
      type: Math.random() > 0.6 ? 'heart' : 'star' as 'heart' | 'star',
    }));
    setFloatingElements(elements);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [mouseX, mouseY]);

  return (
    <div className="aurora-bg">
      {/* Aurora Ambient Glows */}
      <div className="aurora-glow-1" />
      <div className="aurora-glow-2" />
      <div className="aurora-glow-3" />

      {/* Spotlight cursor glow */}
      <motion.div
        className="mouse-glow"
        style={{
          left: glowX,
          top: glowY,
        }}
      />

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {floatingElements.map((el) => (
          <motion.div
            key={el.id}
            className="absolute select-none opacity-30"
            style={{
              left: `${el.x}%`,
              top: `${el.y}%`,
              fontSize: el.size,
            }}
            initial={{ y: 0, opacity: 0, scale: 0.5 }}
            animate={{
              y: -800,
              opacity: [0, 0.4, 0.4, 0],
              scale: [0.5, 1, 1, 0.5],
              rotate: [0, Math.random() > 0.5 ? 90 : -90],
            }}
            transition={{
              duration: el.duration,
              delay: el.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {el.type === 'heart' ? (
              <span className="text-pink-500">❤️</span>
            ) : (
              <span className="text-cyan-400">✨</span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};
