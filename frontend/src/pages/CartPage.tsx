import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';
import { AnimatedPrice } from '../components/common/AnimatedPrice';

export const CartPage: React.FC = () => {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    discountSavings,
    totalPrice,
  } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-[#FFFBF2] border border-[#EFE2C8] flex items-center justify-center mx-auto mb-4 text-gold">
          <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
        </div>
        <h2 className="text-2xl font-light text-dark uppercase tracking-wide">
          Your Shopping Bag is Empty
        </h2>
        <p className="text-xs text-subtle mt-2 mb-8 max-w-sm mx-auto">
          Explore our tailored collections and select items across Tashkent branches.
        </p>
        <Link
          to="/catalog"
          className="inline-flex items-center space-x-2 px-8 py-3.5 bg-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-gold transition shadow"
        >
          <span>Discover New Arrivals</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between border-b border-[#E8D8BC] pb-4">
        <div>
          <span className="text-xs uppercase tracking-luxury text-gold font-semibold">Review</span>
          <h1 className="text-3xl font-light text-dark tracking-wide uppercase mt-0.5">
            Shopping Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
          </h1>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-subtle hover:text-red-500 uppercase tracking-luxury font-medium"
        >
          Clear Bag
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Cart Items Table (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="border border-[#EFE2C8] bg-[#FFFBF2] rounded-sm divide-y divide-[#EFE2C8]">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.color}-${item.size}-${item.branchId}`}
                className="p-5 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-5"
              >
                <img
                  src={item.image}
                  alt={item.productName}
                  className="w-24 h-32 object-cover rounded-xs flex-shrink-0 cursor-pointer"
                  onClick={() => navigate(`/product/${item.slug}`)}
                />

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-xs uppercase tracking-wider text-subtle font-semibold">
                        {item.brand}
                      </span>
                      <button
                        onClick={() =>
                          removeFromCart(item.productId, item.color, item.size, item.branchId)
                        }
                        className="text-subtle hover:text-red-500 transition p-1"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <Link
                      to={`/product/${item.slug}`}
                      className="text-base font-medium text-dark hover:text-gold transition mt-0.5 block"
                    >
                      {item.productName}
                    </Link>

                    <div className="flex items-center space-x-3 text-xs text-subtle mt-1.5">
                      <span>Color: <strong className="text-dark">{item.color}</strong></span>
                      <span>•</span>
                      <span>Size: <strong className="text-dark">{item.size}</strong></span>
                    </div>

                    <div className="flex items-center space-x-1.5 text-xs text-gold-dark font-medium mt-1">
                      <MapPin className="w-3.5 h-3.5 text-gold" />
                      <span>Fulfillment Branch: {item.branchName}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#EFE2C8] mt-4">
                    {/* Stepper */}
                    <div className="flex items-center border border-[#EFE2C8] bg-[#FFF8EA] rounded-xs">
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, item.color, item.size, item.branchId, -1)
                        }
                        className="px-2.5 py-1.5 text-subtle hover:text-dark hover:bg-[#FFEFD2] transition"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-bold text-dark">{item.quantity}</span>
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, item.color, item.size, item.branchId, 1)
                        }
                        disabled={item.quantity >= item.maxStock}
                        className="px-2.5 py-1.5 text-subtle hover:text-dark hover:bg-[#FFEFD2] disabled:opacity-30 transition"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                      <AnimatedPrice
                        value={item.unitPrice * item.quantity}
                        className="text-base font-bold text-dark"
                      />
                      {item.quantity > 1 && (
                        <div className="text-[11px] text-subtle flex items-center justify-end space-x-1">
                          <span>(</span>
                          <AnimatedPrice value={item.unitPrice} />
                          <span>each)</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/catalog"
            className="inline-flex items-center space-x-1 text-xs uppercase tracking-luxury text-dark hover:text-gold font-medium"
          >
            <span>← Continue Shopping</span>
          </Link>
        </div>

        {/* Order Summary Box (4 cols) */}
        <div className="lg:col-span-4">
          <div className="border border-[#EFE2C8] rounded-sm p-6 bg-[#FFFBF2] space-y-6 sticky top-28">
            <h3 className="text-sm uppercase tracking-widest font-bold text-dark border-b border-[#EFE2C8] pb-3">
              Order Summary
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-subtle">
                <span>Subtotal Items</span>
                <AnimatedPrice value={subtotal} className="text-dark font-medium" />
              </div>

              {discountSavings > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Promotional Savings</span>
                  <AnimatedPrice
                    value={discountSavings}
                    prefix="-"
                    className="text-emerald-600 font-medium"
                  />
                </div>
              )}

              <div className="flex justify-between text-subtle">
                <span>Standard Delivery</span>
                <span className="text-dark font-medium">Calculated at Checkout</span>
              </div>

              <div className="border-t border-[#EFE2C8] pt-3 flex justify-between text-base font-bold text-dark">
                <span>Estimated Total</span>
                <AnimatedPrice value={totalPrice} className="text-gold font-bold" />
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-4 bg-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-gold transition shadow-md flex items-center justify-center space-x-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 text-[11px] text-subtle space-y-2 border-t border-[#EFE2C8]">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-gold flex-shrink-0" />
                <span>Encrypted checkout &amp; cash on delivery option</span>
              </div>
              <p>Items in your cart are reserved upon completing order checkout.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
