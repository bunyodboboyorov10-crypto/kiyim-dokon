import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, ArrowRight, Trash2, Sparkles, ExternalLink } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { productService, customerService } from '../api/client';
import { IProduct } from '../types';
import { formatPrice, handleImageError } from '../utils/formatters';
import { DirectionalImageReveal } from '../components/common/DirectionalImageReveal';

export const FavoritesPage: React.FC = () => {
  const { favorites, toggleFavorite } = useFavorites();
  const { addToCart, setIsCartOpen } = useCart();
  const [favoriteProducts, setFavoriteProducts] = useState<IProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchFavorites = async () => {
      if (favorites.length === 0) {
        setFavoriteProducts([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        // Try fetching via customerService (if user is logged in)
        const serverFavs = await customerService.getFavorites();
        if (serverFavs && serverFavs.length > 0) {
          if (isMounted) {
            setFavoriteProducts(serverFavs);
            setIsLoading(false);
            return;
          }
        }

        // Fallback: fetch products by catalog IDs
        const { products } = await productService.getProducts({ limit: 100 });
        const matched = products.filter((p) => favorites.includes(p._id));
        if (isMounted) {
          setFavoriteProducts(matched);
        }
      } catch (err) {
        console.error('Error fetching favorites', err);
        // Local fallback: search by id from mock or catalog
        try {
          const { products } = await productService.getProducts({ limit: 100 });
          const matched = products.filter((p) => favorites.includes(p._id));
          if (isMounted) setFavoriteProducts(matched);
        } catch {
          if (isMounted) setFavoriteProducts([]);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchFavorites();

    return () => {
      isMounted = false;
    };
  }, [favorites]);

  const handleRemove = async (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleFavorite(productId);
    setFavoriteProducts((prev) => prev.filter((p) => p._id !== productId));
  };

  const handleMoveToCart = (e: React.MouseEvent, product: IProduct) => {
    e.preventDefault();
    e.stopPropagation();

    const variant = product.variants[0] || { color: 'Standard', size: 'M' };
    addToCart({
      productId: product._id,
      productName: product.name,
      slug: product.slug,
      image: product.images[0],
      brand: product.brand,
      color: variant.color,
      size: variant.size,
      quantity: 1,
      unitPrice: product.discountPrice || product.price,
      originalPrice: product.price,
      branchId: 'branch-chilonzor',
      branchName: 'Chilonzor Branch',
      maxStock: 25,
    });
    setIsCartOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#E8D8BC] pb-6 space-y-4 sm:space-y-0">
        <div>
          <div className="flex items-center space-x-2 text-xs uppercase tracking-luxury text-gold font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Curated Wishlist</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-dark uppercase mt-1">
            Saved Favorites
          </h1>
          <p className="text-xs text-subtle mt-1">
            {favoriteProducts.length} {favoriteProducts.length === 1 ? 'item' : 'items'} saved in your personal collection
          </p>
        </div>

        {favoriteProducts.length > 0 && (
          <Link
            to="/catalog"
            className="text-xs uppercase tracking-widest text-dark hover:text-gold font-medium flex items-center space-x-1.5 transition"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* Main Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="aspect-[3/4] bg-[#FFFBF2] rounded-sm" />
              <div className="h-3 bg-[#FFFBF2] rounded w-1/3" />
              <div className="h-4 bg-[#FFFBF2] rounded w-3/4" />
              <div className="h-4 bg-[#FFFBF2] rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : favoriteProducts.length === 0 ? (
        /* Empty State */
        <div className="text-center py-20 px-4 space-y-5 max-w-md mx-auto">
          <div className="w-20 h-20 rounded-full bg-[#FFFBF2] border border-[#EFE2C8] mx-auto flex items-center justify-center text-gold">
            <Heart className="w-9 h-9 stroke-[1.2]" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-light text-dark uppercase tracking-wide">
              Your Wishlist is Empty
            </h3>
            <p className="text-xs text-subtle leading-relaxed">
              Save items that inspire you while browsing our luxury catalog to revisit, compare, or purchase anytime.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/catalog"
              className="inline-flex items-center space-x-2 px-8 py-3.5 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow-sm"
            >
              <span>Explore Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        /* Products Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favoriteProducts.map((product, idx) => {
            const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.price);
            const discountPercent = hasDiscount
              ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
              : 0;

            const sizes = Array.from(new Set(product.variants?.map((v) => v.size) || []));
            const colors = Array.from(new Set(product.variants?.map((v) => v.color) || []));

            return (
              <DirectionalImageReveal key={product._id} index={idx}>
                <div
                  onClick={() => navigate(`/product/${product.slug}`)}
                  className="group relative bg-[#FFFBF2] border border-[#EFE2C8] rounded-sm overflow-hidden flex flex-col justify-between hover:shadow-xl hover:border-gold/40 transition-all duration-300 cursor-pointer h-full"
                >
                {/* Image Section */}
                <div className="relative aspect-[3/4] overflow-hidden bg-[#FFF8EA]">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    onError={handleImageError}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />

                  {/* Discount Badge */}
                  {hasDiscount && (
                    <span className="absolute top-3 left-3 px-2 py-1 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-xs shadow-sm">
                      -{discountPercent}%
                    </span>
                  )}

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={(e) => handleRemove(e, product._id)}
                    title="Remove from favorites"
                    className="absolute top-3 right-3 p-2 rounded-full bg-[#FFFBF2]/90 border border-[#EFE2C8] backdrop-blur-sm text-gold hover:bg-red-50 hover:text-red-600 transition shadow-sm"
                  >
                    <Heart className="w-4 h-4 fill-gold hover:fill-red-600 transition" />
                  </button>
                </div>

                {/* Content Section */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-luxury text-gold font-bold">
                      {product.brand}
                    </div>
                    <h3 className="text-sm font-medium text-dark line-clamp-1 group-hover:text-gold transition mt-0.5">
                      {product.name}
                    </h3>

                    {/* Price */}
                    <div className="flex items-baseline space-x-2 mt-1.5">
                      <span className="text-sm font-bold text-dark">
                        {formatPrice(product.discountPrice || product.price)}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-subtle line-through font-normal">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </div>

                    {/* Available Sizes & Colors preview */}
                    <div className="pt-2 flex flex-wrap gap-1">
                      {sizes.slice(0, 4).map((s) => (
                        <span
                          key={s}
                          className="px-1.5 py-0.5 text-[9px] bg-[#FFF8EA] text-subtle border border-[#EFE2C8] rounded uppercase font-medium"
                        >
                          {s}
                        </span>
                      ))}
                      {sizes.length > 4 && (
                        <span className="px-1 text-[9px] text-neutral-400">+{sizes.length - 4}</span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-[#EFE2C8] flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={(e) => handleMoveToCart(e, product)}
                      className="flex-1 py-2 px-3 bg-dark text-white text-xs uppercase tracking-luxury font-medium hover:bg-gold transition flex items-center justify-center space-x-1.5 shadow-sm"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Move to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/product/${product.slug}`);
                      }}
                      className="p-2 border border-[#EFE2C8] bg-[#FFF8EA] text-subtle hover:text-dark hover:border-dark transition rounded-xs"
                      title="View details"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </DirectionalImageReveal>
            );
          })}
        </div>
      )}
    </div>
  );
};
