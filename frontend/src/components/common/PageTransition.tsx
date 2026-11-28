import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

interface PageTransitionProps {
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  // Trigger top progress bar animation on route change
  useEffect(() => {
    setIsVisible(true);
    setProgress(20);

    const timer1 = setTimeout(() => {
      setProgress(65);
    }, 100);

    const timer2 = setTimeout(() => {
      setProgress(100);
    }, 250);

    const timer3 = setTimeout(() => {
      setIsVisible(false);
      setProgress(0);
    }, 500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [location.pathname, location.search]);

  return (
    <>
      {/* Sleek Ultra-Thin Luxury Gold Top Progress Bar */}
      <div
        className={`fixed top-0 left-0 right-0 h-[2px] z-[9999] pointer-events-none transition-opacity duration-300 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="h-full bg-gradient-to-r from-[#9E7D47] via-[#C5A46D] to-[#E5CCA0] shadow-[0_0_8px_rgba(197,164,109,0.8)] transition-all duration-300 ease-out"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>

      {/* Incoming Page Content with Luxury Fade-In & Subtle Upward Glide */}
      <div
        key={location.pathname + location.search}
        className="animate-luxury-page-enter flex-1 flex flex-col"
      >
        {children}
      </div>
    </>
  );
};
