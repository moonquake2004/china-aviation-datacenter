import { useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface LiquidGlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  interactive?: boolean;
  delay?: number;
}

export function LiquidGlassCard({
  children,
  className = '',
  onClick,
  interactive = false,
  delay = 0,
}: LiquidGlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 0,
    active: false,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPointer({ x, y, active: true });
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointer((p) => ({ ...p, active: false }))}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 320,
        damping: 28,
        delay,
      }}
      whileHover={interactive ? { y: -3, scale: 1.012 } : undefined}
      whileTap={interactive ? { scale: 0.985 } : undefined}
      className={`liquid-glass overflow-hidden rounded-2xl ${
        interactive ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Pointer-reactive specular refraction layer */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pointer.active ? 1 : 0.45,
          background: `radial-gradient(420px circle at ${pointer.x}% ${pointer.y}%, rgba(255, 255, 255, 0.22), transparent 65%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
