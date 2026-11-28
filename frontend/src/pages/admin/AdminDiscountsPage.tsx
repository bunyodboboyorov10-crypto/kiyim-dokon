import React, { useState, useEffect } from 'react';
import { Plus, Percent, Trash2, Calendar, X, Tag } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { formatPrice, formatDate } from '../../utils/formatters';

export const AdminDiscountsPage: React.FC = () => {
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState(15);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );

  const fetchDiscounts = async () => {
    try {
      const data = await adminApi.getAllDiscounts();
      setDiscounts(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDiscounts();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createDiscount({
        title,
        type,
        value,
        productIds: [], // applies globally if empty
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        isActive: true,
      });
      setIsModalOpen(false);
      fetchDiscounts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error creating promotion');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this promotion?')) return;
    try {
      await adminApi.deleteDiscount(id);
      fetchDiscounts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-luxury text-gold font-bold">Marketing &amp; Promotions</span>
          <h1 className="text-2xl font-light text-dark uppercase tracking-wide mt-0.5">
            Active Campaigns &amp; Discounts ({discounts.length})
          </h1>
        </div>

        <button
          onClick={() => {
            setTitle('');
            setValue(10);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow-sm rounded-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Promotion</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {discounts.map((d) => (
          <div key={d._id} className="p-6 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-2">
                <Tag className="w-5 h-5 text-gold" />
                <h3 className="text-sm font-bold text-dark">{d.title}</h3>
              </div>
              <button onClick={() => handleDelete(d._id)} className="p-1 text-subtle hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-soft/50 rounded-xs flex items-center justify-between">
              <span className="text-xs text-subtle uppercase tracking-wider font-semibold">Benefit</span>
              <span className="text-base font-bold font-mono text-dark">
                {d.type === 'percentage' ? `${d.value}% OFF` : `-${formatPrice(d.value)}`}
              </span>
            </div>

            <div className="text-xs text-subtle space-y-1">
              <div className="flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-gold" />
                <span>Active: {formatDate(d.startDate)} – {formatDate(d.endDate)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-sm shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-borderSoft pb-3">
              <h3 className="text-sm uppercase tracking-widest font-bold text-dark">
                Create Campaign Discount
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-dark" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Campaign Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Black Friday Grand Opening"
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full border border-borderSoft p-2 rounded-xs bg-white text-dark font-medium"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Sum (UZS)</option>
                  </select>
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Value *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    className="w-full border border-borderSoft p-2 rounded-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border border-borderSoft p-2 rounded-xs"
                  />
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border border-borderSoft p-2 rounded-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-borderSoft">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-borderSoft text-xs uppercase tracking-wider font-semibold rounded-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow rounded-xs"
                >
                  Publish Discount
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
