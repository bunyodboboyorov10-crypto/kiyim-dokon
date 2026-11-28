import React, { useEffect, useRef, useState, useMemo } from 'react';

interface DirectionalImageRevealProps {
  children: React.ReactNode;
  index?: number;
  delay?: number;
  className?: string;
}

/**
 * DirectionalImageReveal
 * Multi-directional 1.5s silky-smooth entrance animation.
 * Cycles offset based on item index % 4:
 * - 0: From Right (translate3d(42px, 0, 0) scale(0.98))
 * - 1: From Left (translate3d(-42px, 0, 0) scale(0.98))
 * - 2: From Top (translate3d(0, -36px, 0) scale(0.98))
 * - 3: From Bottom (translate3d(0, 36px, 0) scale(0.98))
 * Over exactly 1500ms using cubic-bezier(0.16, 1, 0.3, 1) with 90ms stagger.
 */
export const DirectionalImageReveal: React.FC<DirectionalImageRevealProps> = ({
  children,
  index = 0,
  delay,
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    if (!('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  const initialTransform = useMemo(() => {
    const mod = Math.abs(index) % 4;
    switch (mod) {
      case 0:
        return 'translate3d(42px, 0, 0) scale(0.98)';
      case 1:
        return 'translate3d(-42px, 0, 0) scale(0.98)';
      case 2:
        return 'translate3d(0, -36px, 0) scale(0.98)';
      case 3:
      default:
        return 'translate3d(0, 36px, 0) scale(0.98)';
    }
  }, [index]);

  const calculatedDelay = delay !== undefined ? delay : (Math.abs(index) % 4) * 90;

  return (
    <div
      ref={elementRef}
      className={`h-full ${className}`}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : initialTransform,
        transition: `opacity 1500ms cubic-bezier(0.16, 1, 0.3, 1) ${calculatedDelay}ms, transform 1500ms cubic-bezier(0.16, 1, 0.3, 1) ${calculatedDelay}ms`,
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
};
