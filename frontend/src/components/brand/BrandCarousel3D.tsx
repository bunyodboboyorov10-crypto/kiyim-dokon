import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sparkles, X, RotateCcw } from 'lucide-react';

interface BrandItem {
  id: string;
  name: string;
  query: string;
  country: string;
  tagline: string;
}

const BRANDS: BrandItem[] = [
  { id: 'massimo-dutti', name: 'MASSIMO DUTTI', query: 'Massimo Dutti', country: 'Barcelona', tagline: 'Quiet Sartorial Luxury' },
  { id: 'zara', name: 'ZARA', query: 'Zara', country: 'A Coruña', tagline: 'Contemporary Runway' },
  { id: 'mango', name: 'MANGO', query: 'Mango', country: 'Barcelona', tagline: 'Mediterranean Modernity' },
  { id: 'levis', name: "LEVI'S", query: "Levi's", country: 'San Francisco', tagline: 'Original Denim Craft' },
  { id: 'nike', name: 'NIKE', query: 'Nike', country: 'Oregon', tagline: 'Innovated Motion' },
  { id: 'cos', name: 'COS', query: 'Cos', country: 'London', tagline: 'Architectural Minimal' },
  { id: 'rayban', name: 'RAY-BAN', query: 'Ray-Ban', country: 'Milan', tagline: 'Iconic Optical Craft' },
  { id: 'celine', name: 'CÉLINE PARIS', query: 'Céline Paris', country: 'Paris', tagline: 'Haute Parisian Spirit' },
  { id: 'tissot', name: 'TISSOT', query: 'Tissot', country: 'Le Locle', tagline: 'Swiss Precision Since 1853' },
  { id: 'montblanc', name: 'MONTBLANC', query: 'Montblanc', country: 'Hamburg', tagline: 'Masterpiece Heritage' },
  { id: 'loro-piana', name: 'LORO PIANA', query: 'Loro Piana', country: 'Quarona', tagline: 'Noble Virgin Cashmere' },
];

/**
 * Render sleek monochrome vector brand marks (w-7 h-7 to w-8 h-8)
 * for each luxury fashion house.
 */
