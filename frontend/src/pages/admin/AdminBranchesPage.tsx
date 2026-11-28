import React, { useState, useEffect } from 'react';
import { Plus, Building2, MapPin, Phone, Clock, Edit2, Trash2, X, Store } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { IBranch } from '../../types';

export const AdminBranchesPage: React.FC = () => {
  const [branches, setBranches] = useState<IBranch[]>([]);
  const [salesData, setSalesData] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<IBranch | null>(null);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [workingHours, setWorkingHours] = useState('09:00 - 22:00');

  const fetchBranches = async () => {
    try {
      const [list, sales] = await Promise.all([
        adminApi.getAllBranches(),
        adminApi.getSalesByBranch(),
      ]);
      setBranches(list);
      setSalesData(sales);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const openCreate = () => {
    setEditingBranch(null);
    setName('');
    setAddress('');
    setPhone('+998 71 200 ');
    setWorkingHours('09:00 - 22:00');
    setIsModalOpen(true);
  };

  const openEdit = (b: IBranch) => {
    setEditingBranch(b);
    setName(b.name);
    setAddress(b.address);
    setPhone(b.phone);
    setWorkingHours(b.workingHours);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBranch) {
        await adminApi.updateBranch(editingBranch._id, { name, address, phone, workingHours });
      } else {
        await adminApi.createBranch({ name, address, phone, workingHours });
      }
      setIsModalOpen(false);
      fetchBranches();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving branch');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deactivate this branch?')) return;
    try {
      await adminApi.deleteBranch(id);
      fetchBranches();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-luxury text-gold font-bold">Physical Retail Network</span>
          <h1 className="text-2xl font-light text-dark uppercase tracking-wide mt-0.5">
            Store Branches ({branches.length})
          </h1>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow-sm rounded-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Branch</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {branches.map((b) => {
          const stats = salesData.find((s) => s.branchName.toLowerCase().includes(b.name.toLowerCase().split(' ')[1] || ''));
          return (
            <div key={b._id} className="p-6 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2.5">
                  <Store className="w-5 h-5 text-gold flex-shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-dark uppercase tracking-wider">{b.name}</h3>
                    <div className="text-[10px] text-emerald-600 font-semibold uppercase">Operational &bull; Live Inventory Sync</div>
                  </div>
                </div>

                <div className="flex space-x-1">
                  <button onClick={() => openEdit(b)} className="p-1.5 text-subtle hover:text-dark">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(b._id)} className="p-1.5 text-subtle hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs text-subtle border-t border-borderSoft pt-3">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                  <span>{b.address}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                  <span>{b.phone}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-3.5 h-3.5 text-gold flex-shrink-0" />
                  <span>{b.workingHours}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-sm shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-borderSoft pb-3">
              <h3 className="text-sm uppercase tracking-widest font-bold text-dark">
                {editingBranch ? 'Edit Branch' : 'Add Store Branch'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-dark" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Branch Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. STYLESTORE Chilonzor Branch"
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                />
              </div>

              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Physical Address *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Chilonzor 9-kvartal, Tashkent"
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                  />
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Hours</label>
                  <input
                    type="text"
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-borderSoft">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-borderSoft text-dark text-xs uppercase tracking-wider font-semibold rounded-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow rounded-xs"
                >
                  Save Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
