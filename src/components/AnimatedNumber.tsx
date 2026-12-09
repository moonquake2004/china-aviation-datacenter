import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  className?: string;
}

const DIGIT_HEIGHT_EM = 1.15;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function DigitColumn({ digit, index }: { digit: number; index: number }) {
  return (
    <span
      className="relative inline-block overflow-hidden align-top"
      style={{ height: `${DIGIT_HEIGHT_EM}em`, lineHeight: `${DIGIT_HEIGHT_EM}em` }}
    >
      <motion.span
        initial={false}
        animate={{ y: `${-digit * DIGIT_HEIGHT_EM}em` }}
        transition={{
          type: 'spring',
          stiffness: 210,
          damping: 24,
          mass: 0.75,
          delay: index * 0.025,
        }}
        className="flex flex-col will-change-transform"
      >
        {DIGITS.map((n) => (
          <span
            key={n}
            className="block text-center select-none"
            style={{ height: `${DIGIT_HEIGHT_EM}em`, lineHeight: `${DIGIT_HEIGHT_EM}em` }}
          >
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function AnimatedNumber({
  value,
  decimals = 0,
  className = '',
}: AnimatedNumberProps) {
  const formatted = useMemo(() => {
    const safe = Number.isFinite(value) ? value : 0;
    return decimals > 0 ? safe.toFixed(decimals) : Math.round(safe).toString();
  }, [value, decimals]);

  const chars = formatted.split('');

  return (
    <span
      className={`tabular-nums inline-flex items-baseline ${className}`}
      aria-label={formatted}
    >
      {chars.map((char, idx) => {
        const num = Number(char);
        if (!Number.isNaN(num) && char >= '0' && char <= '9') {
          return <DigitColumn key={`pos-${chars.length - idx}`} digit={num} index={idx} />;
        }
        return (
          <span
            key={`sep-${idx}`}
            className="inline-block"
            style={{ height: `${DIGIT_HEIGHT_EM}em`, lineHeight: `${DIGIT_HEIGHT_EM}em` }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}
