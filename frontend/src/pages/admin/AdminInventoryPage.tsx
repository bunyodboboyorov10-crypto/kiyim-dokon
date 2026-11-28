import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Boxes,
  Plus,
  Minus,
  ArrowRightLeft,
  AlertTriangle,
  History,
  CheckCircle,
  X,
  Search,
  Filter,
} from 'lucide-react';
import { adminApi, InventoryLogItem } from '../../api/adminApi';
import { productService, branchService } from '../../api/client';
import { IInventoryItem, IProduct, IBranch } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatters';

export const AdminInventoryPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'matrix';
  const initialLowStock = searchParams.get('lowStockOnly') === 'true';

  const [inventory, setInventory] = useState<IInventoryItem[]>([]);
  const [logs, setLogs] = useState<InventoryLogItem[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [branches, setBranches] = useState<IBranch[]>([]);

  const [search, setSearch] = useState('');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState('');
  const [lowStockFilter, setLowStockFilter] = useState(initialLowStock);
  const [isLoading, setIsLoading] = useState(true);

  // Stock Adjustment Modal
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [selectedBranch, setSelectedBranch] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [adjustQty, setAdjustQty] = useState<number>(10);
  const [adjustAction, setAdjustAction] = useState<'stock_in' | 'stock_out' | 'manual_adjustment'>('stock_in');
  const [adjustNote, setAdjustNote] = useState('');
  const [isSubmittingAdjust, setIsSubmittingAdjust] = useState(false);

  // Transfer Modal
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [fromBranchId, setFromBranchId] = useState('');
  const [toBranchId, setToBranchId] = useState('');
  const [transferQty, setTransferQty] = useState(5);
  const [isSubmittingTransfer, setIsSubmittingTransfer] = useState(false);

  const fetchInventoryData = async () => {
    setIsLoading(true);
    try {
      const [invData, logData, prodRes, branchData] = await Promise.all([
        adminApi.getInventory({
          branchId: selectedBranchFilter || undefined,
          lowStockOnly: lowStockFilter ? 'true' : undefined,
        }),
        adminApi.getInventoryLogs({ branchId: selectedBranchFilter || undefined }),
        productService.getProducts({ limit: 50 }),
        branchService.getBranches(),
      ]);

      setInventory(invData);
      setLogs(logData);
      setProducts(prodRes.products);
      setBranches(branchData);

      if (prodRes.products.length > 0 && !selectedProduct) {
        setSelectedProduct(prodRes.products[0]._id);
        if (prodRes.products[0].variants.length > 0) {
          setSelectedColor(prodRes.products[0].variants[0].color);
          setSelectedSize(prodRes.products[0].variants[0].size);
        }
      }

      if (branchData.length > 0 && !selectedBranch) {
        const defaultBranch =
          user?.branchId && typeof user.branchId === 'string'
            ? user.branchId
            : branchData[0]._id;
        setSelectedBranch(defaultBranch);
        setFromBranchId(branchData[0]._id);
        if (branchData.length > 1) {
          setToBranchId(branchData[1]._id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, [selectedBranchFilter, lowStockFilter]);

  const handleProductSelect = (pId: string) => {
    setSelectedProduct(pId);
    const prod = products.find((p) => p._id === pId);
    if (prod && prod.variants.length > 0) {
      setSelectedColor(prod.variants[0].color);
      setSelectedSize(prod.variants[0].size);
    }
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingAdjust(true);
    try {
      await adminApi.adjustStock({
        productId: selectedProduct,
        branchId: selectedBranch,
        color: selectedColor,
        size: selectedSize,
        quantity: adjustQty,
        action: adjustAction,
        note: adjustNote,
      });

      setIsAdjustModalOpen(false);
      setAdjustNote('');
      await fetchInventoryData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error adjusting stock');
    } finally {
      setIsSubmittingAdjust(false);
    }
  };

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fromBranchId === toBranchId) {
      alert('Source and destination branches cannot be the same');
      return;
    }
    setIsSubmittingTransfer(true);
    try {
      await adminApi.transferStock({
        productId: selectedProduct,
        fromBranchId,
        toBranchId,
        color: selectedColor,
        size: selectedSize,
        quantity: transferQty,
        note: `Inter-branch stock rebalance`,
      });

      setIsTransferModalOpen(false);
      await fetchInventoryData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error transferring stock');
    } finally {
      setIsSubmittingTransfer(false);
    }
  };

  const currentProdVariants = products.find((p) => p._id === selectedProduct)?.variants || [];
  const variantColors = Array.from(new Set(currentProdVariants.map((v) => v.color)));
  const variantSizes = Array.from(new Set(currentProdVariants.map((v) => v.size)));

  const filteredInventory = inventory.filter((item) => {
    const prodName = typeof item.productId === 'object' ? (item.productId as any).name : '';
    const sku = typeof item.productId === 'object' ? (item.productId as any).sku : '';
    const q = search.toLowerCase();
    return prodName.toLowerCase().includes(q) || sku.toLowerCase().includes(q) || item.color.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-luxury text-gold font-bold">Stock Control Core</span>
          <h1 className="text-2xl font-light text-dark uppercase tracking-wide mt-0.5">
            Multi-Branch Inventory Matrix
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              setAdjustAction('stock_in');
              setIsAdjustModalOpen(true);
            }}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow-sm rounded-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Stock-In</span>
          </button>

          <button
            onClick={() => {
              setAdjustAction('stock_out');
              setIsAdjustModalOpen(true);
            }}
            className="inline-flex items-center space-x-1.5 px-4 py-2 border border-borderSoft bg-white text-dark text-xs uppercase tracking-luxury font-semibold hover:bg-soft transition rounded-xs"
          >
            <Minus className="w-4 h-4" />
            <span>Stock-Out</span>
          </button>

          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="inline-flex items-center space-x-1.5 px-4 py-2 border border-gold text-gold-dark hover:bg-gold/10 text-xs uppercase tracking-luxury font-semibold transition rounded-xs"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Transfer</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-borderSoft space-x-6 text-xs uppercase tracking-luxury font-semibold">
        <button
          onClick={() => setSearchParams({ tab: 'matrix' })}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'matrix' ? 'border-dark text-dark' : 'border-transparent text-subtle hover:text-dark'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>Stock Matrix Table ({inventory.length})</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'logs' })}
          className={`pb-3 flex items-center space-x-2 border-b-2 transition ${
            activeTab === 'logs' ? 'border-dark text-dark' : 'border-transparent text-subtle hover:text-dark'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Audit Logs ({logs.length})</span>
        </button>
      </div>

      {/* TAB 1: STOCK MATRIX */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="p-4 bg-white border border-borderSoft rounded-sm flex flex-col sm:flex-row gap-3 items-center justify-between shadow-2xs">
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search garment or variant..."
                className="w-full border border-borderSoft pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
              />
              <Search className="w-4 h-4 text-subtle absolute left-3 top-2.5" />
            </div>

            <div className="flex items-center space-x-3 w-full sm:w-auto">
              {user?.role === 'super_admin' && (
                <select
                  value={selectedBranchFilter}
                  onChange={(e) => setSelectedBranchFilter(e.target.value)}
                  className="border border-borderSoft text-xs px-3 py-2 rounded-xs focus:outline-none focus:border-gold bg-white text-dark"
                >
                  <option value="">All Branches</option>
                  {branches.map((b) => (
                    <option key={b._id} value={b._id}>{b.name}</option>
                  ))}
                </select>
              )}

              <label className="flex items-center space-x-2 cursor-pointer text-xs font-semibold text-dark">
                <input
                  type="checkbox"
                  checked={lowStockFilter}
                  onChange={(e) => setLowStockFilter(e.target.checked)}
                  className="rounded accent-amber-500 w-4 h-4"
                />
                <span className="uppercase tracking-wider">Low Stock Only (&le; 5)</span>
              </label>
            </div>
          </div>

          {/* Matrix Table */}
          <div className="bg-white border border-borderSoft rounded-sm overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-soft/70 border-b border-borderSoft uppercase text-[11px] tracking-wider text-subtle font-semibold">
                  <tr>
                    <th className="py-3 px-4">Garment SKU</th>
                    <th className="py-3 px-4">Branch</th>
                    <th className="py-3 px-4">Variant (Color / Size)</th>
                    <th className="py-3 px-4 text-center">Physical Stock</th>
                    <th className="py-3 px-4 text-center">Reserved</th>
                    <th className="py-3 px-4 text-center">Available to Buy</th>
                    <th className="py-3 px-4">Stock Health</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderSoft">
                  {filteredInventory.map((item) => {
                    const product = typeof item.productId === 'object' ? (item.productId as any) : null;
                    const branch = typeof item.branchId === 'object' ? (item.branchId as any) : null;
                    const available = Math.max(0, item.stock - item.reservedStock);
                    const isLowStock = available <= (item.lowStockThreshold || 5);

                    return (
                      <tr key={item._id} className="hover:bg-soft/30 transition">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-dark">{product?.name || 'Garment'}</div>
                          <div className="text-subtle font-mono text-[11px]">{product?.sku || 'SKU'}</div>
                        </td>

                        <td className="py-3 px-4 font-medium text-dark">
                          {branch?.name || 'Main Branch'}
                        </td>

                        <td className="py-3 px-4">
                          <span className="font-semibold text-dark">{item.color}</span> • <span className="font-mono text-dark">{item.size}</span>
                        </td>

                        <td className="py-3 px-4 text-center font-bold text-dark font-mono text-sm">
                          {item.stock}
                        </td>

                        <td className="py-3 px-4 text-center font-bold text-amber-700 font-mono text-sm">
                          {item.reservedStock}
                        </td>

                        <td className="py-3 px-4 text-center font-bold text-emerald-700 font-mono text-sm">
                          {available}
                        </td>

                        <td className="py-3 px-4">
                          {isLowStock ? (
                            <span className="inline-flex items-center space-x-1 text-amber-800 bg-amber-50 px-2 py-0.5 rounded text-[11px] font-bold border border-amber-300">
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              <span>Restock Needed (&le; 5)</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-semibold border border-emerald-200">
                              <CheckCircle className="w-3 h-3 text-emerald-600" />
                              <span>Optimal Level</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INVENTORY AUDIT LOGS */}
      {activeTab === 'logs' && (
        <div className="bg-white border border-borderSoft rounded-sm overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-soft/70 border-b border-borderSoft uppercase text-[11px] tracking-wider text-subtle font-semibold">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Garment SKU</th>
                  <th className="py-3 px-4">Branch</th>
                  <th className="py-3 px-4">Variant</th>
                  <th className="py-3 px-4 text-center">Previous</th>
                  <th className="py-3 px-4 text-center">Adjustment</th>
                  <th className="py-3 px-4 text-center">New Stock</th>
                  <th className="py-3 px-4">Reason &amp; Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSoft">
                {logs.map((log) => {
                  const product = typeof log.productId === 'object' ? (log.productId as any) : null;
                  const branch = typeof log.branchId === 'object' ? (log.branchId as any) : null;

                  return (
                    <tr key={log._id} className="hover:bg-soft/30 transition">
                      <td className="py-3 px-4 text-subtle text-[11px] whitespace-nowrap">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="py-3 px-4 font-medium text-dark">
                        {product?.name || 'Garment'} ({product?.sku})
                      </td>
                      <td className="py-3 px-4 text-dark font-medium">{branch?.name}</td>
                      <td className="py-3 px-4">{log.color} • {log.size}</td>
                      <td className="py-3 px-4 text-center font-mono text-subtle">{log.previousStock}</td>
                      <td className="py-3 px-4 text-center font-mono font-bold">
                        <span className={log.change >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                          {log.change >= 0 ? `+${log.change}` : log.change}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-dark">{log.newStock}</td>
                      <td className="py-3 px-4">
                        <span className="uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-soft border border-borderSoft text-dark block w-fit">
                          {log.reason.replace('_', ' ')}
                        </span>
                        {log.note && <div className="text-[11px] text-subtle mt-0.5">{log.note}</div>}
                        {log.createdBy && (
                          <div className="text-[10px] text-gold-dark mt-0.5">
                            By: {log.createdBy.firstName} ({log.createdBy.role})
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 1. Stock Adjustment Modal */}
      {isAdjustModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-lg rounded-sm shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-borderSoft pb-3">
              <h3 className="text-sm uppercase tracking-widest font-bold text-dark">
                {adjustAction === 'stock_in' ? 'Stock-In / Receive Items' : 'Stock-Out / Write-off'}
              </h3>
              <button onClick={() => setIsAdjustModalOpen(false)}>
                <X className="w-5 h-5 text-dark" />
              </button>
            </div>

            <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Target Branch *</label>
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white text-dark"
                >
                  {branches.map((b) => (
                    <option key={b._id} value={b._id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Product *</label>
                <select
                  value={selectedProduct}
                  onChange={(e) => handleProductSelect(e.target.value)}
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white text-dark"
                >
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Color *</label>
                  <select
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white text-dark"
                  >
                    {variantColors.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Size *</label>
                  <select
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white text-dark"
                  >
                    {variantSizes.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Quantity *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(Number(e.target.value))}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Action Type</label>
                  <select
                    value={adjustAction}
                    onChange={(e) => setAdjustAction(e.target.value as any)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white text-dark font-medium"
                  >
                    <option value="stock_in">Stock-In (Restock)</option>
                    <option value="stock_out">Stock-Out (Deduction)</option>
                    <option value="manual_adjustment">Manual Recount Adjustment</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Internal Note / Invoice Ref</label>
                <input
                  type="text"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder="e.g. Received shipment from Milan logistics batch #4401"
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-borderSoft">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-4 py-2 border border-borderSoft text-xs uppercase tracking-wider font-semibold rounded-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAdjust}
                  className="px-6 py-2 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow rounded-xs"
                >
                  {isSubmittingAdjust ? 'Updating Stock...' : 'Save Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Transfer Modal */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-lg rounded-sm shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-borderSoft pb-3">
              <h3 className="text-sm uppercase tracking-widest font-bold text-dark">
                Inter-Branch Stock Transfer
              </h3>
              <button onClick={() => setIsTransferModalOpen(false)}>
                <X className="w-5 h-5 text-dark" />
              </button>
            </div>

            <form onSubmit={handleTransferSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">From Branch</label>
                  <select
                    value={fromBranchId}
                    onChange={(e) => setFromBranchId(e.target.value)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white text-dark"
                  >
                    {branches.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">To Branch</label>
                  <select
                    value={toBranchId}
                    onChange={(e) => setToBranchId(e.target.value)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white text-dark"
                  >
                    {branches.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Product</label>
                <select
                  value={selectedProduct}
                  onChange={(e) => handleProductSelect(e.target.value)}
                  className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white text-dark"
                >
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Color</label>
                  <select
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white"
                  >
                    {variantColors.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Size</label>
                  <select
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs bg-white"
                  >
                    {variantSizes.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="uppercase tracking-wider font-semibold text-subtle block mb-1">Transfer Qty</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={transferQty}
                    onChange={(e) => setTransferQty(Number(e.target.value))}
                    className="w-full border border-borderSoft p-2 focus:outline-none focus:border-gold rounded-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-borderSoft">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-4 py-2 border border-borderSoft text-xs uppercase tracking-wider font-semibold rounded-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingTransfer}
                  className="px-6 py-2 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow rounded-xs"
                >
                  {isSubmittingTransfer ? 'Processing Transfer...' : 'Execute Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
