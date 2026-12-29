import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useRef, useState, type MouseEvent, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
  /** Maximum tilt in degrees; kept subtle for readability and performance. */
  max?: number;
}

/** Subtle pointer-driven 3D tilt for cards. Respects prefers-reduced-motion and touch devices. */
export function TiltCard({ children, className = '', max = 3 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(true);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [max, -max]), { stiffness: 260, damping: 24 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-max, max]), { stiffness: 260, damping: 24 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const reset = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      ref={ref}
      onMouseEnter={() => setEnabled(!window.matchMedia('(prefers-reduced-motion: reduce)').matches && window.matchMedia('(pointer: fine)').matches)}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={{ rotateX: enabled ? rotateX : 0, rotateY: enabled ? rotateY : 0, transformPerspective: 900 }}
      whileHover={enabled ? { y: -5 } : undefined}
      transition={{ duration: 0.2 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
