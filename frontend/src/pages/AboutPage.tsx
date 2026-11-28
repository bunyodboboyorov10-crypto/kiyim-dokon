import React from 'react';
import { Link } from 'react-router-dom';
import {
  Store,
  ShieldCheck,
  Award,
  Users,
  MapPin,
  Clock,
  Phone,
  Sparkles,
  Truck,
  RotateCcw,
  Layers,
  ArrowRight,
  CheckCircle2,
  Scissors,
} from 'lucide-react';
import { RevealOnScroll } from '../components/common/RevealOnScroll';
import { handleImageError } from '../utils/formatters';
import { DirectionalImageReveal } from '../components/common/DirectionalImageReveal';
import {
  EditorialHeadingReveal,
  EditorialFadeReveal,
} from '../components/common/EditorialTextReveal';

export const AboutPage: React.FC = () => {
  const brandPartners = [
    'Massimo Dutti',
    'Zara',
    'Mango',
    'COS',
    'Nike',
    "Levi's",
    'Ray-Ban',
    'Céline Paris',
    'Loro Piana',
    'Tissot',
  ];

  const metrics = [
    {
      value: '2',
      label: 'Flagship Boutiques',
      subtext: 'Chilonzor & Yunusobod hubs in Tashkent',
      icon: Store,
    },
    {
      value: '500+',
      label: 'Curated Designer Pieces',
      subtext: 'Carefully curated seasonal collections',
      icon: Award,
    },
    {
      value: '100%',
      label: 'Authentic Guaranteed',
      subtext: 'Direct European & certified official sourcing',
      icon: ShieldCheck,
    },
    {
      value: '2-Hour',
      label: 'Express Delivery',
      subtext: 'Across all districts of Tashkent city',
      icon: Truck,
    },
  ];

  const features = [
    {
      icon: Sparkles,
      title: 'Personal Styling Consultations',
      desc: 'Our resident stylists provide bespoke silhouette curation, color harmonies, and wardrobe building tailored to your personal aesthetic.',
    },
    {
      icon: RotateCcw,
      title: 'Easy 14-Day Returns & Exchanges',
      desc: 'Enjoy effortless returns and size swaps at any of our Tashkent flagship boutiques or through our white-glove doorstep courier.',
    },
    {
      icon: Layers,
      title: 'Real-Time Branch Stock Sync',
      desc: 'Seamlessly track live in-store stock across Chilonzor and Yunusobod so you can reserve atomically before stepping into the store.',
    },
    {
      icon: Scissors,
      title: 'Complimentary Master Tailoring',
      desc: 'Fine-tuned hem adjustments, trouser tapers, and sleeve refinements handled by master craftsmen for an impeccable bespoke fit.',
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* 1. EDITORIAL HERO BANNER */}
      <section className="relative overflow-hidden bg-dark text-white">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&auto=format&fit=crop"
            alt="STYLESTORE Luxury Flagship Boutique Interior"
            onError={handleImageError}
            className="w-full h-full object-cover opacity-35 filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/70 to-dark/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-36">
          <RevealOnScroll direction="up">
            <div className="max-w-3xl space-y-6">
              <EditorialFadeReveal
                delay={0}
                className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#FFFBF2]/10 backdrop-blur-md border border-gold/40 text-gold text-xs font-semibold tracking-luxury uppercase"
              >
                <Sparkles className="w-3.5 h-3.5 text-gold" />
                <span>Crafting Timeless Style in Tashkent</span>
              </EditorialFadeReveal>
              <EditorialHeadingReveal
                text="Architectural Elegance, Authentic Heritage."
                as="h1"
                delay={100}
                highlightWord="Heritage"
                highlightClass="font-serif italic text-[#E8C98E] font-normal"
                className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight uppercase leading-[1.15] text-white drop-shadow-md"
              />
              <EditorialFadeReveal
                delay={260}
                className="text-sm sm:text-base text-white/80 leading-relaxed font-light max-w-2xl"
              >
                STYLESTORE is Tashkent&apos;s premier multi-brand luxury sanctuary. We bridge European haute couture and everyday sartorial precision with a modern, real-time physical store network designed for the discerning individual.
              </EditorialFadeReveal>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  to="/catalog"
                  className="inline-flex items-center space-x-2 px-7 py-3.5 bg-gold hover:bg-[#B3935B] text-dark font-semibold text-xs uppercase tracking-luxury transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#boutiques"
                  className="inline-flex items-center space-x-2 px-7 py-3.5 border border-[#FFF8EA]/30 hover:border-gold text-white hover:text-gold text-xs uppercase tracking-luxury transition-all duration-300 backdrop-blur-xs"
                >
                  <span>Visit Our Boutiques</span>
                </a>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* 2. BRAND STORY & PHILOSOPHY (2-Column Split) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <RevealOnScroll direction="up">
              <span className="text-xs uppercase tracking-luxury text-gold font-bold">Curated Provenance</span>
              <h2 className="text-3xl sm:text-4xl font-light text-dark tracking-wide uppercase mt-1">
                The Philosophy of Refined Wardrobes
              </h2>
            </RevealOnScroll>

            <RevealOnScroll direction="up" delay={100}>
              <div className="space-y-4 text-xs sm:text-sm text-bodyText leading-relaxed">
                <p>
                  Founded in Tashkent, STYLESTORE emerged from a single fundamental belief: that genuine luxury is not defined by ephemeral hype, but by architectural cut, tactile authenticity, and durable materials that age gracefully over decades.
                </p>
                <p>
                  Every garment on our racks is handpicked directly from authorized European distributors. We specialize in contemporary luxury and high-street icons — bringing together the understated quiet luxury of <strong className="text-dark font-medium">Massimo Dutti</strong>, modern Scandinavian simplicity from <strong className="text-dark font-medium">COS</strong>, urban denim craftsmanship from <strong className="text-dark font-medium">Levi&apos;s</strong>, alongside staple silhouettes from <strong className="text-dark font-medium">Zara</strong> and <strong className="text-dark font-medium">Mango</strong>.
                </p>
                <p>
                  From pure Italian wool coats and Peruvian Pima cotton shirts to virgin cashmere knitwear, every texture is inspected by hand to guarantee that what touches your skin exceeds global sartorial standards.
                </p>
              </div>
            </RevealOnScroll>

            {/* Brand Partners Showcase */}
            <RevealOnScroll direction="up" delay={200}>
              <div className="pt-2">
                <h4 className="text-xs uppercase tracking-wider text-subtle font-semibold mb-3">
                  Curated European &amp; International Labels:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {brandPartners.map((brand) => (
                    <span
                      key={brand}
                      className="px-3 py-1.5 rounded-full text-[11px] font-medium uppercase tracking-wider bg-[#FFFBF2] border border-[#E8D8BC] text-dark shadow-2xs"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
            </RevealOnScroll>
          </div>

          <div className="lg:col-span-6">
            <DirectionalImageReveal index={0}>
              <div className="relative">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#FFF8EA] shadow-xl border border-[#E8D8BC]">
                  <img
                    src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&auto=format&fit=crop"
                    alt="STYLESTORE Lookbook & Editorial Styling"
                    onError={handleImageError}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>
                <div className="absolute -bottom-6 -left-6 bg-[#FFFBF2] p-5 rounded-2xl border border-[#E8D8BC] shadow-lg max-w-xs hidden sm:block">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-[#FFEFD2] flex items-center justify-center text-gold">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-dark">Certified Authenticity</div>
                      <div className="text-[11px] text-subtle mt-0.5">100% Genuine Designer Imports</div>
                    </div>
                  </div>
                </div>
              </div>
            </DirectionalImageReveal>
          </div>
        </section>

        {/* 3. KEY STORE METRICS BAR (4 Luxury Stat Cards) */}
        <section>
          <RevealOnScroll direction="up">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {metrics.map((m, idx) => {
                const IconComponent = m.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl border border-[#E8D8BC] bg-[#FFFBF2] shadow-xs hover:border-[#C5A46D] transition-all duration-300 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-3xl sm:text-4xl font-bold font-mono text-gold tracking-tight">
                        {m.value}
                      </span>
                      <div className="w-9 h-9 rounded-full bg-[#FFEFD2] flex items-center justify-center text-gold">
                        <IconComponent className="w-4 h-4" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-dark uppercase tracking-wider">{m.label}</h3>
                      <p className="text-[11px] text-subtle mt-1 leading-snug">{m.subtext}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </RevealOnScroll>
        </section>

        {/* 4. OUR FLAGSHIP BOUTIQUES & ATMOSPHERE */}
        <section id="boutiques" className="space-y-10 scroll-mt-24">
          <RevealOnScroll direction="up">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs uppercase tracking-luxury text-gold font-bold">Physical Presence</span>
              <h2 className="text-3xl sm:text-4xl font-light text-dark uppercase tracking-wide">
                Our Flagship Boutiques
              </h2>
              <p className="text-xs sm:text-sm text-subtle">
                Experience tactile luxury, complimentary fitting consultations, and real-time click &amp; collect in Tashkent.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Chilonzor Branch */}
            <DirectionalImageReveal index={1}>
              <div className="rounded-2xl border border-[#E8D8BC] bg-[#FFFBF2] overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full">
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#FFF8EA]">
                  <img
                    src="https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=900&auto=format&fit=crop"
                    alt="Chilonzor Flagship Store"
                    onError={handleImageError}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>
                <div className="p-6 sm:p-7 space-y-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-luxury font-semibold text-gold bg-[#FFEFD2] px-2.5 py-1 rounded-full">
                        Flagship Boutique
                      </span>
                      <span className="text-xs text-subtle font-mono">EST. 2024</span>
                    </div>
                    <h3 className="text-xl font-light uppercase tracking-wide text-dark">
                      Chilonzor Flagship Store
                    </h3>
                    <p className="text-xs text-bodyText leading-relaxed">
                      Our signature architectural showroom showcasing complete seasonal outerwear, premium footwear, and leather accessories. Features a private consultation lounge and dedicated pickup counter.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EFE2C8] space-y-2.5 text-xs text-subtle">
                    <div className="flex items-start space-x-2.5">
                      <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                      <span>Chilonzor 9-kvartal, Tashkent, Uzbekistan</span>
                    </div>
                    <div className="flex items-center space-x-2.5">
                      <Clock className="w-4 h-4 text-gold shrink-0" />
                      <span>Open daily: 09:00 – 22:00</span>
                    </div>
                    <div className="flex items-center space-x-2.5">
                      <Phone className="w-4 h-4 text-gold shrink-0" />
                      <span>+998 71 200 11 22</span>
                    </div>
                    <div className="flex items-center space-x-2 text-[11px] text-dark font-medium pt-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-gold shrink-0" />
                      <span>Personal styling &amp; express click-and-collect available</span>
                    </div>
                  </div>
                </div>
              </div>
            </DirectionalImageReveal>

            {/* Yunusobod Branch */}
            <DirectionalImageReveal index={2}>
              <div className="rounded-2xl border border-[#E8D8BC] bg-[#FFFBF2] overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full">
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#FFF8EA]">
                  <img
                    src="https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=900&auto=format&fit=crop"
                    alt="Yunusobod Boutique & Fashion Hub"
                    onError={handleImageError}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>
                <div className="p-6 sm:p-7 space-y-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-luxury font-semibold text-gold bg-[#FFEFD2] px-2.5 py-1 rounded-full">
                        Fashion Hub &amp; VIP Lounge
                      </span>
                      <span className="text-xs text-subtle font-mono">EST. 2025</span>
                    </div>
                    <h3 className="text-xl font-light uppercase tracking-wide text-dark">
                      Yunusobod Boutique
                    </h3>
                    <p className="text-xs text-bodyText leading-relaxed">
                      Located in prime Yunusobod, this contemporary boutique houses our women&apos;s high-fashion curation, denim atelier, and spacious VIP fitting suites with dedicated lighting.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EFE2C8] space-y-2.5 text-xs text-subtle">
                    <div className="flex items-start space-x-2.5">
                      <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                      <span>Yunusobod 4-mavze, Amir Temur ko&apos;chasi, Tashkent</span>
                    </div>
                    <div className="flex items-center space-x-2.5">
                      <Clock className="w-4 h-4 text-gold shrink-0" />
                      <span>Open daily: 09:00 – 22:00</span>
                    </div>
                    <div className="flex items-center space-x-2.5">
                      <Phone className="w-4 h-4 text-gold shrink-0" />
                      <span>+998 71 200 33 44</span>
                    </div>
                    <div className="flex items-center space-x-2 text-[11px] text-dark font-medium pt-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-gold shrink-0" />
                      <span>VIP fitting rooms &amp; bespoke master tailoring services</span>
                    </div>
                  </div>
                </div>
              </div>
            </DirectionalImageReveal>
          </div>
        </section>

        {/* 5. WHY SHOP WITH STYLESTORE & CTA */}
        <section className="space-y-12">
          <RevealOnScroll direction="up">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <EditorialFadeReveal delay={0} as="span" className="text-xs uppercase tracking-luxury text-gold font-bold block">
                The STYLESTORE Standard
              </EditorialFadeReveal>
              <EditorialHeadingReveal
                text="Why Discerning Shoppers Choose Us"
                as="h2"
                delay={100}
                className="text-3xl sm:text-4xl font-light text-dark uppercase tracking-wide"
              />
            </div>
          </RevealOnScroll>

          <RevealOnScroll direction="up" delay={80}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((f, idx) => {
                const IconComp = f.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl border border-[#E8D8BC] bg-[#FFFBF2] space-y-3 hover:border-gold transition-colors duration-200"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#FFEFD2] flex items-center justify-center text-gold">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-dark">{f.title}</h3>
                    <p className="text-xs text-subtle leading-relaxed">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </RevealOnScroll>

          {/* CTA Banner */}
          <RevealOnScroll direction="up" delay={140}>
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-dark via-[#1a1814] to-dark py-12 px-6 sm:px-12 text-center text-white border border-gold/30 shadow-2xl">
              <div className="max-w-2xl mx-auto space-y-4">
                <span className="text-xs uppercase tracking-luxury text-gold font-bold">Elevate Your Presence</span>
                <h3 className="text-3xl sm:text-4xl font-light uppercase tracking-tight text-white">
                  Experience The New Standard of Fashion
                </h3>
                <p className="text-xs sm:text-sm text-white/70 font-light leading-relaxed">
                  Discover curated seasonal releases from Massimo Dutti, COS, Zara, and leading European fashion houses. Available online with 2-hour Tashkent express delivery or in our flagship boutiques.
                </p>
              </div>
            </div>
          </RevealOnScroll>
        </section>
      </div>
    </div>
  );
};
