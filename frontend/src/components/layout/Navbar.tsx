import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Search,
  User,
  Menu,
  X,
  LogOut,
  MapPin,
  ChevronDown,
  Package,
  Shield,
  Phone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { SearchModal } from './SearchModal';
import { CartDrawer } from './CartDrawer';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { itemCount, setIsCartOpen } = useCart();
  const { favoritesCount } = useFavorites();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentDept = (searchParams.get('department') || searchParams.get('gender') || '').toLowerCase();
  const isContactActive = location.pathname === '/contact';

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  const navLinks = [
    {
      name: 'Home',
      path: '/',
      isActive: location.pathname === '/',
    },
    {
      name: 'Men',
      path: '/catalog?department=Men',
      isActive: location.pathname === '/catalog' && currentDept === 'men',
    },
    {
      name: 'Women',
      path: '/catalog?department=Women',
      isActive: location.pathname === '/catalog' && currentDept === 'women',
    },
    {
      name: 'Kids',
      path: '/catalog?department=Kids',
      isActive: location.pathname === '/catalog' && currentDept === 'kids',
    },
    {
      name: 'About Store',
      path: '/about',
      isActive: location.pathname === '/about',
    },
  ];

  // Close user dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setIsUserDropdownOpen(false);
      }
    };
    if (isUserDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isUserDropdownOpen]);

  const userInitials = user
    ? (user.firstName && user.lastName
        ? `${user.firstName[0]}${user.lastName[0]}`
        : user.firstName
        ? user.firstName[0]
        : user.email
        ? user.email[0]
        : 'U'
      ).toUpperCase()
    : '';

  const userDisplayName = user
    ? user.firstName || (user.email ? user.email.split('@')[0] : 'Client')
    : '';

  const isAdminRole = user && ['super_admin', 'branch_admin', 'warehouse_manager'].includes(user.role);

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-dark text-white text-[11px] py-2 px-4 text-center font-medium tracking-luxury uppercase border-b border-white/10 flex items-center justify-center space-x-2">
        <MapPin className="w-3 h-3 text-gold inline" />
        <span>Chilonzor &amp; Yunusobod Branches open daily 09:00 - 22:00 • Fast Delivery Across Tashkent</span>
      </div>

      {/* Main Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-[#FFF8EA]/95 backdrop-blur-md border-b border-[#E8D8BC] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-dark hover:text-gold transition"
              title="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Brand Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex flex-col items-start group">
              <span className="text-xl sm:text-2xl font-light tracking-[0.25em] text-dark uppercase group-hover:text-gold transition">
                Style<span className="font-semibold text-gold">Store</span>
              </span>
              <span className="text-[9px] tracking-[0.35em] text-subtle uppercase -mt-1 font-medium">
                Tashkent Luxury
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-xs uppercase tracking-luxury font-medium transition py-2 relative group hover:text-gold ${
                  link.isActive ? 'text-gold font-bold' : 'text-dark'
                }`}
              >
                <span className="relative z-10">{link.name}</span>
                <span
                  className={`absolute bottom-0 left-0 h-[2px] bg-gold rounded-full transition-all duration-300 ease-out ${
                    link.isActive
                      ? 'w-full opacity-100 shadow-[0_0_6px_rgba(197,164,109,0.5)]'
                      : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-100'
                  }`}
                />
              </Link>
            ))}
          </nav>

          {/* Action Utilities (Search, Favorites, Cart, Auth) */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Search Trigger */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-dark hover:text-gold transition"
              title="Search Products"
            >
              <Search className="w-5 h-5 stroke-[1.5]" />
            </button>

            {/* Favorites Icon */}
            <Link
              to="/favorites"
              className="p-2 text-dark hover:text-gold transition relative"
              title="Saved Favorites"
            >
              <Heart className="w-5 h-5 stroke-[1.5]" />
              {favoritesCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-gold text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {favoritesCount}
                </span>
              )}
            </Link>

            {/* Cart Icon */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="p-2 text-dark hover:text-gold transition relative"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
              {itemCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-dark text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>

            {/* User Profile / Auth State & Compact Phone Icon */}
            <div className="flex items-center gap-[3px]">
              {user ? (
                <div className="relative" ref={userDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="flex items-center space-x-2 p-1 rounded-full hover:bg-neutral-100 transition group focus:outline-none"
                  >
                    {user.avatar && !avatarError ? (
                      <img
                        src={user.avatar}
                        alt={user.firstName || userDisplayName}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="w-9 h-9 rounded-full object-cover border border-[#C5A46D] shadow-sm cursor-pointer"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#111111] text-white border border-[#C5A46D] flex items-center justify-center text-xs font-bold tracking-wider shadow-sm cursor-pointer">
                        {userInitials}
                      </div>
                    )}
                    <span className="hidden md:inline font-medium text-xs tracking-wide text-dark group-hover:text-gold transition max-w-[100px] truncate">
                      {userDisplayName}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${
                        isUserDropdownOpen ? 'rotate-180 text-gold' : ''
                      }`}
                    />
                  </button>

                  {/* Luxury Dropdown Menu */}
                  {isUserDropdownOpen && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 mt-2.5 w-60 bg-[#FFFBF2]/98 backdrop-blur-xl border border-[#EFE2C8] shadow-[0_20px_50px_rgba(0,0,0,0.12)] rounded-xl py-2 z-50 animate-fade-in"
                    >
                      {/* Header with User Info */}
                      <div className="px-4 py-3 border-b border-[#EFE2C8] flex items-center space-x-3">
                        {user.avatar && !avatarError ? (
                          <img
                            src={user.avatar}
                            alt={user.firstName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover border border-[#C5A46D]/60 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#111111] text-white border border-[#C5A46D]/60 flex items-center justify-center text-xs font-bold shrink-0">
                            {userInitials}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#111111] truncate">
                              {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : userDisplayName}
                            </span>
                            {isAdminRole && (
                              <span className="px-1.5 py-0.5 text-[9px] uppercase tracking-luxury font-bold bg-[#C5A46D]/15 text-[#C5A46D] rounded">
                                Admin
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-neutral-400 truncate">{user.email}</div>
                        </div>
                      </div>

                      {/* Navigation Items */}
                      <div className="py-1">
                        <Link
                          to="/profile"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center space-x-2.5 px-4 py-2 text-xs text-[#111111] hover:bg-[#FFEFD2] hover:text-[#C5A46D] transition"
                        >
                          <User className="w-3.5 h-3.5 text-neutral-400" />
                          <span>My Profile</span>
                        </Link>

                        <Link
                          to="/profile?tab=orders"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center space-x-2.5 px-4 py-2 text-xs text-[#111111] hover:bg-[#FFEFD2] hover:text-[#C5A46D] transition"
                        >
                          <Package className="w-3.5 h-3.5 text-neutral-400" />
                          <span>My Orders</span>
                        </Link>

                        <Link
                          to="/favorites"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center space-x-2.5 px-4 py-2 text-xs text-[#111111] hover:bg-[#FFEFD2] hover:text-[#C5A46D] transition"
                        >
                          <Heart className="w-3.5 h-3.5 text-neutral-400" />
                          <span>Saved Favorites</span>
                        </Link>

                        {isAdminRole && (
                          <Link
                            to="/admin"
                            onClick={() => setIsUserDropdownOpen(false)}
                            className="flex items-center space-x-2.5 px-4 py-2 text-xs font-semibold text-[#C5A46D] hover:bg-[#C5A46D]/15 transition"
                          >
                            <Shield className="w-3.5 h-3.5 text-[#C5A46D]" />
                            <span>Admin Dashboard</span>
                          </Link>
                        )}
                      </div>

                      {/* Sign Out Action */}
                      <div className="pt-1 border-t border-[#EFE2C8]">
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserDropdownOpen(false);
                            logout();
                            navigate('/');
                          }}
                          className="w-full text-left flex items-center space-x-2.5 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition"
                        >
                          <LogOut className="w-3.5 h-3.5 text-red-500" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center space-x-1.5 px-3 sm:px-4 py-1.5 sm:py-2 border border-dark text-dark text-xs uppercase tracking-luxury font-medium hover:bg-dark hover:text-white transition rounded-xs"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
              )}

              {/* Compact Phone Icon (Immediately to the right of User Profile with 3px gap) */}
              <Link
                to="/contact"
                title="Contact Us"
                aria-label="Contact Us"
                className={`relative p-2 flex items-center justify-center transition-colors duration-200 hover:text-[#C5A46D] ${
                  isContactActive ? 'text-[#C5A46D]' : 'text-dark'
                }`}
              >
                <Phone className="w-[18px] h-[18px] stroke-[1.75]" />
                {isContactActive && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#C5A46D]" />
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-[#FFF8EA] border-b border-[#E8D8BC] px-6 py-6 space-y-4">
            <div className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-sm uppercase tracking-luxury font-medium py-1 transition flex items-center justify-between ${
                    link.isActive ? 'text-gold font-bold' : 'text-dark hover:text-gold'
                  }`}
                >
                  <span>{link.name}</span>
                  {link.isActive && <span className="w-1.5 h-1.5 rounded-full bg-gold" />}
                </Link>
              ))}
            </div>

            {user ? (
              <div className="pt-4 border-t border-[#EFE2C8] space-y-3">
                <div className="flex items-center space-x-3">
                  {user.avatar && !avatarError ? (
                    <img
                      src={user.avatar}
                      alt={user.firstName || userDisplayName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarError(true)}
                      className="w-10 h-10 rounded-full object-cover border border-[#C5A46D] shadow-sm shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-dark text-white border border-[#C5A46D] flex items-center justify-center text-xs font-bold shrink-0">
                      {userInitials}
                    </div>
                  )}
                  <div>
                    <div className="text-xs font-bold text-dark">
                      {user.firstName ? `${user.firstName} ${user.lastName || ''}` : userDisplayName}
                    </div>
                    <div className="text-[11px] text-subtle">{user.email}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link
                    to="/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2.5 bg-[#FFFBF2] hover:bg-[#FFEFD2] border border-[#EFE2C8] text-xs font-medium text-dark rounded text-center transition"
                  >
                    My Profile
                  </Link>
                  <Link
                    to="/favorites"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2.5 bg-[#FFFBF2] hover:bg-[#FFEFD2] border border-[#EFE2C8] text-xs font-medium text-dark rounded text-center transition"
                  >
                    Favorites
                  </Link>
                  {isAdminRole && (
                    <Link
                      to="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="col-span-2 p-2.5 bg-dark text-white text-xs font-semibold rounded text-center"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      logout();
                      navigate('/');
                    }}
                    className="col-span-2 p-2.5 text-xs text-red-600 bg-[#FFFBF2] hover:bg-red-50 border border-red-200 rounded text-center font-medium transition"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="pt-4 border-t border-borderSoft">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-3 bg-dark text-white text-xs uppercase tracking-luxury font-medium flex items-center justify-center space-x-2"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In / Register</span>
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Global Modals & Drawers */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <CartDrawer />
    </>
  );
};
