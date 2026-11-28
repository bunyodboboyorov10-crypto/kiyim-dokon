import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  X,
  Layers,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { categoryService } from '../../api/client';
import { IProduct, ICategory, IVariant } from '../../types';
import { formatPrice, handleImageError } from '../../utils/formatters';

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Modal State (Create or Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<IProduct | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sku, setSku] = useState('');
  const [brand, setBrand] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [gender, setGender] = useState<'men' | 'women' | 'kids' | 'unisex'>('men');
  const [season, setSeason] = useState<'spring' | 'summer' | 'autumn' | 'winter' | 'all'>('all');
  const [price, setPrice] = useState<number>(450000);
  const [discountPrice, setDiscountPrice] = useState<number | undefined>(undefined);
  const [imagesInput, setImagesInput] = useState('');
  const [variants, setVariants] = useState<IVariant[]>([
    { color: 'Black', size: 'M', variantSku: 'SKU-BLK-M' },
    { color: 'Black', size: 'L', variantSku: 'SKU-BLK-L' },
  ]);
  const [isActive, setIsActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        adminApi.getAllProducts({ search, category: selectedCategory }),
        categoryService.getCategories(),
      ]);
      setProducts(prodRes.products);
      setCategories(catRes);
      if (catRes.length > 0 && !categoryId) {
        setCategoryId(catRes[0]._id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, selectedCategory]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setSku(`STY-${Date.now().toString().slice(-4)}`);
    setBrand('Massimo Dutti');
    setGender('men');
    setSeason('all');
    setPrice(450000);
    setDiscountPrice(undefined);
    setImagesInput('https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600');
    setVariants([
      { color: 'White', size: 'M', variantSku: 'VAR-WHT-M' },
      { color: 'White', size: 'L', variantSku: 'VAR-WHT-L' },
    ]);
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (p: IProduct) => {
    setEditingProduct(p);
    setName(p.name);
    setDescription(p.description);
    setSku(p.sku);
    setBrand(p.brand);
    const catId = typeof p.categoryId === 'object' ? (p.categoryId as any)._id : p.categoryId;
    setCategoryId(catId);
    setGender(p.gender);
    setSeason(p.season);
    setPrice(p.price);
    setDiscountPrice(p.discountPrice);
    setImagesInput(p.images.join('\n'));
    setVariants(p.variants);
    setIsActive(p.isActive);
    setIsModalOpen(true);
  };

  const addVariantRow = () => {
    setVariants((prev) => [
      ...prev,
      { color: 'Black', size: 'M', variantSku: `${sku}-${Date.now().toString().slice(-3)}` },
    ]);
  };

  const removeVariantRow = (index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const images = imagesInput
        .split('\n')
        .map((url) => url.trim())
        .filter(Boolean);

      const payload = {
        name,
        description,
        sku,
        brand,
        categoryId,
        gender,
        season,
        price,
        discountPrice: discountPrice || undefined,
        images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600'],
        variants,
        isActive,
      };

      if (editingProduct) {
        await adminApi.updateProduct(editingProduct._id, payload);
      } else {
        await adminApi.createProduct(payload);
      }

      setIsModalOpen(false);
      await fetchProducts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (p: IProduct) => {
    try {
      if (p.isActive) {
        // Soft delete
        await adminApi.deleteProduct(p._id);
      } else {
        await adminApi.updateProduct(p._id, { isActive: true });
      }
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (statusFilter === 'active') return p.isActive;
    if (statusFilter === 'inactive') return !p.isActive;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-luxury text-gold font-bold">Catalog Management</span>
          <h1 className="text-2xl font-light text-dark uppercase tracking-wide mt-0.5">
            Products &amp; Garments ({products.length})
          </h1>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow-sm rounded-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white border border-borderSoft rounded-sm flex flex-col sm:flex-row gap-3 items-center justify-between shadow-2xs">
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, SKU, brand..."
            className="w-full border border-borderSoft pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
          />
          <Search className="w-4 h-4 text-subtle absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-borderSoft text-xs px-3 py-2 rounded-xs focus:outline-none focus:border-gold text-dark bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="border border-borderSoft text-xs px-3 py-2 rounded-xs focus:outline-none focus:border-gold text-dark bg-white"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Archived / Soft-Deleted</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-borderSoft rounded-sm overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-soft/70 border-b border-borderSoft uppercase text-[11px] tracking-wider text-subtle font-semibold">
              <tr>
                <th className="py-3 px-4">Garment</th>
                <th className="py-3 px-4">SKU / Brand</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Variants</th>
                <th className="py-3 px-4">Sales</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSoft">
              {filteredProducts.map((p) => (
                <tr key={p._id} className="hover:bg-soft/30 transition">
                  {/* Image + Title */}
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-3">
                      <img
                        src={p.images?.[0] || 'https://via.placeholder.com/60'}
                        alt={p.name}
                        onError={handleImageError}
                        className="w-12 h-14 object-cover rounded-xs border border-borderSoft flex-shrink-0"
                      />
                      <div>
                        <div className="font-semibold text-dark line-clamp-1">{p.name}</div>
                        <div className="text-[11px] text-subtle capitalize">
                          {p.gender} • {p.season}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* SKU & Brand */}
                  <td className="py-3 px-4 font-mono">
                    <div className="font-semibold text-dark">{p.sku}</div>
                    <div className="text-subtle font-sans text-[11px]">{p.brand}</div>
                  </td>

                  {/* Price */}
                  <td className="py-3 px-4">
                    <div className="font-bold text-dark">{formatPrice(p.discountPrice || p.price)}</div>
                    {p.discountPrice && (
                      <div className="text-[10px] text-subtle line-through">{formatPrice(p.price)}</div>
                    )}
                  </td>

                  {/* Variants */}
                  <td className="py-3 px-4">
                    <span className="bg-soft px-2 py-1 rounded text-[11px] border border-borderSoft">
                      {p.variants.length} combinations
                    </span>
                  </td>

                  {/* Sold count */}
                  <td className="py-3 px-4 font-semibold text-dark">{p.soldCount || 0} pcs</td>

                  {/* Active / Soft Delete status */}
                  <td className="py-3 px-4">
                    {p.isActive ? (
                      <span className="inline-flex items-center space-x-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-semibold border border-emerald-200">
                        <CheckCircle className="w-3 h-3" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-red-700 bg-red-50 px-2 py-0.5 rounded text-[11px] font-semibold border border-red-200">
                        <XCircle className="w-3 h-3" />
                        <span>Soft-Deleted</span>
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => openEditModal(p)}
                        className="p-1.5 text-subtle hover:text-dark hover:bg-soft rounded transition"
                        title="Edit Product"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleActive(p)}
                        className={`p-1.5 rounded transition ${
                          p.isActive
                            ? 'text-subtle hover:text-red-600 hover:bg-red-50'
                            : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                        title={p.isActive ? 'Soft Delete / Deactivate' : 'Restore Product'}
                      >
                        {p.isActive ? <Trash2 className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-sm shadow-2xl p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-borderSoft pb-4">
              <h3 className="text-sm uppercase tracking-widest font-bold text-dark">
                {editingProduct ? 'Edit Product' : 'Create New Fashion Product'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-dark" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Italian Wool Double-Breasted Coat"
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                  />
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">
                    SKU Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="STY-COAT-002"
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs uppercase font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Brand</label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                  />
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Department</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white"
                  >
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="kids">Kids</option>
                    <option value="unisex">Unisex</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Regular Price (UZS) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                  />
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Discount Price (UZS)</label>
                  <input
                    type="number"
                    min={0}
                    value={discountPrice || ''}
                    onChange={(e) => setDiscountPrice(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="Leave empty if no sale"
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                  />
                </div>
              </div>

              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                />
              </div>

              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">
                  Image URLs (1 per line)
                </label>
                <textarea
                  rows={2}
                  value={imagesInput}
                  onChange={(e) => setImagesInput(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs font-mono text-[11px]"
                />
              </div>

              {/* Dynamic Variants Builder */}
              <div className="border border-borderSoft rounded-sm p-4 bg-soft/40 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="uppercase tracking-wider font-bold text-dark">
                    Variants (Color &amp; Size Combinations)
                  </span>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="text-xs text-gold hover:underline font-bold"
                  >
                    + Add Variant
                  </button>
                </div>

                <div className="space-y-2">
                  {variants.map((v, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Color (e.g. Black)"
                        value={v.color}
                        onChange={(e) => {
                          const updated = [...variants];
                          updated[idx].color = e.target.value;
                          setVariants(updated);
                        }}
                        className="w-1/3 border border-borderSoft p-1.5 rounded-xs bg-white text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Size (e.g. M, 42)"
                        value={v.size}
                        onChange={(e) => {
                          const updated = [...variants];
                          updated[idx].size = e.target.value;
                          setVariants(updated);
                        }}
                        className="w-1/3 border border-borderSoft p-1.5 rounded-xs bg-white text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Variant SKU"
                        value={v.variantSku}
                        onChange={(e) => {
                          const updated = [...variants];
                          updated[idx].variantSku = e.target.value;
                          setVariants(updated);
                        }}
                        className="w-1/3 border border-borderSoft p-1.5 rounded-xs bg-white text-xs font-mono"
                      />
                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariantRow(idx)}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-borderSoft">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-borderSoft text-dark text-xs uppercase tracking-wider font-semibold rounded-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow rounded-xs"
                >
                  {isSaving ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
