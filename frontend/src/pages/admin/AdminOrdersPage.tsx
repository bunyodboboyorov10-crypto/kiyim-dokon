import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  CheckCircle,
  Clock,
  Package,
  Truck,
  XCircle,
  X,
  MapPin,
  Calendar,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { IOrder } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatDate } from '../../utils/formatters';

export const AdminOrdersPage: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Order Details Drawer
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getAllOrders({
        search,
        orderStatus: statusFilter || undefined,
      });
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [search, statusFilter]);

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedOrder) return;
    setIsUpdatingStatus(true);
    try {
      const updated = await adminApi.updateOrderStatus(selectedOrder._id, newStatus, statusNote);
      setSelectedOrder(updated);
      setStatusNote('');
      await fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error updating order status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded text-[11px] font-semibold">Pending</span>;
      case 'confirmed':
        return <span className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded text-[11px] font-semibold">Confirmed</span>;
      case 'processing':
        return <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-0.5 rounded text-[11px] font-semibold">Processing</span>;
      case 'shipped':
        return <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 rounded text-[11px] font-semibold">Shipped</span>;
      case 'delivered':
        return <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded text-[11px] font-semibold">Delivered</span>;
      case 'cancelled':
        return <span className="bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 rounded text-[11px] font-semibold">Cancelled</span>;
      default:
        return <span className="bg-soft text-dark px-2.5 py-0.5 rounded text-[11px] font-semibold uppercase">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-luxury text-gold font-bold">Fulfillment Operations</span>
          <h1 className="text-2xl font-light text-dark uppercase tracking-wide mt-0.5">
            Customer Orders ({orders.length})
          </h1>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white border border-borderSoft rounded-sm flex flex-col sm:flex-row gap-3 items-center justify-between shadow-2xs">
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order Number, Customer, Phone..."
            className="w-full border border-borderSoft pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
          />
          <Search className="w-4 h-4 text-subtle absolute left-3 top-2.5" />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-borderSoft text-xs px-3 py-2 rounded-xs focus:outline-none focus:border-gold bg-white text-dark uppercase tracking-wider"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-borderSoft rounded-sm overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-soft/70 border-b border-borderSoft uppercase text-[11px] tracking-wider text-subtle font-semibold">
              <tr>
                <th className="py-3 px-4">Order Ref</th>
                <th className="py-3 px-4">Customer &amp; Phone</th>
                <th className="py-3 px-4">Branch</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-center">Items</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSoft">
              {orders.map((order) => {
                const branch = typeof order.branchId === 'object' ? (order.branchId as any) : null;
                return (
                  <tr key={order._id} className="hover:bg-soft/30 transition">
                    <td className="py-3 px-4 font-mono font-bold text-dark">
                      {order.orderNumber}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-dark">{order.customerName}</div>
                      <div className="text-[11px] text-subtle">{order.phone}</div>
                    </td>

                    <td className="py-3 px-4 font-medium text-dark">
                      {branch?.name || 'Assigned Branch'}
                    </td>

                    <td className="py-3 px-4 text-subtle whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="py-3 px-4 text-center font-bold font-mono">
                      {order.items.reduce((s, i) => s + i.quantity, 0)}
                    </td>

                    <td className="py-3 px-4 font-bold text-gold">
                      {formatPrice(order.totalPrice)}
                    </td>

                    <td className="py-3 px-4">{getStatusBadge(order.orderStatus)}</td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 border border-borderSoft hover:border-dark text-[11px] uppercase tracking-wider font-semibold rounded-xs transition bg-white"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Manage</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setSelectedOrder(null)}
          />

          <div className="relative ml-auto w-full max-w-md bg-white h-full shadow-2xl p-6 overflow-y-auto space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-borderSoft pb-4">
                <div>
                  <span className="text-[10px] uppercase tracking-luxury text-gold font-bold">Fulfillment</span>
                  <h3 className="text-base font-bold font-mono text-dark">{selectedOrder.orderNumber}</h3>
                </div>
                <button onClick={() => setSelectedOrder(null)}>
                  <X className="w-5 h-5 text-dark" />
                </button>
              </div>

              {/* Status Update Trigger */}
              <div className="border border-borderSoft rounded-sm p-4 bg-soft/40 space-y-3">
                <span className="text-xs uppercase tracking-wider font-bold text-dark block">
                  Change Order Status
                </span>
                <div className="flex gap-2">
                  <select
                    value={selectedOrder.orderStatus}
                    disabled={isUpdatingStatus || selectedOrder.orderStatus === 'cancelled'}
                    onChange={(e) => handleUpdateStatus(e.target.value)}
                    className="flex-1 border border-borderSoft text-xs p-2 rounded-xs font-semibold uppercase tracking-wider bg-white text-dark"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed (Commit Stock)</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled (Release/Restore Stock)</option>
                  </select>
                </div>
                <p className="text-[10px] text-subtle">
                  * Changing status automatically coordinates atomic inventory changes and customer notifications.
                </p>
              </div>

              {/* Client Info */}
              <div className="space-y-2 text-xs">
                <span className="uppercase tracking-wider font-bold text-dark block">Client Details</span>
                <div className="p-3 border border-borderSoft rounded-xs bg-white space-y-1">
                  <div><strong>Customer:</strong> {selectedOrder.customerName}</div>
                  <div><strong>Phone:</strong> {selectedOrder.phone}</div>
                  <div><strong>Address:</strong> {selectedOrder.city}, {selectedOrder.address}</div>
                  <div><strong>Delivery Mode:</strong> <span className="capitalize">{selectedOrder.deliveryMethod}</span></div>
                  <div><strong>Payment:</strong> <span className="uppercase">{selectedOrder.paymentMethod}</span> ({selectedOrder.paymentStatus})</div>
                  {selectedOrder.comment && <div><strong>Comment:</strong> <em>{selectedOrder.comment}</em></div>}
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2 text-xs">
                <span className="uppercase tracking-wider font-bold text-dark block">
                  Garments in Order ({selectedOrder.items.length})
                </span>
                <div className="space-y-2 divide-y divide-borderSoft border border-borderSoft rounded-xs p-3 bg-white">
                  {selectedOrder.items.map((it, idx) => (
                    <div key={idx} className="flex space-x-3 pt-2 first:pt-0">
                      <img src={it.image} alt="" className="w-12 h-16 object-cover rounded-xs" />
                      <div className="flex-1">
                        <div className="font-semibold text-dark">{it.productName}</div>
                        <div className="text-subtle text-[11px]">{it.color} • {it.size} • Qty: {it.quantity}</div>
                        <div className="font-bold text-dark mt-1">{formatPrice(it.priceSnapshot * it.quantity)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financials Breakdown */}
              <div className="space-y-1 text-xs border-t border-borderSoft pt-3">
                <div className="flex justify-between text-subtle">
                  <span>Subtotal</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-subtle">
                  <span>Delivery Fee</span>
                  <span>{formatPrice(selectedOrder.deliveryPrice)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-dark pt-1">
                  <span>Grand Total</span>
                  <span className="text-gold">{formatPrice(selectedOrder.totalPrice)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedOrder(null)}
              className="w-full py-2.5 bg-dark text-white text-xs uppercase tracking-luxury font-semibold rounded-xs mt-4"
            >
              Close Drawer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
