import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatters';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    discountSavings,
    totalPrice,
  } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-dark/60 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10" data-lenis-prevent>
        <div className="w-screen max-w-md bg-[#FFFBF2] border-l border-[#EFE2C8] shadow-2xl flex flex-col" data-lenis-prevent>
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#EFE2C8]">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-gold" />
              <h2 className="text-sm uppercase tracking-widest font-bold text-dark">
                Shopping Bag ({cart.reduce((sum, i) => sum + i.quantity, 0)})
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-subtle hover:text-dark hover:bg-[#FFEFD2] rounded transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6" data-lenis-prevent>
            {cart.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center">
                <ShoppingBag className="w-16 h-16 text-subtle/40 mb-4 stroke-[1]" />
                <p className="text-dark font-medium mb-1">Your shopping bag is empty</p>
                <p className="text-subtle text-xs mb-6">Discover timeless pieces from our latest collection.</p>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('/catalog');
                  }}
                  className="px-6 py-3 bg-dark text-white text-xs uppercase tracking-luxury font-medium hover:bg-dark-light transition"
                >
                  Explore Catalog
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={`${item.productId}-${item.color}-${item.size}-${item.branchId}`}
                  className="flex space-x-4 border-b border-borderSoft pb-5"
                >
                  <img
                    src={item.image}
                    alt={item.productName}
                    className="w-20 h-24 object-cover rounded-sm flex-shrink-0 cursor-pointer"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate(`/product/${item.slug}`);
                    }}
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-xs uppercase tracking-wider text-subtle font-medium">
                          {item.brand}
                        </span>
                        <button
                          onClick={() =>
                            removeFromCart(item.productId, item.color, item.size, item.branchId)
                          }
                          className="text-subtle hover:text-red-500 transition"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h4
                        onClick={() => {
                          setIsCartOpen(false);
                          navigate(`/product/${item.slug}`);
                        }}
                        className="text-sm font-medium text-dark line-clamp-1 cursor-pointer hover:text-gold transition"
                      >
                        {item.productName}
                      </h4>
                      <div className="text-xs text-subtle mt-1 space-x-2">
                        <span>Color: <strong className="text-dark">{item.color}</strong></span>
                        <span>•</span>
                        <span>Size: <strong className="text-dark">{item.size}</strong></span>
                      </div>
                      <div className="text-[11px] text-gold-dark font-medium mt-0.5">
                        Branch: {item.branchName}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity Controls */}
                      <div className="flex items-center border border-[#EFE2C8] bg-[#FFF8EA] rounded-sm">
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.color, item.size, item.branchId, -1)
                          }
                          className="p-1.5 hover:bg-[#FFEFD2] text-subtle hover:text-dark transition"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold text-dark">{item.quantity}</span>
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.color, item.size, item.branchId, 1)
                          }
                          disabled={item.quantity >= item.maxStock}
                          className="p-1.5 hover:bg-[#FFEFD2] text-subtle hover:text-dark disabled:opacity-30 transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <div className="text-sm font-semibold text-dark">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {cart.length > 0 && (
            <div className="border-t border-[#EFE2C8] p-6 bg-[#FFF8EA]/80 space-y-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-subtle">
                  <span>Subtotal</span>
                  <span className="text-dark font-medium">{formatPrice(subtotal)}</span>
                </div>
                {discountSavings > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Promotional Savings</span>
                    <span>-{formatPrice(discountSavings)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-dark pt-2 border-t border-[#EFE2C8]">
                  <span>Estimated Total</span>
                  <span className="text-gold font-bold">{formatPrice(totalPrice)}</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('/checkout');
                  }}
                  className="w-full py-3.5 bg-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-gold transition flex items-center justify-center space-x-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('/cart');
                  }}
                  className="w-full py-2.5 bg-transparent text-dark hover:bg-[#FFEFD2] text-xs uppercase tracking-luxury font-medium border border-[#EFE2C8] transition text-center"
                >
                  View Full Cart
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