const renderBrandLogo = (brandId: string) => {
  switch (brandId) {
    case 'nike':
      // Nike: Iconic geometric swoosh / wing mark
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="currentColor">
          <path d="M28.4 8.2c-5.8 4.2-11.2 8.7-16.5 13.5-3.1 2.8-5.6 4.3-7.5 4.3-1.6 0-2.4-.8-2.4-2.4 0-1.8 1.4-4.6 4.2-8.3 4.2-5.6 9.3-9.5 15.3-11.7-4.8 2.2-9 5.3-12.6 9.3-2.6 2.9-4.2 5.5-4.8 7.8-.3 1.2.1 1.8 1.2 1.8 1.4 0 3.7-1.3 6.9-3.9 5.4-4.5 10.8-8.7 16.2-10.6z" />
        </svg>
      );
    case 'massimo-dutti':
      // Massimo Dutti: Minimalist luxury heraldic crest shield
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 3.5L25 8v9c0 6.6-4 11-9 12.8-5-1.8-9-6.2-9-12.8V8l9-4.5z" />
          <path d="M11.5 13v7.5l4.5-5.5 4.5 5.5V13" />
          <circle cx="16" cy="7.8" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'zara':
      // Zara: Overlapping editorial serif Z monogram
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="currentColor">
          <path d="M6 7.5h14.5L10.8 21.5H22V25H6.5l9.7-14H6V7.5z" />
          <circle cx="24" cy="9.5" r="1.8" />
        </svg>
      );
    case 'mango':
      // Mango: Geometric architectural M emblem
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5.5 24.5V8.5L12 18l4-6.5 4 6.5 6.5-9.5v16" />
          <circle cx="16" cy="24" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'levis':
      // Levi's: Classic arcuate twin stitch badge mark
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 8.5h23v9.5c-3 1.5-6.5 4-11.5 6-5-2-8.5-4.5-11.5-6V8.5z" />
          <path d="M7.5 13.5c3 1.2 5.5 2.2 8.5 1 3 1.2 5.5 0 8.5-1" />
          <path d="M7.5 16.5c3 1.2 5.5 2.2 8.5 1 3 1.2 5.5 0 8.5-1" />
        </svg>
      );
    case 'cos':
      // COS: Minimalist architectural circle-line emblem
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="16" cy="16" r="10.5" />
          <path d="M16 5.5v21" />
          <path d="M9.5 16h13" />
        </svg>
      );
    case 'rayban':
      // Ray-Ban: Sleek aviator teardrop double-bridge optical mark
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 10h16" />
          <path d="M10 13h12" />
          <path d="M5 14.5c0-2 2-3 4.5-3s4.5 1.5 4.5 5.5c0 4-2 6.5-4.5 6.5S5 20.5 5 14.5z" />
          <path d="M27 14.5c0-2-2-3-4.5-3s-4.5 1.5-4.5 5.5c0 4 2 6.5 4.5 6.5s4.5-3 4.5-9z" />
          <path d="M14 16c.8-.7 3.2-.7 4 0" />
        </svg>
      );
    case 'celine':
      // Céline Paris: Triomphe twin-arc architectural monogram
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12.5 9.5C9.5 9.5 7 12.4 7 16s2.5 6.5 5.5 6.5c2.2 0 4-1.5 4.8-3.5h-3.3" />
          <path d="M19.5 9.5c3 0 5.5 2.9 5.5 6.5s-2.5 6.5-5.5 6.5c-2.2 0-4-1.5-4.8-3.5h3.3" />
          <circle cx="16" cy="16" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'tissot':
      // Tissot: Swiss heritage cross-shield emblem
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5.5" y="5.5" width="21" height="21" rx="4.5" />
          <path d="M16 10v12" strokeWidth="2.5" />
          <path d="M10 16h12" strokeWidth="2.5" />
        </svg>
      );
    case 'montblanc':
      // Montblanc: Legendary six-pointed rounded star emblem
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="currentColor">
          <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 8c.5 3 2.5 4.5 5 5-2.5.5-4.5 2.5-5 5-.5-3-2.5-4.5-5-5 2.5-.5 4.5-2.5 5-5z" />
        </svg>
      );
    case 'loro-piana':
      // Loro Piana: Italian heraldic crest with laurels
      return (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 4.5l7 4.5v8c0 5-3.5 9-7 11-3.5-2-7-6-7-11V9l7-4.5z" />
          <path d="M13 14c1.5-2 4.5-2 6 0-1.5 2-4.5 2-6 0z" fill="currentColor" stroke="none" />
          <path d="M16 11v10" />
        </svg>
      );
    default:
      return <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />;
  }
};

interface BrandCarousel3DProps {
  selectedBrand?: string;
  onSelectBrand: (brandName: string | null) => void;
}

