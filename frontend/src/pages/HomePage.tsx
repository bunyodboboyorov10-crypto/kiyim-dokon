import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, RefreshCw, Sparkles } from 'lucide-react';
import { productService } from '../api/client';
import { IProduct } from '../types';
import { ProductCard } from '../components/product/ProductCard';
import { RevealOnScroll } from '../components/common/RevealOnScroll';
import { BrandCarousel3D } from '../components/brand/BrandCarousel3D';
import { DirectionalImageReveal } from '../components/common/DirectionalImageReveal';
import {
  EditorialHeadingReveal,
  EditorialFadeReveal,
} from '../components/common/EditorialTextReveal';

const HERO_SLIDES = [
  {
    url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1800&auto=format&fit=crop',
    alt: 'Minimalist luxury clothing rack in warm editorial lighting',
  },
  {
    url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1800&auto=format&fit=crop',
    alt: 'High-fashion tailored menswear & wool overcoat editorial shoot in warm neutral tones',
  },
  {
    url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1800&auto=format&fit=crop',
    alt: 'Luxury womenswear silk & cashmere atelier lookbook scene',
  },
  {
    url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1800&auto=format&fit=crop',
    alt: 'Designer leather accessories, footwear, and modern boutique interior aesthetic',
  },
];

const CURATED_DEPARTMENTS = [
  {
    name: 'MEN',
    subtitle: 'Tailored Sartorial & Modern Silhouettes',
    link: '/catalog?department=Men',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=900&auto=format&fit=crop',
    alt: 'Luxury menswear tailored coats and blazers',
  },
  {
    name: 'WOMEN',
    subtitle: 'Refined Atelier Silks & Contemporary Fits',
    link: '/catalog?department=Women',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&auto=format&fit=crop',
    alt: 'Luxury womenswear elegant fashion collection',
  },
  {
    name: 'KIDS',
    subtitle: 'Pure Organic Cottons & Junior Sartorial',
    link: '/catalog?department=Kids',
    image: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=900&auto=format&fit=crop',
    alt: 'Luxury kids junior fashion collection',
  },
];

const HeroBackgroundSlideshow: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Preload all 4 hero images on mount for instantaneous, zero-flash transitions
  useEffect(() => {
    HERO_SLIDES.forEach((slide) => {
      const img = new Image();
      img.src = slide.url;
    });
  }, []);

  // Automatic 3.5-second slide cycling
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {/* Sliding Background Layers with Spector-style Ken Burns Crossfade */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={slide.url}
              className="absolute inset-0"
              style={{
                opacity: isActive ? 1 : 0,
                transform: isActive ? 'scale(1.0)' : 'scale(1.06)',
                filter: isActive ? 'blur(0px)' : 'blur(4px)',
                transition:
                  'opacity 900ms cubic-bezier(0.22, 1, 0.36, 1), transform 2200ms ease-out, filter 900ms ease-out',
                zIndex: isActive ? 5 : 1,
              }}
            >
              <img
                src={slide.url}
                alt={slide.alt}
                className="w-full h-full object-cover object-center"
              />
            </div>
          );
        })}

        {/* Rich dark vignette overlay between background (z-0) and text layer (z-20) */}
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/75 via-black/55 to-black/30 pointer-events-none" />
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-transparent to-black/35 pointer-events-none" />
      </div>

      {/* 4 Minimalist Luxury Gold Slide Indicators */}
      <div className="absolute bottom-8 right-6 sm:right-12 z-30 flex items-center space-x-2.5">
        {HERO_SLIDES.map((_, idx) => {
          const isActive = idx === currentSlide;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              className="group py-2 cursor-pointer focus:outline-none"
              aria-label={`Switch to slide ${idx + 1}`}
            >
              <div
                className={`h-[2.5px] rounded-full transition-all duration-500 ${
                  isActive
                    ? 'w-10 bg-[#C5A46D] shadow-sm'
                    : 'w-4 bg-white/40 hover:bg-white/70 group-hover:w-6'
                }`}
              />
            </button>
          );
        })}
      </div>
    </>
  );
};

interface EditorialImageParallaxProps {
  to: string;
  src: string;
  alt: string;
  title: string;
  subtitle: string;
}

