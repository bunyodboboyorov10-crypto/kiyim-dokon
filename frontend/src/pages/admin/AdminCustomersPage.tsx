import React, { useState, useEffect } from 'react';
import { Search, User, Eye, X, Phone, Mail, ShoppingBag } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { IUser, IOrder } from '../../types';
import { formatPrice, formatDate } from '../../utils/formatters';

export const AdminCustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<IUser[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [customerOrders, setCustomerOrders] = useState<IOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getAllCustomers({ search });
      setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const viewCustomerProfile = async (c: IUser) => {
    try {
      const res = await adminApi.getCustomerById(c._id);
      setSelectedCustomer(res.customer);
      setCustomerOrders(res.recentOrders || []);
    } catch {
      setSelectedCustomer(c);
      setCustomerOrders([]);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs uppercase tracking-luxury text-gold font-bold">Client Relations</span>
        <h1 className="text-2xl font-light text-dark uppercase tracking-wide mt-0.5">
          Registered Customers ({customers.length})
        </h1>
      </div>

      <div className="p-4 bg-white border border-borderSoft rounded-sm flex items-center justify-between shadow-2xs">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, phone, or email..."
            className="w-full border border-borderSoft pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
          />
          <Search className="w-4 h-4 text-subtle absolute left-3 top-2.5" />
        </div>
      </div>

      <div className="bg-white border border-borderSoft rounded-sm overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-soft/70 border-b border-borderSoft uppercase text-[11px] tracking-wider text-subtle font-semibold">
              <tr>
                <th className="py-3 px-4">Client Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSoft">
              {customers.map((c) => (
                <tr key={c._id} className="hover:bg-soft/30 transition">
                  <td className="py-3 px-4 font-semibold text-dark">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-7 h-7 rounded-full bg-soft flex items-center justify-center font-bold text-xs text-dark border border-borderSoft">
                        {c.firstName?.[0] || 'C'}
                      </div>
                      <span>{c.firstName} {c.lastName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-subtle">{c.email}</td>
                  <td className="py-3 px-4 font-mono">{c.phone}</td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Active
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => viewCustomerProfile(c)}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 border border-borderSoft hover:border-dark text-[11px] uppercase tracking-wider font-semibold rounded-xs transition bg-white"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>History</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-lg rounded-sm shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-borderSoft pb-3">
              <h3 className="text-sm uppercase tracking-widest font-bold text-dark">
                Client Profile: {selectedCustomer.firstName} {selectedCustomer.lastName}
              </h3>
              <button onClick={() => setSelectedCustomer(null)}>
                <X className="w-5 h-5 text-dark" />
              </button>
            </div>

            <div className="space-y-3 text-xs bg-soft/50 p-4 rounded-xs border border-borderSoft">
              <div className="flex items-center space-x-2 text-dark font-medium">
                <Mail className="w-3.5 h-3.5 text-gold" />
                <span>{selectedCustomer.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-dark font-medium">
                <Phone className="w-3.5 h-3.5 text-gold" />
                <span>{selectedCustomer.phone}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs uppercase tracking-wider font-bold text-dark">
                Recent Purchase History ({customerOrders.length})
              </h4>
              <div className="max-h-48 overflow-y-auto divide-y divide-borderSoft border border-borderSoft rounded-xs">
                {customerOrders.length > 0 ? (
                  customerOrders.map((ord) => (
                    <div key={ord._id} className="p-3 text-xs flex justify-between items-center bg-white">
                      <div>
                        <div className="font-mono font-bold text-dark">{ord.orderNumber}</div>
                        <div className="text-[11px] text-subtle">{formatDate(ord.createdAt)}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-dark">{formatPrice(ord.totalPrice)}</div>
                        <span className="text-[10px] uppercase font-semibold text-emerald-600 capitalize">
                          {ord.orderStatus}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-xs text-subtle">
                    No orders recorded for this client yet.
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => setSelectedCustomer(null)}
              className="w-full py-2 bg-dark text-white text-xs uppercase tracking-luxury font-semibold rounded-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