export const BrandCarousel3D: React.FC<BrandCarousel3DProps> = ({
  selectedBrand = '',
  onSelectBrand,
}) => {
  const [rotationAngle, setRotationAngle] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragStartAngle, setDragStartAngle] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);
  const isHoveredRef = useRef(false);
  const animFrameRef = useRef<number | null>(null);

  // Widen 3D cylinder radius on desktop (540px - 620px) to prevent overlapping of long brand names
  const [radius, setRadius] = useState(580);

  useEffect(() => {
    const updateRadius = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setRadius(380);
      } else if (w < 1024) {
        setRadius(500);
      } else {
        setRadius(600);
      }
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  const stepAngle = 360 / BRANDS.length;

  // Smooth continuous auto-rotation loop
  const animate = useCallback(() => {
    if (!isHoveredRef.current && !isDragging) {
      setRotationAngle((prev) => (prev + 0.11) % 360);
    }
    animFrameRef.current = requestAnimationFrame(animate);
  }, [isDragging]);

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [animate]);

  // Mouse & Touch Drag Handlers
  const handlePointerDown = (clientX: number) => {
    setIsDragging(true);
    setDragStartX(clientX);
    setDragStartAngle(rotationAngle);
    setHasMoved(false);
    isHoveredRef.current = true;
  };

  const handlePointerMove = (clientX: number) => {
    if (!isDragging) return;
    const diff = clientX - dragStartX;
    if (Math.abs(diff) > 4) {
      setHasMoved(true);
    }
    setRotationAngle(dragStartAngle + diff * 0.24);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setTimeout(() => {
      isHoveredRef.current = false;
    }, 1200);
  };

  const handleBrandClick = (brand: BrandItem) => {
    if (hasMoved) return; // Prevent click trigger when dragging
    if (selectedBrand && selectedBrand.toLowerCase() === brand.query.toLowerCase()) {
      onSelectBrand(null); // Deselect
    } else {
      onSelectBrand(brand.query);
    }
  };

  // Rotate carousel to center a brand
  const centerBrand = (brandIndex: number) => {
    const targetAngle = -(brandIndex * stepAngle);
    setRotationAngle(targetAngle);
  };

  return (
    <div className="w-full py-24 md:py-28 border-t border-[#E8D8BC]/80 space-y-12 select-none">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2 text-xs uppercase tracking-luxury text-gold font-bold">
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            <span>Our Partner Houses</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-light text-dark tracking-wide uppercase">
            Curated Brands
          </h2>
          <p className="text-xs text-subtle uppercase tracking-widest">
            Brands that never settled for good enough.
          </p>
        </div>

        {/* Selected Brand Pill Indicator */}
        <div className="flex items-center space-x-2">
          {selectedBrand ? (
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#FFEFD2] border border-gold text-dark text-xs font-semibold uppercase tracking-wider shadow-xs">
              <span className="text-[10px] text-gold font-bold">SHOWING:</span>
              <span>{selectedBrand}</span>
              <button
                type="button"
                onClick={() => onSelectBrand(null)}
                className="hover:text-red-600 p-0.5 rounded-full hover:bg-black/5 transition"
                title="Reset brand filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <span className="text-xs text-subtle tracking-wider uppercase hidden sm:inline">
              Click any brand to explore collection
            </span>
          )}
        </div>
      </div>

      {/* 3D Rotating Brand Showcase Container with Ample Vertical Breathing Room (my-14 / h-44 sm:h-52) */}
      <div
        className="relative w-full h-44 sm:h-52 my-14 flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          if (!isDragging) isHoveredRef.current = false;
        }}
        onMouseDown={(e) => handlePointerDown(e.clientX)}
        onMouseMove={(e) => handlePointerMove(e.clientX)}
        onMouseUp={handlePointerUp}
        onTouchStart={(e) => handlePointerDown(e.touches[0].clientX)}
        onTouchMove={(e) => handlePointerMove(e.touches[0].clientX)}
        onTouchEnd={handlePointerUp}
        style={{
          perspective: '1500px',
        }}
      >
        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {BRANDS.map((brand, i) => {
            // Calculate relative angle from front (0 deg)
            let angle = (rotationAngle + i * stepAngle) % 360;
            if (angle > 180) angle -= 360;
            if (angle < -180) angle += 360;

            const isFacingFront = Math.abs(angle) <= 88;
            const absAngle = Math.abs(angle);

            // Compute 3D cylinder coordinates
            const rad = (angle * Math.PI) / 180;
            const x = radius * Math.sin(rad);
            const z = radius * (Math.cos(rad) - 1); // 0 at front, -radius at sides

            // Scale calculations: front is 1.05, smoothly tapering to 0.76 at sides
            const scale = absAngle <= 13 ? 1.05 : Math.max(0.76, 1 - (absAngle / 90) * 0.24);

            // Progressive opacity fade:
            // Center is sharp 1.0 (opacity-100); sides fade gracefully to ~0.30
            const opacity = isFacingFront
              ? absAngle <= 13
                ? 1
                : Math.max(0.2, 1 - Math.pow(absAngle / 84, 1.3) * 0.82)
              : 0;

            // Progressive depth blur:
            // 0 at center (absAngle <= 13); smooth blur-[4px] to blur-[7px] at sides
            const blurAmount =
              absAngle <= 13
                ? 0
                : Math.min(7, 3.2 + Math.pow((absAngle - 13) / 75, 1.1) * 3.8);

            const zIndex = isFacingFront ? Math.round(100 - absAngle) : 0;
            const isSelected =
              selectedBrand && selectedBrand.toLowerCase() === brand.query.toLowerCase();

            return (
              <div
                key={brand.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleBrandClick(brand);
                }}
                className="absolute py-4 px-8 text-center select-none cursor-pointer flex items-center justify-center group"
                style={{
                  transform: `translateX(${x}px) translateZ(${z}px) rotateY(${angle}deg) scale(${scale})`,
                  opacity,
                  filter: `blur(${blurAmount}px)`,
                  zIndex,
                  pointerEvents: isFacingFront ? 'auto' : 'none',
                  backfaceVisibility: 'hidden',
                  willChange: 'transform, opacity, filter',
                }}
              >
                {/* Minimalist Vector Brand Mark + Bold Brand Typography */}
                <div className="flex items-center gap-3.5 whitespace-nowrap">
                  <div
                    className={`transition-colors duration-200 ${
                      isSelected
                        ? 'text-gold'
                        : 'text-[#111111] group-hover:text-gold'
                    }`}
                  >
                    {renderBrandLogo(brand.id)}
                  </div>

                  <span
                    className={`text-2xl sm:text-3xl md:text-4xl font-bold tracking-[0.14em] uppercase whitespace-nowrap transition-colors duration-200 ${
                      isSelected
                        ? 'text-gold drop-shadow-sm'
                        : 'text-[#111111] group-hover:text-gold'
                    }`}
                  >
                    {brand.name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle Drag Hint and Quick Brand Pills Underneath */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-subtle pt-4 border-t border-[#EFE2C8]/70">
        <div className="flex items-center space-x-2 tracking-wider text-[11px] uppercase">
          <span>←</span>
          <span>✋</span>
          <span className="font-medium text-dark/70">Drag or swipe horizontally to rotate houses</span>
          <span>→</span>
        </div>

        {/* Quick brand selectors / pills */}
        <div className="flex items-center space-x-1.5 mt-3 sm:mt-0 overflow-x-auto max-w-full py-1">
          {BRANDS.map((b, idx) => {
            const isSelected = selectedBrand && selectedBrand.toLowerCase() === b.query.toLowerCase();
            return (
              <button
                key={b.id}
                onClick={() => {
                  centerBrand(idx);
                  handleBrandClick(b);
                }}
                className={`text-[11px] px-3.5 py-1 rounded-full uppercase tracking-wider transition-all duration-200 cursor-pointer whitespace-nowrap flex items-center space-x-1.5 ${
                  isSelected
                    ? 'bg-gold text-white font-semibold shadow-xs'
                    : 'bg-[#FFF8EA] text-subtle hover:text-dark hover:border-[#C5A46D] border border-[#E8D8BC]'
                }`}
                title={`Focus ${b.name}`}
              >
                <span>{b.name}</span>
              </button>
            );
          })}
          {selectedBrand && (
            <button
              onClick={() => onSelectBrand(null)}
              className="text-[11px] px-3 py-1 rounded-full text-red-600 hover:bg-red-50 border border-red-200 transition flex items-center space-x-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
