import React from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle, Package, ArrowRight, Home, MapPin } from 'lucide-react';
import { IOrder } from '../types';
import { formatPrice } from '../utils/formatters';

export const OrderSuccessPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const order = (location.state as any)?.order as IOrder | undefined;

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-8">
      <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
        <CheckCircle className="w-10 h-10 stroke-[1.5]" />
      </div>

      <div className="space-y-2">
        <span className="text-xs uppercase tracking-luxury text-gold font-bold">
          Order Successfully Placed
        </span>
        <h1 className="text-3xl font-light text-dark uppercase tracking-wide">
          Thank you for shopping with STYLESTORE
        </h1>
        <p className="text-xs text-subtle max-w-md mx-auto">
          Your inventory has been atomically reserved. We have initiated the preparation at our branch.
        </p>
      </div>

      {/* Order Badge Box */}
      <div className="p-6 border border-[#EFE2C8] rounded-sm bg-[#FFFBF2] max-w-md mx-auto space-y-4 text-left shadow-xs">
        <div className="flex justify-between items-center border-b border-[#EFE2C8] pb-3">
          <span className="text-xs text-subtle uppercase tracking-wider font-semibold">
            Order Reference
          </span>
          <span className="text-sm font-bold text-dark tracking-wider font-mono">
            {orderNumber || order?.orderNumber || 'STY-2026-0001'}
          </span>
        </div>

        {order && (
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-subtle">
              <span>Customer</span>
              <span className="text-dark font-medium">{order.customerName}</span>
            </div>
            <div className="flex justify-between text-subtle">
              <span>Phone</span>
              <span className="text-dark font-medium">{order.phone}</span>
            </div>
            <div className="flex justify-between text-subtle">
              <span>Fulfillment Method</span>
              <span className="text-dark font-medium capitalize">{order.deliveryMethod}</span>
            </div>
            <div className="flex justify-between text-subtle">
              <span>Total Paid/Payable</span>
              <span className="text-gold font-bold text-sm">{formatPrice(order.totalPrice)}</span>
            </div>
          </div>
        )}

        <div className="pt-2 text-[11px] text-subtle border-t border-[#EFE2C8] flex items-center space-x-1.5">
          <Package className="w-3.5 h-3.5 text-gold flex-shrink-0" />
          <span>You can track live fulfillment status inside your customer profile.</span>
        </div>
      </div>

      <div className="flex justify-center space-x-4 pt-4">
        <Link
          to="/profile?tab=orders"
          className="px-6 py-3 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow"
        >
          View My Orders
        </Link>
        <Link
          to="/"
          className="px-6 py-3 border border-[#EFE2C8] bg-[#FFFBF2] text-dark text-xs uppercase tracking-luxury font-semibold hover:bg-[#FFEFD2] transition"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
};