const EditorialImageParallax: React.FC<EditorialImageParallaxProps> = ({
  to,
  src,
  alt,
  title,
  subtitle,
}) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLAnchorElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    // Normalize coordinates from -0.5 to 0.5 relative to container center
    const xNorm = (e.clientX - rect.left) / rect.width - 0.5;
    const yNorm = (e.clientY - rect.top) / rect.height - 0.5;
    // Micro-parallax shift: max ±8px translation
    setOffset({
      x: Math.round(xNorm * 16),
      y: Math.round(yNorm * 16),
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <Link
      ref={cardRef}
      to={to}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="overflow-hidden relative group cursor-pointer block w-full h-full min-h-[340px] aspect-[4/3] lg:aspect-auto select-none"
    >
      {/* Zoom and micro-parallax wrapper */}
      <div
        className="w-full h-full transform-gpu will-change-transform"
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0px) scale(${isHovered ? 1.07 : 1.0})`,
          transition: isHovered
            ? 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 850ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Smooth bottom dark vignette overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Spector-Style Centered Editorial Typography Reveal */}
      <div className="absolute bottom-7 inset-x-0 text-center px-4 pointer-events-none z-10">
        <div className="transform transition-all duration-500 ease-out opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 space-y-1">
          <h4 className="text-xl sm:text-2xl font-serif font-medium text-white tracking-wide drop-shadow-md">
            {title}
          </h4>
          <p className="text-xs uppercase tracking-luxury text-[#E8C98E] font-medium drop-shadow-sm">
            {subtitle}
          </p>
        </div>
      </div>
    </Link>
  );
};

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [newArrivals, setNewArrivals] = useState<IProduct[]>([]);
  const [bestSellers, setBestSellers] = useState<IProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [newArrivalsRes, bestSellersRes] = await Promise.all([
          productService.getProducts({ limit: 4, sort: '-createdAt' }),
          productService.getProducts({ limit: 8, sort: '-soldCount' }),
        ]);

        const arrivalItems = newArrivalsRes.products || [];
        setNewArrivals(arrivalItems);

        // Explicitly filter out any product IDs already shown in New Arrivals to guarantee 0 duplicates
        const arrivalIdSet = new Set(arrivalItems.map((p) => p._id));
        const filteredBestSellers = (bestSellersRes.products || [])
          .filter((p) => !arrivalIdSet.has(p._id))
          .slice(0, 4);

        setBestSellers(filteredBestSellers);
      } catch (err) {
        console.error('Error fetching home data', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Editorial Section */}
      <section className="relative h-[85vh] min-h-[580px] w-full overflow-hidden bg-dark flex items-center">
        {/* Decoupled Background Slideshow (Transitions every 3.5s) */}
        <HeroBackgroundSlideshow />

        {/* Fixed Stationary Foreground Hero Content (Zero movement on slide change) */}
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white space-y-6 pointer-events-auto">
          <EditorialFadeReveal
            delay={0}
            className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-black/50 backdrop-blur-md rounded-full border border-white/20 text-xs tracking-luxury uppercase font-medium text-gold"
          >
            <Sparkles className="w-3.5 h-3.5 text-gold" />
            <span>Autumn / Winter 2026 Collection</span>
          </EditorialFadeReveal>

          <EditorialHeadingReveal
            text="Architectural Elegance & Modern Tailoring."
            as="h1"
            delay={100}
            highlightWord="Elegance"
            highlightClass="font-serif italic text-[#F3D9A4] font-normal"
            className="text-4xl sm:text-6xl lg:text-7xl font-light tracking-tight max-w-2xl leading-[1.1] text-white drop-shadow-md"
          />

          <EditorialFadeReveal
            delay={260}
            className="max-w-md text-sm sm:text-base text-white/95 drop-shadow-sm font-normal leading-relaxed"
          >
            Discover curated luxury silhouettes crafted from Italian wool blends, organic cottons, and refined leathers. Available across Tashkent stores.
          </EditorialFadeReveal>

          <div className="pt-4 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
            <Link
              to="/catalog"
              className="px-8 py-4 bg-[#FFF8EA] text-[#111111] text-xs uppercase tracking-widest font-semibold hover:bg-gold hover:text-white transition duration-300 text-center flex items-center justify-center space-x-2 shadow-lg"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/about"
              className="px-8 py-4 bg-black/45 text-white border border-white/70 backdrop-blur-sm text-xs uppercase tracking-widest font-medium hover:bg-white/20 transition text-center"
            >
              Visit Our Branches
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Value Propositions Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll direction="up">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y border-[#E8D8BC] bg-[#FFFBF2]/70 rounded-sm text-center">
            <div className="flex flex-col items-center space-y-2 p-2">
              <Truck className="w-6 h-6 text-gold stroke-[1.5]" />
              <h4 className="text-xs uppercase tracking-luxury font-bold text-dark">Fast Regional Delivery</h4>
              <p className="text-[11px] text-subtle">Same-day courier in Tashkent city</p>
            </div>
            <div className="flex flex-col items-center space-y-2 p-2">
              <ShieldCheck className="w-6 h-6 text-gold stroke-[1.5]" />
              <h4 className="text-xs uppercase tracking-luxury font-bold text-dark">100% Authentic Brands</h4>
              <p className="text-[11px] text-subtle">Direct from European fashion houses</p>
            </div>
            <div className="flex flex-col items-center space-y-2 p-2">
              <RefreshCw className="w-6 h-6 text-gold stroke-[1.5]" />
              <h4 className="text-xs uppercase tracking-luxury font-bold text-dark">Store Pickup &amp; Fitting</h4>
              <p className="text-[11px] text-subtle">Reserve online, try in Chilonzor &amp; Yunusobod</p>
            </div>
            <div className="flex flex-col items-center space-y-2 p-2">
              <Sparkles className="w-6 h-6 text-gold stroke-[1.5]" />
              <h4 className="text-xs uppercase tracking-luxury font-bold text-dark">Exclusive Privileges</h4>
              <p className="text-[11px] text-subtle">VIP club discounts &amp; seasonal previews</p>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* 3. Visual Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <RevealOnScroll direction="up">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#E8D8BC] pb-4">
            <div>
              <EditorialFadeReveal delay={0} as="span" className="text-xs uppercase tracking-luxury text-gold font-semibold block">
                Curation
              </EditorialFadeReveal>
              <EditorialHeadingReveal
                text="Shop by Category"
                as="h2"
                delay={100}
                className="text-2xl sm:text-3xl font-light tracking-wide text-dark uppercase mt-1"
              />
            </div>
            <Link
              to="/catalog"
              className="text-xs uppercase tracking-widest text-dark hover:text-gold font-medium mt-3 sm:mt-0 flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </RevealOnScroll>

        {/* Centered & Wide-Spaced 3-Column Grid (MEN, WOMEN, KIDS) */}
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {CURATED_DEPARTMENTS.map((dept, idx) => (
              <DirectionalImageReveal key={dept.name} index={idx}>
                <Link
                  to={dept.link}
                  className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-[#FFF8EA] flex flex-col justify-end p-6 sm:p-7 text-white block h-full shadow-md hover:shadow-xl transition-all duration-500 border border-[#EFE2C8]"
                >
                  <img
                    src={dept.image}
                    alt={dept.alt}
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-700 ease-out"
                  />
                  {/* Bottom overlay gradient making titles and captions 100% crisp and readable */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent transition-opacity duration-300" />

                  <div className="relative z-10 space-y-1.5">
                    <h3 className="text-xl sm:text-2xl font-light tracking-luxury uppercase text-white drop-shadow-md">
                      {dept.name}
                    </h3>
                    <p className="text-xs text-white/80 line-clamp-1 font-light tracking-wide">
                      {dept.subtitle}
                    </p>
                    <span className="text-xs uppercase tracking-widest text-white/90 group-hover:text-gold transition flex items-center space-x-1.5 pt-1 font-medium">
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform duration-300 text-gold" />
                    </span>
                  </div>
                </Link>
              </DirectionalImageReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. New Arrivals Grid (FRESH FROM RUNWAY) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <RevealOnScroll direction="up">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#E8D8BC] pb-4">
            <div>
              <span className="text-xs uppercase tracking-luxury text-gold font-semibold">Fresh From Runway</span>
              <h2 className="text-2xl sm:text-3xl font-light tracking-wide text-dark uppercase mt-1">
                New Arrivals
              </h2>
            </div>
            <Link
              to="/catalog?sort=-createdAt"
              className="text-xs uppercase tracking-widest text-dark hover:text-gold font-medium mt-3 sm:mt-0 flex items-center space-x-1"
            >
              <span>See New Collection</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-3">
                  <div className="aspect-[4/5] bg-[#FFFBF2] rounded-sm" />
                  <div className="h-4 bg-[#FFFBF2] w-3/4" />
                  <div className="h-4 bg-[#FFFBF2] w-1/2" />
                </div>
              ))
            : newArrivals.map((prod, idx) => (
                <DirectionalImageReveal key={prod._id} index={idx}>
                  <ProductCard product={prod} index={idx} />
                </DirectionalImageReveal>
              ))}
        </div>
      </section>

      {/* 3D Rotating Pure Brand Typography Showcase (OUR PARTNER HOUSES) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll direction="up">
          <BrandCarousel3D
            onSelectBrand={(brandName) => {
              if (brandName) {
                navigate(`/catalog?brand=${encodeURIComponent(brandName)}`);
              }
            }}
          />
        </RevealOnScroll>
      </section>

      {/* 5. Editorial Banner: The Art of Dressing */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll direction="up">
          <div className="relative overflow-hidden rounded-sm bg-[#FFFBF2] grid grid-cols-1 lg:grid-cols-2 border border-[#EFE2C8]">
            <div className="p-8 sm:p-14 flex flex-col justify-center space-y-6">
              <EditorialFadeReveal delay={0} as="span" className="text-xs uppercase tracking-luxury text-gold font-bold block">
                Tailoring Excellence
              </EditorialFadeReveal>
              <EditorialHeadingReveal
                text="Every garment reflects precision, durability, and understated distinction."
                as="h3"
                delay={100}
                className="text-3xl sm:text-4xl font-serif font-light text-dark leading-snug"
              />
              <EditorialFadeReveal delay={260} className="text-xs sm:text-sm text-bodyText leading-relaxed">
                From Italian double-breasted overcoats to pure cotton Oxford shirts, our pieces are tailored for individuals who value lasting quality above transient trends.
              </EditorialFadeReveal>
              <div className="pt-2">
                <Link
                  to="/catalog?department=Men"
                  className="inline-flex items-center space-x-2 px-6 py-3 bg-dark text-white hover:bg-gold hover:text-white text-xs uppercase tracking-widest font-semibold transition shadow-sm"
                >
                  <span className="text-white">Shop Men&apos;s Tailoring</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </Link>
              </div>
            </div>
            <EditorialImageParallax
              to="/catalog?department=Men"
              src="https://images.unsplash.com/photo-1544441893-675973e31985?w=1000&auto=format&fit=crop"
              alt="Italian Sartorial Set - Men's Tailoring"
              title="Italian Sartorial Set"
              subtitle="Men's Tailoring"
            />
          </div>
        </RevealOnScroll>
      </section>

      {/* 6. Best Sellers Grid (MOST DESIRED - Guaranteed 0 Duplicate with New Arrivals) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <RevealOnScroll direction="up">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#E8D8BC] pb-4">
            <div>
              <EditorialFadeReveal delay={0} as="span" className="text-xs uppercase tracking-luxury text-gold font-semibold block">
                Most Desired
              </EditorialFadeReveal>
              <EditorialHeadingReveal
                text="Client Favorites & Best Sellers"
                as="h2"
                delay={100}
                className="text-2xl sm:text-3xl font-light tracking-wide text-dark uppercase mt-1"
              />
            </div>
            <Link
              to="/catalog?sort=-soldCount"
              className="text-xs uppercase tracking-widest text-dark hover:text-gold font-medium mt-3 sm:mt-0 flex items-center space-x-1"
            >
              <span>View All Best Sellers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-3">
                  <div className="aspect-[4/5] bg-[#FFFBF2] rounded-sm" />
                  <div className="h-4 bg-[#FFFBF2] w-3/4" />
                  <div className="h-4 bg-[#FFFBF2] w-1/2" />
                </div>
              ))
            : bestSellers.map((prod, idx) => (
                <DirectionalImageReveal key={prod._id} index={idx}>
                  <ProductCard product={prod} index={idx} />
                </DirectionalImageReveal>
              ))}
        </div>
      </section>
    </div>
  );
};
