import React, { useEffect, useRef, useState } from 'react';

interface EditorialHeadingRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'span' | 'div';
  className?: string;
  delay?: number; // base delay in ms
  stagger?: number; // per-word stagger in ms (default 65)
  threshold?: number;
  highlightWord?: string;
  highlightClass?: string;
}

export const EditorialHeadingReveal: React.FC<EditorialHeadingRevealProps> = ({
  text,
  as: Tag = 'h2',
  className = '',
  delay = 0,
  stagger = 65,
  threshold = 0.2,
  highlightWord,
  highlightClass = 'font-serif italic text-gold font-normal',
}) => {
  const containerRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
            observer.disconnect();
          }
        });
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  const words = text.split(/\s+/).filter(Boolean);
  const textColorMatch = className.match(/\btext-(?:white|dark|bodyText|subtle|gold|\[#[^\]]+\])\b/);
  const inheritedColor = textColorMatch ? textColorMatch[0] : '';

  return (
    <Tag ref={containerRef as any} className={`inline-block ${className}`}>
      {words.map((word, idx) => {
        const wordDelay = delay + idx * stagger;
        const cleanWord = word.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '');
        const isHighlighted =
          highlightWord &&
          cleanWord.toLowerCase() === highlightWord.toLowerCase();

        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-top mr-[0.25em] last:mr-0"
          >
            <span
              style={{
                transitionDuration: '750ms',
                transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                transitionDelay: `${wordDelay}ms`,
              }}
              className={`inline-block will-change-transform transition-all ${
                isHighlighted ? highlightClass : inheritedColor || 'text-inherit'
              } ${
                isVisible
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-[105%] opacity-0'
              }`}
            >
              {word}
            </span>
          </span>
        );
      })}
    </Tag>
  );
};

interface EditorialFadeRevealProps {
  children: React.ReactNode;
  as?: 'p' | 'span' | 'div' | 'h4';
  className?: string;
  delay?: number;
  threshold?: number;
}

export const EditorialFadeReveal: React.FC<EditorialFadeRevealProps> = ({
  children,
  as: Tag = 'p',
  className = '',
  delay = 260,
  threshold = 0.2,
}) => {
  const ref = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
            observer.disconnect();
          }
        });
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <Tag
      ref={ref as any}
      style={{
        transitionDuration: '700ms',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: `${delay}ms`,
      }}
      className={`transition-all ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      } ${className}`}
    >
      {children}
    </Tag>
  );
};
