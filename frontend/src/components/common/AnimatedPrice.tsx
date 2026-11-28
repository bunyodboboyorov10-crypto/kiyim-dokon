import React, { useEffect, useRef, useState } from 'react';

interface AnimatedPriceProps {
  value: number;
  currency?: string;
  showCurrency?: boolean;
  className?: string;
  prefix?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

interface SingleDigitRollProps {
  targetDigit: number;
  delayIndex: number;
  animate: boolean;
}

const SingleDigitRoll: React.FC<SingleDigitRollProps> = ({
  targetDigit,
  delayIndex,
  animate,
}) => {
  return (
    <span className="inline-block relative overflow-hidden h-[1.18em] w-[0.62em] align-baseline text-center tabular-nums select-none">
      <span
        className="inline-flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: animate ? `translateY(-${targetDigit * 10}%)` : 'translateY(0%)',
          transitionDelay: `${delayIndex * 35}ms`,
        }}
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="h-[1.18em] flex items-center justify-center leading-none select-none font-inherit"
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
};

export const AnimatedPrice: React.FC<AnimatedPriceProps> = ({
  value,
  currency = 'UZS',
  showCurrency = true,
  className = '',
  prefix = '',
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  // Format integer amount using Uzbek locale
  const formattedString = new Intl.NumberFormat('uz-UZ')
    .format(Math.max(0, Math.round(value)))
    .replace(/\u00a0/g, ' ')
    .replace(/\u202f/g, ' ');

  useEffect(() => {
    // Trigger rolling animation after brief mount delay or via IntersectionObserver
    const el = containerRef.current;
    if (!el) {
      setHasAnimated(true);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      const timer = setTimeout(() => setHasAnimated(true), 40);
      return () => clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHasAnimated(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  // Count digit positions for cascading stagger
  let digitCounter = 0;

  return (
    <span
      ref={containerRef}
      className={`inline-flex items-baseline tabular-nums font-inherit whitespace-nowrap ${className}`}
    >
      {prefix && <span className="mr-0.5">{prefix}</span>}
      {formattedString.split('').map((char, index) => {
        if (/\d/.test(char)) {
          const digit = parseInt(char, 10);
          const currentDelay = digitCounter++;
          return (
            <SingleDigitRoll
              key={`${index}-${char}`}
              targetDigit={digit}
              delayIndex={currentDelay}
              animate={hasAnimated}
            />
          );
        }
        return (
          <span key={`sep-${index}`} className="inline-block px-[1.5px] select-none">
            {char}
          </span>
        );
      })}
      {showCurrency && (
        <span className="inline-block ml-1 font-normal text-[0.88em] uppercase tracking-wider text-inherit/80">
          {currency}
        </span>
      )}
    </span>
  );
};
