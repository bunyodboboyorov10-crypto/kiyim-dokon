import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Store, Truck, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { branchService, orderService } from '../api/client';
import { IBranch } from '../types';
import { formatPrice } from '../utils/formatters';
import { AnimatedPrice } from '../components/common/AnimatedPrice';

export const CheckoutPage: React.FC = () => {
  const { cart, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [branches, setBranches] = useState<IBranch[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'courier' | 'pickup'>('courier');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'cod'>('cod');

  // Customer Inputs
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState('Tashkent');
  const [address, setAddress] = useState('');
  const [comment, setComment] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (cart.length === 0) {
      navigate('/cart');
      return;
    }

    branchService.getBranches().then((list) => {
      setBranches(list);
      if (list.length > 0) {
        // Default to branch of first item or first available branch
        const preferredBranch = cart[0]?.branchId || list[0]._id;
        setSelectedBranchId(preferredBranch);
      }
    });
  }, [cart, navigate]);

  const deliveryPrice = deliveryMethod === 'pickup' ? 0 : 30000;
  const grandTotal = totalPrice + deliveryPrice;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      setErrorMsg('Please sign in to place an order and track its status.');
      navigate('/login?redirect=/checkout');
      return;
    }

    if (!selectedBranchId) {
      setErrorMsg('Please select a fulfillment store branch.');
      return;
    }

    setIsSubmitting(true);
    try {
      const orderPayload = {
        branchId: selectedBranchId,
        customerName: `${firstName} ${lastName}`.trim(),
        phone,
        city,
        address: deliveryMethod === 'pickup' ? 'Store Pickup at Branch' : address,
        comment,
        deliveryMethod,
        paymentMethod,
        items: cart.map((i) => ({
          productId: i.productId,
          color: i.color,
          size: i.size,
          quantity: i.quantity,
        })),
      };

      const createdOrder = await orderService.createOrder(orderPayload);
      clearCart();
      navigate(`/order-success/${createdOrder.orderNumber}`, { state: { order: createdOrder } });
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || err.message || 'Error creating order. Please check stock.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-[#E8D8BC] pb-4">
        <span className="text-xs uppercase tracking-luxury text-gold font-semibold">Secure Checkout</span>
        <h1 className="text-3xl font-light text-dark tracking-wide uppercase mt-0.5">
          Order Finalization
        </h1>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Form: Details, Branch, Delivery, Payment (7 cols) */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Recipient Information */}
          <div className="border border-[#EFE2C8] bg-[#FFFBF2] rounded-sm p-6 space-y-4">
            <h3 className="text-xs uppercase tracking-luxury font-bold text-dark border-b border-[#EFE2C8] pb-2">
              1. Client &amp; Contact Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-subtle font-semibold block mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-subtle font-semibold block mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-subtle font-semibold block mb-1">
                Phone Number (e.g. +998 90 123 45 67) *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998"
                className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
              />
            </div>
          </div>

          {/* 2. Fulfillment Branch Selection */}
          <div className="border border-[#EFE2C8] bg-[#FFFBF2] rounded-sm p-6 space-y-4">
            <h3 className="text-xs uppercase tracking-luxury font-bold text-dark border-b border-[#EFE2C8] pb-2 flex items-center space-x-2">
              <Store className="w-4 h-4 text-gold" />
              <span>2. Select Fulfillment Branch</span>
            </h3>
            <p className="text-xs text-subtle">
              Your inventory will be reserved and prepared at this specific store branch.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {branches.map((b) => (
                <div
                  key={b._id}
                  onClick={() => setSelectedBranchId(b._id)}
                  className={`p-4 border rounded-sm cursor-pointer transition ${
                    selectedBranchId === b._id
                      ? 'border-gold bg-[#FFEFD2] ring-1 ring-gold'
                      : 'border-[#EFE2C8] bg-[#FFF8EA] hover:border-gold hover:bg-[#FFEFD2]/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-dark">{b.name}</span>
                    {selectedBranchId === b._id && (
                      <CheckCircle2 className="w-4 h-4 text-gold" />
                    )}
                  </div>
                  <div className="text-[11px] text-subtle mt-1">{b.address}</div>
                  <div className="text-[10px] text-gold-dark mt-1">Hours: {b.workingHours}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Delivery Method */}
          <div className="border border-[#EFE2C8] bg-[#FFFBF2] rounded-sm p-6 space-y-4">
            <h3 className="text-xs uppercase tracking-luxury font-bold text-dark border-b border-[#EFE2C8] pb-2 flex items-center space-x-2">
              <Truck className="w-4 h-4 text-gold" />
              <span>3. Delivery Method</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                onClick={() => setDeliveryMethod('courier')}
                className={`p-4 border rounded-sm cursor-pointer transition ${
                  deliveryMethod === 'courier'
                    ? 'border-gold bg-[#FFEFD2] ring-1 ring-gold'
                    : 'border-[#EFE2C8] bg-[#FFF8EA] hover:border-gold hover:bg-[#FFEFD2]/50'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-dark">Courier Delivery</span>
                  <span className="text-xs font-semibold text-dark">30 000 UZS</span>
                </div>
                <p className="text-[11px] text-subtle mt-1">
                  Express doorstep delivery anywhere across Tashkent.
                </p>
              </div>

              <div
                onClick={() => setDeliveryMethod('pickup')}
                className={`p-4 border rounded-sm cursor-pointer transition ${
                  deliveryMethod === 'pickup'
                    ? 'border-gold bg-[#FFEFD2] ring-1 ring-gold'
                    : 'border-[#EFE2C8] bg-[#FFF8EA] hover:border-gold hover:bg-[#FFEFD2]/50'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-dark">Store Pickup</span>
                  <span className="text-xs font-bold text-emerald-600">FREE</span>
                </div>
                <p className="text-[11px] text-subtle mt-1">
                  Ready within 1 hour. Fitting rooms available.
                </p>
              </div>
            </div>

            {deliveryMethod === 'courier' && (
              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-subtle font-semibold block mb-1">
                      City / Region *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-subtle font-semibold block mb-1">
                      Delivery Address (Street, Apartment) *
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. Navoi street 24, Apt 12"
                      className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-subtle font-semibold block mb-1">
                    Courier Note / Intercom Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="e.g. Call 10 minutes prior to arrival"
                    className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. Payment Method */}
          <div className="border border-[#EFE2C8] bg-[#FFFBF2] rounded-sm p-6 space-y-4">
            <h3 className="text-xs uppercase tracking-luxury font-bold text-dark border-b border-[#EFE2C8] pb-2">
              4. Payment Method
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 border rounded-sm cursor-pointer transition ${
                  paymentMethod === 'cod'
                    ? 'border-gold bg-[#FFEFD2] ring-1 ring-gold'
                    : 'border-[#EFE2C8] bg-[#FFF8EA] hover:border-gold hover:bg-[#FFEFD2]/50'
                }`}
              >
                <div className="text-xs font-bold text-dark">Cash on Delivery (COD)</div>
                <p className="text-[11px] text-subtle mt-1">Pay with cash upon package receipt.</p>
              </div>

              <div
                onClick={() => setPaymentMethod('cash')}
                className={`p-4 border rounded-sm cursor-pointer transition ${
                  paymentMethod === 'cash'
                    ? 'border-gold bg-[#FFEFD2] ring-1 ring-gold'
                    : 'border-[#EFE2C8] bg-[#FFF8EA] hover:border-gold hover:bg-[#FFEFD2]/50'
                }`}
              >
                <div className="text-xs font-bold text-dark">Store Cashier Payment</div>
                <p className="text-[11px] text-subtle mt-1">Pay at branch counter during pickup.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Order Review (5 cols) */}
        <div className="lg:col-span-5">
          <div className="border border-[#EFE2C8] rounded-sm p-6 bg-[#FFFBF2] space-y-6 sticky top-28">
            <h3 className="text-xs uppercase tracking-widest font-bold text-dark border-b border-[#EFE2C8] pb-3">
              Order Items ({cart.length})
            </h3>

            <div className="max-h-72 overflow-y-auto space-y-3 divide-y divide-[#EFE2C8] pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.color}-${item.size}-${item.branchId}`}
                  className="flex space-x-3 pt-3 first:pt-0"
                >
                  <img
                    src={item.image}
                    alt={item.productName}
                    className="w-14 h-18 object-cover rounded-xs"
                  />
                  <div className="flex-1 text-xs">
                    <div className="font-medium text-dark line-clamp-1">{item.productName}</div>
                    <div className="text-subtle text-[11px] mt-0.5">
                      {item.color} • {item.size} • Qty: {item.quantity}
                    </div>
                    <div className="font-semibold text-dark mt-1">
                      <AnimatedPrice value={item.unitPrice * item.quantity} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="space-y-2 border-t border-[#EFE2C8] pt-4 text-xs">
              <div className="flex justify-between text-subtle">
                <span>Items Subtotal</span>
                <AnimatedPrice value={totalPrice} className="text-dark font-medium" />
              </div>
              <div className="flex justify-between text-subtle">
                <span>Delivery Charge</span>
                <span className="text-dark font-medium">
                  {deliveryPrice === 0 ? 'FREE' : <AnimatedPrice value={deliveryPrice} />}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-dark pt-2 border-t border-[#EFE2C8]">
                <span>Final Total</span>
                <AnimatedPrice value={grandTotal} className="text-gold font-bold" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-gold transition shadow-md disabled:bg-subtle"
            >
              {isSubmitting ? 'Reserving Inventory & Creating Order...' : 'Confirm & Place Order'}
            </button>

            <div className="pt-2 text-[11px] text-subtle flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-gold flex-shrink-0" />
              <span>Real-time atomic reservation guarantees your selected stock.</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
