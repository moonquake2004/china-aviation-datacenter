import { useRef, type ReactNode } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

interface LiquidGlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  interactive?: boolean;
  tilt?: boolean;
  delay?: number;
}

const POINTER_SPRING = { stiffness: 240, damping: 26, mass: 0.65 };
const TILT_SPRING = { stiffness: 220, damping: 24, mass: 0.7 };

export function LiquidGlassCard({
  children,
  className = '',
  onClick,
  interactive = false,
  tilt = false,
  delay = 0,
}: LiquidGlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(50);
  const rawY = useMotionValue(0);
  const rawOpacity = useMotionValue(0.35);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const springX = useSpring(rawX, POINTER_SPRING);
  const springY = useSpring(rawY, POINTER_SPRING);
  const springOpacity = useSpring(rawOpacity, { stiffness: 220, damping: 26 });
  const rotateX = useSpring(rawRotateX, TILT_SPRING);
  const rotateY = useSpring(rawRotateY, TILT_SPRING);

  const specularBg = useMotionTemplate`radial-gradient(460px circle at ${springX}% ${springY}%, rgba(255, 255, 255, 0.28), transparent 62%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    rawX.set(nx * 100);
    rawY.set(ny * 100);
    rawOpacity.set(1);

    if (tilt) {
      rawRotateY.set((nx - 0.5) * 7);
      rawRotateX.set((0.5 - ny) * 6);
    }
  };

  const handlePointerLeave = () => {
    rawOpacity.set(0.35);
    if (tilt) {
      rawRotateX.set(0);
      rawRotateY.set(0);
    }
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 340,
        damping: 30,
        delay,
      }}
      style={
        tilt
          ? {
              transformPerspective: 1100,
              rotateX,
              rotateY,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      whileHover={interactive && !tilt ? { y: -2, scale: 1.008 } : undefined}
      whileTap={interactive ? { scale: 0.985 } : undefined}
      className={`liquid-glass overflow-hidden rounded-2xl ${
        interactive ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Spring-interpolated specular refraction layer */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: springOpacity,
          background: specularBg,
        }}
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
