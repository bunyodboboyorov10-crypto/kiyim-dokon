import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingBag } from 'lucide-react';
import { IProduct } from '../../types';
import { formatPrice, handleImageError } from '../../utils/formatters';
import { useFavorites } from '../../context/FavoritesContext';
import { useCart } from '../../context/CartContext';
import { AnimatedPrice } from '../common/AnimatedPrice';

interface ProductCardProps {
  product: IProduct;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const [isHovered, setIsHovered] = useState(false);

  const favorited = isFavorite(product._id);
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;

  const currentImage =
    isHovered && product.images.length > 1 ? product.images[1] : product.images[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Default to first variant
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
      maxStock: 20,
    });
  };

  return (
    <div
      className="group relative flex flex-col bg-[#FFFBF2] p-3 rounded-sm border border-[#EFE2C8] hover:border-[#E8D8BC] transition-colors shadow-xs"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Frame (Compact aspect-[4/5]) */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#FFF8EA] rounded-xs">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={currentImage}
            alt={product.name}
            onError={handleImageError}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col space-y-1 pointer-events-none">
          {hasDiscount && (
            <span className="bg-gold text-white text-[9px] font-bold px-1.5 py-0.5 tracking-wider uppercase rounded-xs shadow-sm">
              -{discountPercent}%
            </span>
          )}
          {!product.isActive && (
            <span className="bg-dark/80 text-white text-[9px] font-bold px-1.5 py-0.5 tracking-wider uppercase rounded-xs">
              Sold Out
            </span>
          )}
        </div>

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(product._id);
          }}
          className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-[#FFFBF2]/90 hover:bg-[#FFEFD2] text-dark border border-[#EFE2C8] shadow-sm transition hover:scale-110"
          title={favorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart
            className={`w-3.5 h-3.5 transition ${
              favorited ? 'fill-red-500 text-red-500' : 'text-dark'
            }`}
          />
        </button>

        {/* Quick Add Overlay on Hover */}
        <div className="absolute bottom-2.5 inset-x-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={handleQuickAdd}
            className="w-full py-2 bg-[#FFFBF2]/95 hover:bg-dark hover:text-white text-dark text-[11px] uppercase tracking-luxury font-semibold shadow-md border border-[#EFE2C8] transition flex items-center justify-center space-x-1.5"
          >
            <ShoppingBag className="w-3 h-3" />
            <span>Quick Add</span>
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-2.5 pb-0.5 flex flex-col flex-1">
        <div className="flex items-center justify-between text-[11px] text-subtle uppercase tracking-wider mb-0.5">
          <span className="truncate pr-1 font-medium">{product.brand}</span>
          {product.rating > 0 && (
            <div className="flex items-center space-x-0.5 text-dark font-medium shrink-0">
              <Star className="w-2.5 h-2.5 fill-gold text-gold" />
              <span>{product.rating}</span>
            </div>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="text-xs sm:text-sm font-medium text-dark line-clamp-1 hover:text-gold transition"
          title={product.name}
        >
          {product.name}
        </Link>

        {/* Price Display */}
        <div className="mt-1 flex items-center space-x-1.5">
          <AnimatedPrice
            value={product.discountPrice || product.price}
            className="text-xs sm:text-sm font-bold text-dark group-hover:text-gold transition-colors duration-200"
          />
          {hasDiscount && (
            <AnimatedPrice
              value={product.price}
              className="text-[11px] text-subtle line-through opacity-75"
            />
          )}
        </div>

        {/* Color swatches preview */}
        {product.variants.length > 0 && (
          <div className="flex items-center space-x-1 mt-1.5">
            {Array.from(new Set(product.variants.map((v) => v.color))).slice(0, 3).map((color) => (
              <span
                key={color}
                className="text-[9px] text-subtle bg-[#FFF8EA] px-1 py-0.2 rounded-xs border border-[#EFE2C8] truncate max-w-[65px]"
              >
                {color}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
