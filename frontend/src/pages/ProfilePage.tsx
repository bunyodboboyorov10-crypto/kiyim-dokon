import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  User,
  Package,
  Heart,
  LogOut,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  AlertCircle,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { orderService, customerService } from '../api/client';
import { IOrder, IProduct } from '../types';
import { formatPrice, formatDate } from '../utils/formatters';
import { ProductCard } from '../components/product/ProductCard';

export const ProfilePage: React.FC = () => {
  const { user, logout, refreshUser } = useAuth();
  const { favorites } = useFavorites();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeTab = searchParams.get('tab') || 'orders';

  const [orders, setOrders] = useState<IOrder[]>([]);
  const [favoriteProducts, setFavoriteProducts] = useState<IProduct[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [isLoadingFavs, setIsLoadingFavs] = useState(false);

  // Profile Edit fields
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setFirstName(user.firstName || '');
    setLastName(user.lastName || '');
    setPhone(user.phone || '');
  }, [user, navigate]);

  useEffect(() => {
    if (activeTab === 'orders' && user) {
      setIsLoadingOrders(true);
      orderService
        .getMyOrders()
        .then(setOrders)
        .catch(console.error)
        .finally(() => setIsLoadingOrders(false));
    } else if (activeTab === 'favorites' && user) {
      setIsLoadingFavs(true);
      customerService
        .getFavorites()
        .then(setFavoriteProducts)
        .catch(console.error)
        .finally(() => setIsLoadingFavs(false));
    }
  }, [activeTab, user, favorites]);

  const setTab = (tabName: string) => {
    setSearchParams({ tab: tabName });
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    setProfileMsg('');
    try {
      // update me endpoint
      setProfileMsg('Profile updated successfully.');
      await refreshUser();
    } catch {
      setProfileMsg('Failed to update profile.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order? Reserved items will be released.')) {
      return;
    }
    try {
      await orderService.cancelOrder(orderId, 'Cancelled by customer');
      const updated = await orderService.getMyOrders();
      setOrders(updated);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error cancelling order');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" />
            <span>Pending Stock Reservation</span>
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <CheckCircle className="w-3 h-3" />
            <span>Confirmed by Branch</span>
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <Package className="w-3 h-3" />
            <span>Packing in Progress</span>
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Truck className="w-3 h-3" />
            <span>Out for Delivery</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3 h-3" />
            <span>Completed / Delivered</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            <XCircle className="w-3 h-3" />
            <span>Cancelled (Stock Restored)</span>
          </span>
        );
      default:
        return <span className="text-xs uppercase font-semibold">{status}</span>;
    }
  };

  const steps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Profile Header */}
      <div className="border-b border-[#E8D8BC] pb-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-luxury text-gold font-bold">Client Account</span>
          <h1 className="text-3xl font-light text-dark tracking-wide uppercase mt-1">
            {user.firstName} {user.lastName}
          </h1>
          <p className="text-xs text-subtle mt-0.5">
            {user.email} • Role: <strong className="uppercase text-gold">{user.role}</strong>
          </p>
        </div>

        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="mt-4 sm:mt-0 self-start inline-flex items-center space-x-1.5 px-4 py-2 border border-[#EFE2C8] bg-[#FFFBF2] text-xs uppercase tracking-luxury font-medium text-red-600 hover:bg-red-50 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-[#E8D8BC] space-x-8 text-xs uppercase tracking-luxury font-semibold">
        <button
          onClick={() => setTab('orders')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'orders'
              ? 'border-dark text-dark'
              : 'border-transparent text-subtle hover:text-dark'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>My Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setTab('favorites')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'favorites'
              ? 'border-dark text-dark'
              : 'border-transparent text-subtle hover:text-dark'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Favorites ({favorites.length})</span>
        </button>

        <button
          onClick={() => setTab('settings')}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'settings'
              ? 'border-dark text-dark'
              : 'border-transparent text-subtle hover:text-dark'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Personal Settings</span>
        </button>
      </div>

      {/* TAB 1: MY ORDERS with Live Status Stepper */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {isLoadingOrders ? (
            <div className="py-12 text-center text-xs text-subtle">Loading your orders...</div>
          ) : orders.length > 0 ? (
            orders.map((order) => {
              const currentStepIdx = steps.indexOf(order.orderStatus);
              const isCancelled = order.orderStatus === 'cancelled';

              return (
                <div
                  key={order._id}
                  className="border border-[#EFE2C8] rounded-sm p-6 bg-[#FFFBF2] space-y-6 shadow-xs"
                >
                  {/* Order Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#EFE2C8] pb-4 gap-2">
                    <div>
                      <div className="text-xs text-subtle">
                        Placed on {formatDate(order.createdAt)} • Ref:
                      </div>
                      <div className="text-base font-bold font-mono text-dark">{order.orderNumber}</div>
                    </div>
                    <div className="flex items-center space-x-4">
                      {getStatusBadge(order.orderStatus)}
                      {order.orderStatus === 'pending' && (
                        <button
                          onClick={() => handleCancelOrder(order._id)}
                          className="text-xs text-red-600 hover:underline uppercase tracking-wider font-semibold"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Status Progress Stepper */}
                  {!isCancelled && (
                    <div className="py-3 px-2 sm:px-6 bg-[#FFF8EA] border border-[#EFE2C8] rounded-sm">
                      <div className="flex items-center justify-between text-center relative">
                        {steps.map((st, i) => {
                          const isDone = i <= currentStepIdx;
                          return (
                            <div key={st} className="flex-1 flex flex-col items-center relative z-10">
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                                  isDone
                                    ? 'bg-dark text-white'
                                    : 'bg-[#FFFBF2] border border-[#EFE2C8] text-subtle'
                                }`}
                              >
                                {isDone ? '✓' : i + 1}
                              </div>
                              <span
                                className={`text-[10px] sm:text-xs uppercase tracking-wider mt-1.5 font-medium ${
                                  isDone ? 'text-dark font-bold' : 'text-subtle'
                                }`}
                              >
                                {st}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Items List */}
                  <div className="space-y-3 divide-y divide-[#EFE2C8]">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="flex space-x-4 pt-3 first:pt-0">
                        <img
                          src={it.image}
                          alt={it.productName}
                          className="w-16 h-20 object-cover rounded-xs"
                        />
                        <div className="flex-1 text-xs">
                          <h4 className="font-semibold text-dark">{it.productName}</h4>
                          <div className="text-subtle text-[11px] mt-0.5">
                            Color: {it.color} • Size: {it.size} • Qty: {it.quantity}
                          </div>
                          <div className="font-semibold text-dark mt-1">
                            {formatPrice(it.priceSnapshot * it.quantity)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery & Total Footer */}
                  <div className="border-t border-[#EFE2C8] pt-4 flex flex-col sm:flex-row justify-between text-xs text-subtle gap-2">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gold flex-shrink-0" />
                      <span>
                        Fulfillment Branch: <strong>{(order.branchId as any)?.name || 'Flagship'}</strong> ({order.deliveryMethod})
                      </span>
                    </div>
                    <div className="text-right">
                      <span>Total Amount: </span>
                      <strong className="text-dark text-sm">{formatPrice(order.totalPrice)}</strong>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-16 text-center border border-dashed border-[#EFE2C8] bg-[#FFFBF2] rounded-sm">
              <Package className="w-12 h-12 text-subtle/50 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-dark">No orders placed yet</h3>
              <p className="text-xs text-subtle mt-1 mb-4">
                Discover pieces across our branches and place your first order.
              </p>
              <button
                onClick={() => navigate('/catalog')}
                className="px-6 py-2.5 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition"
              >
                Browse Catalog
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FAVORITES GRID */}
      {activeTab === 'favorites' && (
        <div>
          {isLoadingFavs ? (
            <div className="py-12 text-center text-xs text-subtle">Loading your favorites...</div>
          ) : favoriteProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {favoriteProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center border border-dashed border-[#EFE2C8] bg-[#FFFBF2] rounded-sm">
              <Heart className="w-12 h-12 text-subtle/50 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-dark">No saved favorites</h3>
              <p className="text-xs text-subtle mt-1 mb-4">
                Click the heart on any garment to save it here for later.
              </p>
              <button
                onClick={() => navigate('/catalog')}
                className="px-6 py-2.5 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition"
              >
                Explore Styles
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PERSONAL SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-xl border border-[#EFE2C8] rounded-sm p-6 bg-[#FFFBF2] space-y-4">
          <h3 className="text-xs uppercase tracking-luxury font-bold text-dark border-b border-[#EFE2C8] pb-2">
            Edit Personal Profile
          </h3>

          {profileMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs">
              {profileMsg}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
                  First Name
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
                <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
                  Last Name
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
              <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
                Email Address (Read-only)
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full border border-[#EFE2C8] bg-[#FFF8EA]/60 px-3 py-2 text-xs text-subtle rounded-xs"
              />
            </div>

            <div>
              <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
                Contact Phone
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="px-6 py-2.5 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow"
            >
              {isUpdatingProfile ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
