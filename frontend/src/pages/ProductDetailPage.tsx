import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  Star,
  ShoppingBag,
  Truck,
  RotateCcw,
  ShieldCheck,
  ChevronRight,
  Share2,
  Check,
  MessageSquare,
} from 'lucide-react';
import { productService, branchService } from '../api/client';
import { IProduct, IInventoryItem, IBranch, IReview } from '../types';
import { formatPrice, formatDate, handleImageError } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { BranchStockWidget } from '../components/product/BranchStockWidget';
import { ProductCard } from '../components/product/ProductCard';
import { AnimatedPrice } from '../components/common/AnimatedPrice';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { user } = useAuth();

  const [product, setProduct] = useState<IProduct | null>(null);
  const [inventory, setInventory] = useState<IInventoryItem[]>([]);
  const [branches, setBranches] = useState<IBranch[]>([]);
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<IProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Selected State
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [selectedBranchName, setSelectedBranchName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addSuccessMessage, setAddSuccessMessage] = useState(false);

  // Review submission state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!slug) return;
      setIsLoading(true);
      try {
        const [prodData, branchData] = await Promise.all([
          productService.getProductBySlug(slug),
          branchService.getBranches(),
        ]);

        setProduct(prodData.product);
        setInventory(prodData.inventory || []);
        setBranches(branchData);

        // Initial default selections
        if (prodData.product.variants.length > 0) {
          const firstVar = prodData.product.variants[0];
          setSelectedColor(firstVar.color);
          setSelectedSize(firstVar.size);
        }

        if (branchData.length > 0) {
          setSelectedBranchId(branchData[0]._id);
          setSelectedBranchName(branchData[0].name);
        }

        // Fetch reviews
        const revData = await productService.getReviews(prodData.product._id);
        setReviews(revData);

        // Fetch related products
        const catId = typeof prodData.product.categoryId === 'object'
          ? (prodData.product.categoryId as any)._id
          : prodData.product.categoryId;
        const related = await productService.getProducts({ category: catId, limit: 4 });
        setRelatedProducts(related.products.filter((p) => p._id !== prodData.product._id));
      } catch (err) {
        console.error('Failed to fetch product details', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [slug]);

  if (isLoading || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-gold border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-xs uppercase tracking-luxury text-subtle">Curating product details...</p>
      </div>
    );
  }

  // Derive unique colors and sizes available on this product
  const availableColors = Array.from(new Set(product.variants.map((v) => v.color)));
  const availableSizes = Array.from(new Set(product.variants.map((v) => v.size)));

  // Calculate current stock for the selected variant and branch
  const matchingInventory = inventory.find((item) => {
    const bId = typeof item.branchId === 'object' ? (item.branchId as any)._id : item.branchId;
    return (
      bId === selectedBranchId &&
      item.color.toLowerCase() === selectedColor.toLowerCase() &&
      item.size.toLowerCase() === selectedSize.toLowerCase()
    );
  });

  const availableStock = matchingInventory
    ? Math.max(0, matchingInventory.stock - matchingInventory.reservedStock)
    : 15; // default fallback if fresh variant

  // Check if a size exists for current selected color
  const isSizeAvailableForColor = (size: string) => {
    return product.variants.some(
      (v) => v.color.toLowerCase() === selectedColor.toLowerCase() && v.size.toLowerCase() === size.toLowerCase()
    );
  };

  const handleAddToCart = () => {
    if (availableStock <= 0) return;

    addToCart({
      productId: product._id,
      productName: product.name,
      slug: product.slug,
      image: product.images[0],
      brand: product.brand,
      color: selectedColor,
      size: selectedSize,
      quantity,
      unitPrice: product.discountPrice || product.price,
      originalPrice: product.price,
      branchId: selectedBranchId,
      branchName: selectedBranchName || 'Flagship Branch',
      maxStock: availableStock,
    });

    setAddSuccessMessage(true);
    setTimeout(() => setAddSuccessMessage(false), 3000);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please sign in to write a review.');
      return;
    }
    setIsSubmittingReview(true);
    try {
      await productService.addReview(product._id, reviewRating, reviewComment);
      const revData = await productService.getReviews(product._id);
      setReviews(revData);
      setIsReviewModalOpen(false);
      setReviewComment('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error submitting review');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const favorited = isFavorite(product._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-xs text-subtle">
        <Link to="/" className="hover:text-dark">Home</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to="/catalog" className="hover:text-dark">Catalog</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-dark font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Image Gallery (7 cols) */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex md:flex-col gap-3 overflow-x-auto md:w-20 flex-shrink-0">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-[3/4] w-16 md:w-full overflow-hidden rounded-xs border-2 transition ${
                    selectedImage === idx ? 'border-gold' : 'border-[#EFE2C8] hover:border-dark'
                  }`}
                >
                  <img src={img} alt="" onError={handleImageError} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Large Hero Image */}
          <div className="flex-1 aspect-[3/4] bg-[#FFFBF2] rounded-sm border border-[#EFE2C8] overflow-hidden relative">
            <img
              src={product.images[selectedImage] || product.images[0]}
              alt={product.name}
              onError={handleImageError}
              className="w-full h-full object-cover object-center transition-all duration-300"
            />
            {hasDiscount && (
              <span className="absolute top-4 left-4 bg-gold text-white text-xs font-bold px-2.5 py-1 uppercase tracking-wider">
                Sale
              </span>
            )}
          </div>
        </div>

        {/* Right Column: Buying Options & Details (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-luxury text-subtle font-semibold">
                {product.brand} • SKU: {product.sku}
              </span>
              <button
                onClick={() => toggleFavorite(product._id)}
                className="p-2 text-subtle hover:text-dark transition"
                title="Save to favorites"
              >
                <Heart className={`w-5 h-5 ${favorited ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl font-light text-dark tracking-wide uppercase mt-1">
              {product.name}
            </h1>

            {/* Rating Summary */}
            <div className="flex items-center space-x-2 mt-2">
              <div className="flex items-center space-x-0.5 text-gold">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.floor(product.rating || 5) ? 'fill-gold' : 'text-borderSoft'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-dark">{product.rating || '5.0'}</span>
              <span className="text-xs text-subtle">({reviews.length || product.numReviews} client reviews)</span>
            </div>

            {/* Price */}
            <div className="mt-4 flex items-baseline space-x-3">
              <AnimatedPrice
                value={product.discountPrice || product.price}
                className="text-2xl font-bold text-dark"
              />
              {hasDiscount && (
                <AnimatedPrice
                  value={product.price}
                  className="text-base text-subtle line-through opacity-75"
                />
              )}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-bodyText leading-relaxed border-t border-[#EFE2C8] pt-4">
            {product.description}
          </p>

          {/* Color Selector */}
          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs">
              <span className="uppercase tracking-luxury font-bold text-dark">
                Color: <span className="font-normal text-subtle">{selectedColor}</span>
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {availableColors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`px-3 py-1.5 text-xs rounded-xs border uppercase tracking-wider transition ${
                    selectedColor === color
                      ? 'border-dark bg-dark text-white font-semibold'
                      : 'border-[#EFE2C8] bg-[#FFF8EA] text-dark hover:border-gold hover:bg-[#FFEFD2]'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector with Dynamic Availability Checking */}
          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs">
              <span className="uppercase tracking-luxury font-bold text-dark">
                Size: <span className="font-normal text-subtle">{selectedSize}</span>
              </span>
              <button
                onClick={() => alert('Standard International Fit. Model wears size M (48).')}
                className="text-[11px] text-gold hover:underline uppercase tracking-wider"
              >
                Size Guide
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {availableSizes.map((size) => {
                const isComboAvailable = isSizeAvailableForColor(size);
                const isSelected = selectedSize === size;

                return (
                  <button
                    key={size}
                    disabled={!isComboAvailable}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 text-xs font-semibold uppercase tracking-wider rounded-xs border transition ${
                      isSelected
                        ? 'border-dark bg-dark text-white'
                        : isComboAvailable
                        ? 'border-[#EFE2C8] bg-[#FFF8EA] hover:border-gold hover:bg-[#FFEFD2] text-dark'
                        : 'border-[#EFE2C8]/50 text-subtle/40 bg-[#FFF8EA]/50 cursor-not-allowed line-through'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Branch Stock & Availability Widget */}
          <BranchStockWidget
            branches={branches}
            inventory={inventory}
            selectedColor={selectedColor}
            selectedSize={selectedSize}
            selectedBranchId={selectedBranchId}
            onSelectBranch={(bId, bName) => {
              setSelectedBranchId(bId);
              setSelectedBranchName(bName);
            }}
          />

          {/* Quantity & Add to Cart Controls */}
          <div className="pt-2 space-y-3">
            <div className="flex space-x-3">
              {/* Stepper */}
              <div className="flex items-center border border-[#EFE2C8] bg-[#FFF8EA] rounded-xs">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-3 text-subtle hover:text-dark hover:bg-[#FFEFD2] transition"
                >
                  -
                </button>
                <span className="px-3 text-xs font-bold text-dark">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                  disabled={quantity >= availableStock}
                  className="px-3 py-3 text-subtle hover:text-dark hover:bg-[#FFEFD2] disabled:opacity-30 transition"
                >
                  +
                </button>
              </div>

              {/* Add Button */}
              <button
                onClick={handleAddToCart}
                disabled={availableStock <= 0}
                className="flex-1 py-3.5 bg-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-gold transition disabled:bg-subtle disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {availableStock > 0 ? 'Add to Shopping Bag' : 'Out of Stock in Branch'}
                </span>
              </button>
            </div>

            {addSuccessMessage && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Added to bag! Selected pickup at <strong>{selectedBranchName}</strong>.</span>
              </div>
            )}
          </div>

          {/* Assurances */}
          <div className="border-t border-[#EFE2C8] pt-6 space-y-3 text-xs text-subtle">
            <div className="flex items-center space-x-2.5">
              <Truck className="w-4 h-4 text-gold flex-shrink-0" />
              <span>Same-day delivery across Tashkent or free instant branch pickup.</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <RotateCcw className="w-4 h-4 text-gold flex-shrink-0" />
              <span>14-day hassle-free exchange at any of our physical branches.</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="w-4 h-4 text-gold flex-shrink-0" />
              <span>Guaranteed authentic brand quality with verified origin.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews & Ratings Section */}
      <section className="border-t border-[#E8D8BC] pt-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E8D8BC] pb-4">
          <div>
            <h3 className="text-xl font-light uppercase tracking-wide text-dark">
              Client Reviews ({reviews.length})
            </h3>
            <p className="text-xs text-subtle mt-0.5">Verified purchaser testimonials</p>
          </div>
          <button
            onClick={() => {
              if (!user) {
                alert('Please sign in to write a review.');
                return;
              }
              setIsReviewModalOpen(true);
            }}
            className="mt-3 sm:mt-0 inline-flex items-center space-x-1.5 px-4 py-2 border border-dark text-xs uppercase tracking-luxury font-medium hover:bg-dark hover:text-white transition"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Write a Review</span>
          </button>
        </div>

        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((rev) => (
              <div key={rev._id} className="p-5 border border-[#EFE2C8] rounded-sm bg-[#FFFBF2] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-gold">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-gold' : 'text-borderSoft'}`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-subtle">{formatDate(rev.createdAt)}</span>
                </div>
                <p className="text-xs text-dark leading-relaxed italic">&ldquo;{rev.comment}&rdquo;</p>
                <div className="text-[11px] font-semibold text-dark uppercase tracking-wider pt-1">
                  {rev.customerId ? `${rev.customerId.firstName} ${rev.customerId.lastName}` : 'Verified Client'}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-subtle">
            No reviews yet. Be the first to review this garment!
          </div>
        )}
      </section>

      {/* Review Submission Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/60 backdrop-blur-xs p-4">
          <div className="bg-[#FFFBF2] border border-[#EFE2C8] w-full max-w-md p-6 rounded-sm shadow-2xl space-y-4">
            <h3 className="text-sm uppercase tracking-widest font-bold text-dark">
              Review &ldquo;{product.name}&rdquo;
            </h3>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-wider text-subtle block mb-1 font-semibold">
                  Rating (1 to 5 Stars)
                </label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= reviewRating ? 'fill-gold text-gold' : 'text-borderSoft'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-subtle block mb-1 font-semibold">
                  Comment
                </label>
                <textarea
                  required
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Describe fit, fabric quality, and comfort..."
                  className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white p-3 text-xs focus:outline-none focus:border-gold rounded-xs"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="px-4 py-2 border border-[#EFE2C8] text-xs uppercase tracking-luxury font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-5 py-2 bg-dark text-white text-xs uppercase tracking-luxury font-medium hover:bg-gold transition"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-[#E8D8BC] pt-12 space-y-6">
          <h3 className="text-xl font-light uppercase tracking-wide text-dark">
            Complete the Look
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
