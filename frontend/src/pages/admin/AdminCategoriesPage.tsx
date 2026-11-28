import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, FolderTree, CheckCircle } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { ICategory } from '../../types';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<ICategory | null>(null);
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getAllCategories();
      setCategories(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreate = () => {
    setEditingCat(null);
    setName('');
    setImage('https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=600');
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEdit = (cat: ICategory) => {
    setEditingCat(cat);
    setName(cat.name);
    setImage(cat.image || '');
    setIsActive(cat.isActive);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCat) {
        await adminApi.updateCategory(editingCat._id, { name, image, isActive });
      } else {
        await adminApi.createCategory({ name, image, isActive });
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving category');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deactivate this category?')) return;
    try {
      await adminApi.deleteCategory(id);
      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-luxury text-gold font-bold">Catalog Structure</span>
          <h1 className="text-2xl font-light text-dark uppercase tracking-wide mt-0.5">
            Fashion Categories ({categories.length})
          </h1>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow-sm rounded-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((c) => (
          <div key={c._id} className="bg-white border border-borderSoft rounded-sm overflow-hidden shadow-2xs group">
            <div className="aspect-[16/9] relative bg-soft overflow-hidden">
              <img
                src={c.image || 'https://via.placeholder.com/400'}
                alt={c.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute top-3 right-3 flex space-x-1">
                <button
                  onClick={() => openEdit(c)}
                  className="p-1.5 bg-white/90 rounded text-dark hover:bg-white shadow-xs"
                  title="Edit"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(c._id)}
                  className="p-1.5 bg-white/90 rounded text-red-600 hover:bg-white shadow-xs"
                  title="Deactivate"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-dark uppercase tracking-wider">{c.name}</h3>
                <div className="text-[11px] text-subtle font-mono">/{c.slug}</div>
              </div>
              {c.isActive ? (
                <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Active
                </span>
              ) : (
                <span className="text-[10px] uppercase font-bold text-subtle bg-soft px-2 py-0.5 rounded border border-borderSoft">
                  Disabled
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-sm shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-borderSoft pb-3">
              <h3 className="text-sm uppercase tracking-widest font-bold text-dark">
                {editingCat ? 'Edit Category' : 'Create Category'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-dark" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Footwear & Shoes"
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                />
              </div>

              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Cover Image URL</label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs font-mono text-[11px]"
                />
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
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
