import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Shirt,
  Boxes,
  ShoppingBag,
  FolderTree,
  Building2,
  Percent,
  Users,
  BarChart3,
  LogOut,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Menu,
  Shield,
  MapPin,
  Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const role = user?.role || 'customer';

  // Navigation items with role permissions
  const navItems = [
    {
      name: 'Overview',
      path: '/admin',
      icon: LayoutDashboard,
      roles: ['super_admin', 'branch_admin'],
    },
    {
      name: 'Products',
      path: '/admin/products',
      icon: Shirt,
      roles: ['super_admin', 'branch_admin'],
    },
    {
      name: 'Inventory & Stock',
      path: '/admin/inventory',
      icon: Boxes,
      roles: ['super_admin', 'branch_admin', 'warehouse_manager'],
    },
    {
      name: 'Orders',
      path: '/admin/orders',
      icon: ShoppingBag,
      roles: ['super_admin', 'branch_admin'],
    },
    {
      name: 'Categories',
      path: '/admin/categories',
      icon: FolderTree,
      roles: ['super_admin'],
    },
    {
      name: 'Branches',
      path: '/admin/branches',
      icon: Building2,
      roles: ['super_admin'],
    },
    {
      name: 'Promotions',
      path: '/admin/discounts',
      icon: Percent,
      roles: ['super_admin'],
    },
    {
      name: 'Customers',
      path: '/admin/customers',
      icon: Users,
      roles: ['super_admin', 'branch_admin'],
    },
    {
      name: 'Analytics & Reports',
      path: '/admin/reports',
      icon: BarChart3,
      roles: ['super_admin', 'branch_admin'],
    },
  ];

  const visibleNav = navItems.filter((item) => item.roles.includes(role));

  const getRoleBadgeColor = () => {
    switch (role) {
      case 'super_admin':
        return 'bg-purple-900/60 text-purple-300 border-purple-700';
      case 'branch_admin':
        return 'bg-gold/20 text-gold border-gold/40';
      case 'warehouse_manager':
        return 'bg-amber-900/60 text-amber-300 border-amber-700';
      default:
        return 'bg-dark-light text-white border-white/20';
    }
  };

  const branchName =
    user?.branchId && typeof user.branchId === 'object'
      ? (user.branchId as any).name
      : role === 'super_admin'
      ? 'All Branches (Enterprise)'
      : 'Assigned Branch';

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex">
      {/* 1. Dark Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-[#111111] text-white flex flex-col transition-all duration-300 border-r border-white/10 ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10">
          {!isCollapsed && (
            <Link to="/admin" className="flex items-center space-x-1.5">
              <span className="text-base font-bold tracking-widest text-white uppercase">STYLESTORE</span>
              <span className="text-gold text-sm">✦</span>
              <span className="text-[10px] bg-white/10 text-white/70 px-1.5 py-0.5 rounded uppercase tracking-wider ml-1">
                Admin
              </span>
            </Link>
          )}

          {isCollapsed && (
            <div className="w-full text-center font-bold text-gold text-lg">✦</div>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-1.5 text-white/60 hover:text-white rounded hover:bg-white/10 transition"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* User Scope Info Banner */}
        <div className="p-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-gold/20 text-gold flex items-center justify-center font-bold text-xs flex-shrink-0">
              {user?.firstName?.[0] || 'A'}
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-white truncate">
                  {user?.firstName} {user?.lastName}
                </div>
                <div className="flex items-center space-x-1 mt-0.5">
                  <span
                    className={`text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.2 rounded border ${getRoleBadgeColor()}`}
                  >
                    {role.replace('_', ' ')}
                  </span>
                </div>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <div className="mt-3 text-[11px] text-white/60 flex items-center space-x-1.5 bg-white/5 p-2 rounded-xs">
              <MapPin className="w-3.5 h-3.5 text-gold flex-shrink-0" />
              <span className="truncate">{branchName}</span>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/admin'}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2.5 rounded-sm text-xs font-medium uppercase tracking-wider transition ${
                    isActive
                      ? 'bg-gold text-dark font-bold shadow-sm'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`
                }
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {!isCollapsed && <span>{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            className="flex items-center space-x-2 text-xs text-white/60 hover:text-white transition p-2 rounded hover:bg-white/5"
            title="Public Storefront"
          >
            <ExternalLink className="w-4 h-4 text-gold flex-shrink-0" />
            {!isCollapsed && <span>View Storefront</span>}
          </Link>

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center space-x-2 text-xs text-red-400 hover:text-red-300 transition p-2 rounded hover:bg-red-500/10"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* 2. Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          isCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-borderSoft px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className="lg:hidden p-2 text-dark hover:text-gold"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs uppercase tracking-wider text-subtle hidden sm:block">
              STYLESTORE Enterprise Operations Console
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-dark">{user?.firstName} {user?.lastName}</div>
              <div className="text-[10px] text-gold font-medium uppercase tracking-wider">{branchName}</div>
            </div>

            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-2 text-subtle hover:text-red-600 transition"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Dynamic Nested Route View */}
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
