import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Package,
  AlertTriangle,
  TrendingUp,
  Users,
  Store,
  Calendar,
  Plus,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { adminApi, DashboardStats } from '../../api/adminApi';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/formatters';

export const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [salesTrend, setSalesTrend] = useState<any[]>([]);
  const [categoryDistribution, setCategoryDistribution] = useState<any[]>([]);
  const [salesByBranch, setSalesByBranch] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const [isLoading, setIsLoading] = useState(true);

  const branchScope =
    user?.role === 'branch_admin' && user?.branchId
      ? typeof user.branchId === 'object'
        ? (user.branchId as any)._id
        : user.branchId
      : undefined;

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [ovData, trendData, catData, branchData, prodData] = await Promise.all([
        adminApi.getDashboardOverview(branchScope),
        adminApi.getSalesTrend(timeframe, branchScope),
        adminApi.getCategoryDistribution(),
        adminApi.getSalesByBranch(),
        adminApi.getTopProducts(5),
      ]);

      setStats(ovData);
      setSalesTrend(trendData);
      setCategoryDistribution(catData);
      setSalesByBranch(branchData);
      setTopProducts(prodData);
    } catch (err) {
      console.error('Dashboard load error', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user, timeframe]);

  if (isLoading || !stats) {
    return (
      <div className="py-20 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-gold border-t-transparent rounded-full mx-auto mb-3" />
        <span className="text-xs uppercase tracking-luxury text-subtle">
          Compiling executive analytics from database...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-luxury text-gold font-bold">
            Executive Operations Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-light text-dark uppercase tracking-wide mt-0.5">
            Retail &amp; Inventory Telemetry
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to="/admin/products"
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-dark text-white text-xs uppercase tracking-wider font-semibold rounded-xs hover:bg-gold transition shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Product</span>
          </Link>
          <Link
            to="/admin/inventory"
            className="inline-flex items-center space-x-1.5 px-4 py-2 border border-borderSoft bg-white text-dark text-xs uppercase tracking-wider font-semibold rounded-xs hover:bg-soft transition shadow-2xs"
          >
            <Package className="w-3.5 h-3.5" />
            <span>Stock-In</span>
          </Link>
        </div>
      </div>

      {/* 1. Complete KPI Grid (All Requirements Covered) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="p-5 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-subtle text-xs uppercase tracking-wider font-semibold">
            <span>Total Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-dark">
            {formatPrice(stats.totalRevenue)}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium flex items-center space-x-1">
            <TrendingUp className="w-3 h-3" />
            <span>All completed &amp; confirmed orders</span>
          </div>
        </div>

        {/* Today's Revenue & Orders */}
        <div className="p-5 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-subtle text-xs uppercase tracking-wider font-semibold">
            <span>Today&apos;s Revenue</span>
            <Calendar className="w-4 h-4 text-gold" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-dark">
            {formatPrice(stats.todayRevenue)}
          </div>
          <div className="text-[11px] text-subtle space-x-1">
            <span>Today&apos;s Orders: </span>
            <strong className="text-dark font-bold">{stats.todayOrders}</strong>
          </div>
        </div>

        {/* Monthly Revenue & Orders */}
        <div className="p-5 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-subtle text-xs uppercase tracking-wider font-semibold">
            <span>Monthly Revenue</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-dark">
            {formatPrice(stats.monthlyRevenue)}
          </div>
          <div className="text-[11px] text-subtle space-x-2">
            <span>Orders: <strong className="text-dark">{stats.totalOrders}</strong></span>
            <span>•</span>
            <span>Pending: <strong className="text-amber-600">{stats.pendingOrders}</strong></span>
          </div>
        </div>

        {/* Low Stock Alerts (CRITICAL HIGHLIGHT) */}
        <Link
          to="/admin/inventory?lowStockOnly=true"
          className={`p-5 rounded-sm border shadow-2xs space-y-2 transition block ${
            stats.lowStockCount > 0
              ? 'bg-amber-50/70 border-amber-300 hover:bg-amber-100/60'
              : 'bg-white border-borderSoft'
          }`}
        >
          <div className="flex items-center justify-between text-xs uppercase tracking-wider font-semibold">
            <span className={stats.lowStockCount > 0 ? 'text-amber-800' : 'text-subtle'}>
              Low Stock Warnings
            </span>
            <AlertTriangle
              className={`w-4 h-4 ${stats.lowStockCount > 0 ? 'text-amber-600' : 'text-subtle'}`}
            />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-dark">
            {stats.lowStockCount} SKUs
          </div>
          <div className="text-[11px] text-amber-700 font-medium flex items-center space-x-1">
            <span>Available &le; 5 units. Click to restock &rarr;</span>
          </div>
        </Link>
      </div>

      {/* Second Row: Products & Customers summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 bg-white border border-borderSoft rounded-sm flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-soft flex items-center justify-center text-dark">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-subtle">
                Active Catalog Garments
              </span>
              <div className="text-lg font-bold text-dark">{stats.totalProducts} Products</div>
            </div>
          </div>
          <Link to="/admin/products" className="text-xs uppercase tracking-wider text-gold font-semibold hover:underline">
            Manage &rarr;
          </Link>
        </div>

        <div className="p-4 bg-white border border-borderSoft rounded-sm flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-soft flex items-center justify-center text-dark">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-subtle">
                Registered Customers
              </span>
              <div className="text-lg font-bold text-dark">{stats.totalCustomers} Accounts</div>
            </div>
          </div>
          <Link to="/admin/customers" className="text-xs uppercase tracking-wider text-gold font-semibold hover:underline">
            View Clients &rarr;
          </Link>
        </div>
      </div>

      {/* 2. Dynamic Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Dynamic Sales Revenue Area Chart (8 cols) */}
        <div className="lg:col-span-8 p-6 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-borderSoft pb-3">
            <div>
              <h3 className="text-sm uppercase tracking-wider font-bold text-dark">
                Live Sales Revenue ({timeframe === 'weekly' ? 'Last 7 Days' : 'Last 30 Days'})
              </h3>
              <p className="text-[11px] text-subtle">
                Dynamic aggregation from confirmed and completed MongoDB orders
              </p>
            </div>
            <div className="flex border border-borderSoft rounded-xs p-0.5 text-xs">
              <button
                onClick={() => setTimeframe('weekly')}
                className={`px-3 py-1 rounded-xs uppercase tracking-wider font-medium transition ${
                  timeframe === 'weekly'
                    ? 'bg-dark text-white font-bold'
                    : 'text-subtle hover:text-dark'
                }`}
              >
                Weekly
              </button>
              <button
                onClick={() => setTimeframe('monthly')}
                className={`px-3 py-1 rounded-xs uppercase tracking-wider font-medium transition ${
                  timeframe === 'monthly'
                    ? 'bg-dark text-white font-bold'
                    : 'text-subtle hover:text-dark'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C5A46D" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#C5A46D" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#888888"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `${(val / 1000000).toFixed(0)}M`}
                />
                <Tooltip
                  formatter={(val: any) => [formatPrice(Number(val) || 0), 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#111111',
                    color: '#fff',
                    borderRadius: '4px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#C5A46D"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Sales by Category Pie Chart (4 cols) */}
        <div className="lg:col-span-4 p-6 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-4">
          <div className="border-b border-borderSoft pb-3">
            <h3 className="text-sm uppercase tracking-wider font-bold text-dark">
              Category Distribution
            </h3>
            <p className="text-[11px] text-subtle">Dynamic volume share across categories</p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [`${val}%`, 'Share']}
                  contentStyle={{
                    backgroundColor: '#111111',
                    color: '#fff',
                    borderRadius: '4px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {categoryDistribution.map((c) => (
              <div key={c.name} className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                <span className="text-subtle truncate">{c.name}:</span>
                <strong className="text-dark">{c.value}%</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Branch Performance & Top Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Branch-by-Branch Comparison */}
        <div className="p-6 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-borderSoft pb-3">
            <div className="flex items-center space-x-2">
              <Store className="w-4 h-4 text-gold" />
              <h3 className="text-sm uppercase tracking-wider font-bold text-dark">
                Branch Sales Performance
              </h3>
            </div>
            {user?.role === 'super_admin' && (
              <Link to="/admin/branches" className="text-xs text-gold hover:underline font-semibold uppercase">
                Manage Branches &rarr;
              </Link>
            )}
          </div>

          <div className="space-y-4">
            {salesByBranch.map((b) => (
              <div key={b.branchName} className="p-4 border border-borderSoft rounded-sm bg-soft/30 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-dark">{b.branchName}</span>
                  <span className="font-bold text-gold text-sm">{formatPrice(b.totalRevenue)}</span>
                </div>
                <div className="w-full bg-borderSoft h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-dark h-full rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        (b.totalRevenue / (stats.totalRevenue || 1)) * 100
                      )}%`,
                    }}
                  />
                </div>
                <div className="text-[11px] text-subtle flex justify-between">
                  <span>Completed Orders: {b.orderCount}</span>
                  <span>
                    Avg Order:{' '}
                    {formatPrice(Math.round(b.totalRevenue / (b.orderCount || 1)))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="p-6 bg-white border border-borderSoft rounded-sm shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-borderSoft pb-3">
            <h3 className="text-sm uppercase tracking-wider font-bold text-dark">
              Top Selling Garments
            </h3>
            <Link to="/admin/products" className="text-xs text-gold hover:underline font-semibold uppercase">
              All Products &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {topProducts.map((p, idx) => (
              <div
                key={p._id || idx}
                className="flex items-center justify-between p-2.5 hover:bg-soft rounded-sm transition"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 h-6 rounded-full bg-soft text-dark font-bold text-xs flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <img
                    src={p.images?.[0] || 'https://via.placeholder.com/60'}
                    alt={p.name}
                    className="w-10 h-12 object-cover rounded-xs"
                  />
                  <div>
                    <div className="text-xs font-semibold text-dark line-clamp-1">{p.name}</div>
                    <div className="text-[11px] text-subtle">
                      SKU: {p.sku} • {p.brand}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold text-dark">{p.soldCount || 0} sold</div>
                  <div className="text-[11px] text-gold font-medium">
                    {formatPrice(p.discountPrice || p.price)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
