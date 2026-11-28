import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  X,
  Check,
  Tag,
  ChevronDown,
} from 'lucide-react';
import { productService, categoryService } from '../api/client';
import { IProduct, ICategory } from '../types';
import { ProductCard } from '../components/product/ProductCard';
import { RevealOnScroll } from '../components/common/RevealOnScroll';
import { DirectionalImageReveal } from '../components/common/DirectionalImageReveal';
import {
  EditorialHeadingReveal,
  EditorialFadeReveal,
} from '../components/common/EditorialTextReveal';

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<IProduct[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  const sortOptions = [
    { label: 'Newest Arrivals', value: '-createdAt' },
    { label: 'Price: Low to High', value: 'price' },
    { label: 'Price: High to Low', value: '-price' },
    { label: 'Best Selling', value: '-soldCount' },
    { label: 'Top Rated', value: '-rating' },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Read URL query params
  const selectedDepartment = searchParams.get('department') || searchParams.get('gender') || '';
  const selectedCategory = searchParams.get('category') || '';
  const selectedSeason = searchParams.get('season') || '';
  const selectedBrand = searchParams.get('brand') || '';
  const selectedColor = searchParams.get('color') || '';
  const selectedSize = searchParams.get('size') || '';
  const selectedSort = searchParams.get('sort') || '-createdAt';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const onSaleOnly = searchParams.get('onSaleOnly') === 'true';
  const searchQuery = searchParams.get('search') || '';

  const getPageTitle = () => {
    if (selectedDepartment) {
      const lower = selectedDepartment.toLowerCase();
      if (lower === 'men') return "Men's Collection";
      if (lower === 'women') return "Women's Collection";
      if (lower === 'kids') return "Kids' Collection";
      return `${selectedDepartment}'s Collection`;
    }
    if (selectedBrand) {
      return `${selectedBrand} Collection`;
    }
    return 'All Products';
  };

  useEffect(() => {
    categoryService.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchCatalog = async () => {
      setIsLoading(true);
      try {
        const params: any = {
          sort: selectedSort,
          category: selectedCategory || undefined,
          gender: selectedDepartment ? selectedDepartment.toLowerCase() : undefined,
          season: selectedSeason || undefined,
          brand: selectedBrand || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          search: searchQuery || undefined,
          limit: 100,
        };

        const res = await productService.getProducts(params);
        let list = res.products;

        if (onSaleOnly) {
          list = list.filter((p) => p.discountPrice && p.discountPrice < p.price);
        }

        if (selectedColor) {
          list = list.filter((p) =>
            p.variants.some((v) => v.color.toLowerCase() === selectedColor.toLowerCase())
          );
        }

        if (selectedSize) {
          list = list.filter((p) =>
            p.variants.some((v) => v.size.toLowerCase() === selectedSize.toLowerCase())
          );
        }

        setProducts(list);
      } catch (err) {
        console.error('Catalog fetch error', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCatalog();
  }, [
    selectedCategory,
    selectedDepartment,
    selectedSeason,
    selectedBrand,
    selectedColor,
    selectedSize,
    selectedSort,
    minPrice,
    maxPrice,
    onSaleOnly,
    searchQuery,
  ]);

  const updateFilter = (key: string, value: string | null) => {
    const nextParams = new URLSearchParams(searchParams);
    if (!value) {
      nextParams.delete(key);
      if (key === 'department') nextParams.delete('gender');
      if (key === 'gender') nextParams.delete('department');
    } else {
      nextParams.set(key, value);
    }
    setSearchParams(nextParams);
  };

  const removeFilter = (key: string) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete(key);
    if (key === 'department') nextParams.delete('gender');
    if (key === 'gender') nextParams.delete('department');
    setSearchParams(nextParams);
  };

  const resetAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters = Boolean(
    selectedCategory ||
      selectedDepartment ||
      selectedSeason ||
      selectedBrand ||
      selectedColor ||
      selectedSize ||
      minPrice ||
      maxPrice ||
      onSaleOnly ||
      searchQuery
  );

  const getCategoryName = (slug: string) => {
    const found = categories.find((c) => c.slug === slug);
    return found ? found.name : slug;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header with elevated stacking context */}
      <div className="relative z-30">
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#E8D8BC] pb-6 space-y-4 md:space-y-0">
          <div>
            <EditorialFadeReveal delay={0} as="span" className="text-xs uppercase tracking-luxury text-gold font-semibold block">
              Store Catalog
            </EditorialFadeReveal>
            <EditorialHeadingReveal
              text={getPageTitle()}
              as="h1"
              delay={100}
              className="text-3xl sm:text-4xl font-light tracking-wide text-dark uppercase mt-1"
            />
            <p className="text-xs text-subtle mt-1">Showing {products.length} fashion items in stock</p>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center">
            {/* Custom Pill-Shaped Sort Dropdown */}
            <div className="relative z-50" ref={sortRef}>
              <button
                type="button"
                onClick={() => setIsSortOpen((prev) => !prev)}
                className="px-5 py-2.5 rounded-full border border-[#D8C6A5] bg-[#FFFBF2] hover:border-[#C5A46D] shadow-sm transition-all duration-200 flex items-center space-x-2 text-xs uppercase tracking-wider font-medium text-dark focus:outline-none cursor-pointer"
                aria-expanded={isSortOpen}
                aria-haspopup="listbox"
              >
                <span className="text-subtle font-normal hidden sm:inline">SORT BY:</span>
                <span className="font-semibold text-dark">
                  {sortOptions.find((opt) => opt.value === selectedSort)?.label || 'Sort'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-gold transition-transform duration-200 ${
                    isSortOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isSortOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E6D7BC] bg-[#FFFBF2] shadow-2xl py-1.5 z-50 transition-all duration-200"
                >
                  {sortOptions.map((option) => {
                    const isSelected = selectedSort === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          updateFilter('sort', option.value);
                          setIsSortOpen(false);
                        }}
                        className={`w-[calc(100%-12px)] mx-1.5 px-4 py-2 text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-between text-left cursor-pointer ${
                          isSelected
                            ? 'bg-[#FFEFD2] text-dark font-semibold'
                            : 'text-dark/80 hover:bg-[#FFEFD2] hover:text-dark'
                        }`}
                      >
                        <span>{option.label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-gold" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Main Product Grid Area */}
      <main className="w-full space-y-6 relative z-10">
        {/* Active Filter Chips Bar */}
        {hasActiveFilters && (
          <div className="p-3 bg-[#FFFBF2] rounded-xl border border-[#EFE2C8] flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-luxury font-bold text-neutral-400 mr-1 flex items-center space-x-1">
              <Tag className="w-3 h-3 text-gold" />
              <span>Active:</span>
            </span>

            {searchQuery && (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs bg-[#FFF8EA] text-dark border border-[#EFE2C8] shadow-2xs">
                <span className="text-[10px] uppercase text-neutral-400">Search:</span>
                <span className="font-semibold">&ldquo;{searchQuery}&rdquo;</span>
                <button
                  onClick={() => removeFilter('search')}
                  className="p-0.5 hover:text-red-600 transition"
                  title="Remove search filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedDepartment && (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs bg-[#FFF8EA] text-dark border border-[#EFE2C8] shadow-2xs">
                <span className="text-[10px] uppercase text-neutral-400">Department:</span>
                <span className="font-semibold capitalize">{selectedDepartment}</span>
                <button
                  onClick={() => removeFilter('department')}
                  className="p-0.5 hover:text-red-600 transition"
                  title="Remove department filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedBrand && (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs bg-[#FFF8EA] text-dark border border-[#EFE2C8] shadow-2xs">
                <span className="text-[10px] uppercase text-neutral-400">Brand:</span>
                <span className="font-semibold text-gold">{selectedBrand}</span>
                <button
                  onClick={() => removeFilter('brand')}
                  className="p-0.5 hover:text-red-600 transition"
                  title="Remove brand filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs text-gold hover:underline font-semibold ml-auto pl-2"
            >
              Clear All
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse space-y-2.5 p-3 rounded-sm border border-[#EFE2C8] bg-[#FFFBF2]">
                <div className="aspect-[4/5] bg-[#FFF8EA] rounded-xs" />
                <div className="h-3.5 bg-[#FFF8EA] w-3/4 rounded-xs" />
                <div className="h-3 bg-[#FFF8EA] w-1/2 rounded-xs" />
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((p, idx) => (
              <DirectionalImageReveal key={p._id} index={idx}>
                <ProductCard product={p} index={idx} />
              </DirectionalImageReveal>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center border border-dashed border-[#EFE2C8] rounded-sm flex flex-col items-center bg-[#FFFBF2]">
            <span className="text-gold text-2xl mb-2">✦</span>
            <h3 className="text-lg font-semibold text-dark mb-1">No products match your criteria</h3>
            <p className="text-xs text-subtle mb-6 max-w-sm">
              Try clearing selected filters or searching for another fashion item or brand.
            </p>
            <button
              onClick={resetAllFilters}
              className="px-6 py-3 bg-dark text-white text-xs uppercase tracking-luxury font-medium hover:bg-gold transition"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
