import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { productService } from '../../api/client';
import { IProduct } from '../../types';
import { formatPrice, handleImageError } from '../../utils/formatters';
import { useSmoothScroll } from '../../context/SmoothScrollContext';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_SEARCHES = [
  'Oxford Shirt',
  'Chelsea Boots',
  'Puffer Jacket',
  'Nike Sneakers',
  'Wrap Dress',
];

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [mounted, setMounted] = useState(isOpen);
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<IProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { pause, resume } = useSmoothScroll();

  // Entrance and exit animation handler
  useEffect(() => {
    if (isOpen) {
      pause();
      setMounted(true);
      const r1 = requestAnimationFrame(() => {
        const r2 = requestAnimationFrame(() => {
          setVisible(true);
        });
        return () => cancelAnimationFrame(r2);
      });
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => {
        cancelAnimationFrame(r1);
        clearTimeout(timer);
      };
    } else {
      resume();
      setVisible(false);
      const timer = setTimeout(() => {
        setMounted(false);
        setQuery('');
        setResults([]);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Handle ESC key listener
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSmoothClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Live search debounce
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const { products } = await productService.getProducts({ search: query.trim(), limit: 8 });
        setResults(products);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSmoothClose = () => {
    setVisible(false);
    setTimeout(() => {
      onClose();
    }, 280);
  };

  const handleSelectProduct = (slug: string) => {
    navigate(`/product/${slug}`);
    handleSmoothClose();
  };

  const handleViewAll = () => {
    if (!query.trim()) return;
    navigate(`/catalog?search=${encodeURIComponent(query.trim())}`);
    handleSmoothClose();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleViewAll();
    }
  };

  const handleTagClick = (tag: string) => {
    setQuery(tag);
    inputRef.current?.focus();
  };

  if (!mounted) return null;

  const previewResults = results.slice(0, 4);

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={handleSmoothClose}
      className={`fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 px-4 bg-black/45 backdrop-blur-md transition-opacity duration-300 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className={`max-w-2xl w-full mx-4 rounded-2xl bg-[#FFFBF2]/98 backdrop-blur-xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] border border-[#EFE2C8] p-6 transition-all duration-300 ease-out transform ${
          visible ? 'translate-y-0 opacity-100 scale-100' : '-translate-y-6 opacity-0 scale-95'
        }`}
      >
        {/* Input Row */}
        <div className="flex items-center pb-4 border-b border-[#EFE2C8]">
          <Search className="w-5 h-5 text-[#C5A46D] mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search fashion products, shirts, coats, brands..."
            className="w-full text-lg font-light tracking-wide text-[#111111] placeholder:text-neutral-400 focus:outline-none bg-transparent"
          />

          {isLoading ? (
            <Loader2 className="w-4 h-4 text-[#C5A46D] animate-spin shrink-0 mr-3" />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1 rounded-full text-neutral-400 hover:text-[#111111] hover:bg-[#FFEFD2] transition mr-2 shrink-0"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleSmoothClose}
            className="px-2.5 py-1 text-[11px] font-medium tracking-widest uppercase rounded-md bg-[#FFF8EA] text-subtle hover:bg-[#FFEFD2] border border-[#EFE2C8] transition shrink-0"
          >
            Esc
          </button>
        </div>

        {/* Content Body */}
        <div className="pt-4 max-h-[60vh] overflow-y-auto" data-lenis-prevent>
          {isLoading && previewResults.length === 0 ? (
            <div className="space-y-3 py-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center p-2 rounded-xl animate-pulse space-x-3">
                  <div className="w-12 h-14 bg-neutral-200 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-neutral-200 rounded w-1/4" />
                    <div className="h-4 bg-neutral-200 rounded w-3/4" />
                    <div className="h-3 bg-neutral-200 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : query && previewResults.length > 0 ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-2 pb-1 text-xs uppercase tracking-luxury font-semibold text-[#C5A46D]">
                <span>Matching Styles ({results.length})</span>
                <span className="text-[11px] font-normal text-neutral-400 normal-case">
                  Press Enter to view all
                </span>
              </div>

              <div className="space-y-1.5">
                {previewResults.map((product) => (
                  <div
                    key={product._id}
                    onClick={() => handleSelectProduct(product.slug)}
                    className="flex items-center p-2 hover:bg-[#FFEFD2]/60 rounded-xl transition cursor-pointer group border border-transparent hover:border-[#EFE2C8]"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      onError={handleImageError}
                      className="w-12 h-14 object-cover rounded-lg mr-3.5 border border-[#EFE2C8] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] uppercase tracking-luxury text-[#C5A46D] font-semibold truncate">
                        {product.brand}
                      </div>
                      <div className="text-sm font-medium text-[#111111] truncate group-hover:text-[#C5A46D] transition">
                        {product.name}
                      </div>
                      <div className="text-xs font-semibold text-[#111111] mt-0.5">
                        {formatPrice(product.discountPrice || product.price)}
                        {product.discountPrice && product.discountPrice < product.price && (
                          <span className="text-[11px] text-neutral-400 line-through ml-2 font-normal">
                            {formatPrice(product.price)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 group-hover:text-[#111111] group-hover:bg-[#FFEFD2] transition shrink-0 ml-2">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleViewAll}
                className="w-full mt-3 py-2.5 px-4 rounded-xl text-xs uppercase tracking-luxury font-semibold text-[#111111] bg-[#FFF8EA] hover:bg-dark hover:text-white border border-[#EFE2C8] transition flex items-center justify-center space-x-2 group"
              >
                <span>View all {results.length} results</span>
                <ArrowRight className="w-3.5 h-3.5 transition transform group-hover:translate-x-1" />
              </button>
            </div>
          ) : query ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-[#111111] font-medium">
                No products found matching &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-neutral-400">
                Try searching for broader terms or explore popular categories below.
              </p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/catalog');
                    handleSmoothClose();
                  }}
                  className="px-4 py-2 text-xs font-semibold uppercase tracking-luxury bg-[#111111] text-white rounded-lg hover:bg-neutral-800 transition"
                >
                  Browse Full Catalog
                </button>
              </div>
            </div>
          ) : (
            <div className="py-2 space-y-3">
              <div className="flex items-center space-x-2 text-xs uppercase tracking-luxury font-semibold text-neutral-400">
                <Sparkles className="w-3.5 h-3.5 text-[#C5A46D]" />
                <span>Popular Searches</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {POPULAR_SEARCHES.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleTagClick(tag)}
                    className="px-3.5 py-1.5 rounded-full text-xs bg-[#FFF8EA] text-[#333333] border border-[#EFE2C8] hover:border-[#C5A46D] hover:bg-[#111111] hover:text-white transition-all duration-200 cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
