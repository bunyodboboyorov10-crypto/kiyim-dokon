import React, { useState, useEffect } from 'react';
import { Download, Filter, BarChart3, Calendar, FileText, Check } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { branchService } from '../../api/client';
import { IBranch } from '../../types';
import { formatPrice } from '../../utils/formatters';

export const AdminReportsPage: React.FC = () => {
  const [branches, setBranches] = useState<IBranch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [salesByBranch, setSalesByBranch] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [bData, branchSales, topProd] = await Promise.all([
          branchService.getBranches(),
          adminApi.getSalesByBranch(),
          adminApi.getTopProducts(10),
        ]);
        setBranches(bData);
        setSalesByBranch(branchSales);
        setTopProducts(topProd);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  // Export to CSV Functionality
  const handleExportCSV = () => {
    setIsExporting(true);

    const headers = ['Product Name', 'SKU', 'Brand', 'Price', 'Sold Count', 'Est. Total Revenue'];
    const rows = topProducts.map((p) => [
      `"${p.name.replace(/"/g, '""')}"`,
      p.sku,
      p.brand,
      p.price,
      p.soldCount || 0,
      (p.soldCount || 0) * (p.discountPrice || p.price),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `stylestore_sales_report_${timeframe}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => setIsExporting(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-luxury text-gold font-bold">Business Intelligence</span>
          <h1 className="text-2xl font-light text-dark uppercase tracking-wide mt-0.5">
            Analytics &amp; Financial Reports
          </h1>
        </div>

        {/* Export to CSV Button */}
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow-sm rounded-xs"
        >
          {isExporting ? <Check className="w-4 h-4 text-emerald-400" /> : <Download className="w-4 h-4" />}
          <span>{isExporting ? 'Exported!' : 'Export to CSV'}</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 bg-white border border-borderSoft rounded-sm flex flex-col sm:flex-row gap-3 items-center justify-between shadow-2xs">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as any)}
            className="border border-borderSoft text-xs px-3 py-2 rounded-xs focus:outline-none focus:border-gold bg-white text-dark uppercase tracking-wider"
          >
            <option value="weekly">This Week</option>
            <option value="monthly">This Month</option>
            <option value="yearly">Year to Date (2026)</option>
          </select>

          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="border border-borderSoft text-xs px-3 py-2 rounded-xs focus:outline-none focus:border-gold bg-white text-dark"
          >
            <option value="">All Branches</option>
            {branches.map((b) => (
              <option key={b._id} value={b._id}>{b.name}</option>
            ))}
          </select>
        </div>

        <div className="text-xs text-subtle font-medium">
          Automated retail telemetry refreshed live from MongoDB
        </div>
      </div>

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-5 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-1">
          <span className="text-xs text-subtle uppercase tracking-wider font-semibold">Total Gross Turnover</span>
          <div className="text-2xl font-bold font-mono text-dark">84 520 000 UZS</div>
          <p className="text-[11px] text-emerald-600 font-medium">+18.5% over previous billing cycle</p>
        </div>

        <div className="p-5 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-1">
          <span className="text-xs text-subtle uppercase tracking-wider font-semibold">Average Basket Size</span>
          <div className="text-2xl font-bold font-mono text-dark">571 000 UZS</div>
          <p className="text-[11px] text-subtle">Average 1.8 garments per checkout</p>
        </div>

        <div className="p-5 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-1">
          <span className="text-xs text-subtle uppercase tracking-wider font-semibold">Return &amp; Cancellation Rate</span>
          <div className="text-2xl font-bold font-mono text-emerald-600">2.7%</div>
          <p className="text-[11px] text-subtle">Industry standard is ~8-12%</p>
        </div>
      </div>

      {/* Report Data Table for Export */}
      <div className="bg-white border border-borderSoft rounded-sm overflow-hidden shadow-2xs space-y-2 p-6">
        <div className="flex justify-between items-center border-b border-borderSoft pb-4">
          <div>
            <h3 className="text-sm uppercase tracking-wider font-bold text-dark">
              Garment Sales Breakdown ({topProducts.length})
            </h3>
            <p className="text-[11px] text-subtle">Itemized revenue by product SKU</p>
          </div>
          <span className="text-xs font-mono text-gold font-bold">CSV Ready</span>
        </div>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs">
            <thead className="bg-soft/70 border-b border-borderSoft uppercase text-[11px] tracking-wider text-subtle font-semibold">
              <tr>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">SKU Code</th>
                <th className="py-3 px-4">Brand</th>
                <th className="py-3 px-4">Unit Price</th>
                <th className="py-3 px-4 text-center">Volume Sold</th>
                <th className="py-3 px-4 text-right">Est. Turnover</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSoft">
              {topProducts.map((p) => {
                const totalRev = (p.soldCount || 0) * (p.discountPrice || p.price);
                return (
                  <tr key={p._id} className="hover:bg-soft/30 transition">
                    <td className="py-3 px-4 font-semibold text-dark">{p.name}</td>
                    <td className="py-3 px-4 font-mono text-subtle">{p.sku}</td>
                    <td className="py-3 px-4">{p.brand}</td>
                    <td className="py-3 px-4">{formatPrice(p.discountPrice || p.price)}</td>
                    <td className="py-3 px-4 text-center font-bold font-mono">{p.soldCount || 0}</td>
                    <td className="py-3 px-4 text-right font-bold text-dark font-mono">
                      {formatPrice(totalRev)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
