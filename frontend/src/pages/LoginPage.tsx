import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const GoogleIcon: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

interface RealGoogleOAuthButtonProps {
  isLoading: boolean;
  disabled: boolean;
  onSuccess: (tokenResponse: any) => Promise<void>;
  onError: (errorResponse?: any) => void;
}

// Child component that wires directly to real useGoogleLogin from @react-oauth/google
const RealGoogleOAuthButton: React.FC<RealGoogleOAuthButtonProps> = ({
  isLoading,
  disabled,
  onSuccess,
  onError,
}) => {
  const triggerGoogleLogin = useGoogleLogin({
    flow: 'implicit',
    scope: 'openid profile email',
    prompt: 'select_account',
    onSuccess,
    onError,
  });

  return (
    <button
      type="button"
      onClick={() => triggerGoogleLogin()}
      disabled={disabled || isLoading}
      className="w-full py-3.5 px-4 border border-borderSoft bg-white hover:bg-neutral-50 text-dark text-xs uppercase tracking-luxury font-medium rounded-xs transition flex items-center justify-center space-x-3 shadow-2xs hover:border-dark cursor-pointer disabled:opacity-50"
    >
      <GoogleIcon />
      <span>Continue with Google</span>
    </button>
  );
};

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  const hasGoogleClientId = Boolean(googleClientId);

  const { login, googleLogin } = useAuth();

  const validateEmail = (emailStr: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr.trim());
  };

  const handleGoogleSuccess = async (tokenResponse: any) => {
    setIsLoading(true);
    setErrorMsg('');

    try {
      let googleEmail = '';
      let given_name = '';
      let family_name = '';
      let googleFullName = '';
      let picture = '';

      // 1. Fetch real Google profile information (email, given_name, family_name, picture)
      if (tokenResponse?.access_token) {
        const userInfoRes = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });
        const d = userInfoRes.data;
        googleEmail = d.email || '';
        given_name = d.given_name || '';
        family_name = d.family_name || '';
        googleFullName = d.name || '';
        picture = d.picture || '';
      } else if (tokenResponse?.credential) {
        try {
          const base64Url = tokenResponse.credential.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(
            window
              .atob(base64)
              .split('')
              .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
              .join('')
          );
          const d = JSON.parse(jsonPayload);
          googleEmail = d.email || '';
          given_name = d.given_name || '';
          family_name = d.family_name || '';
          googleFullName = d.name || '';
          picture = d.picture || '';
        } catch (jwtErr) {
          console.warn('Failed to parse credential JWT:', jwtErr);
        }
      }

      if (!googleEmail) {
        throw new Error('Google akkauntidan email ma’lumoti olinmadi.');
      }

      // 2. Post to backend Google auth endpoint to find/create customer & save real avatar
      await googleLogin({
        email: googleEmail,
        firstName: given_name || (googleFullName ? googleFullName.split(' ')[0] : 'User'),
        lastName: family_name || (googleFullName ? googleFullName.split(' ').slice(1).join(' ') : ''),
        name: googleFullName,
        avatar: picture,
        picture: picture,
      });

      // 3. Immediately display sleek green confirmation banner above form
      setErrorMsg('');
      setSuccessMsg('✓ GOOGLE AKKOUNT TASDIQLANDI');

      // 4. After 1 second, trigger full-page reload to Home page
      setTimeout(() => {
        window.location.href = '/';
      }, 1000);
    } catch (err: any) {
      console.error('Google profile fetch/auth error:', err);
      setErrorMsg(err.response?.data?.message || err.message || 'Google orqali kirishda xatolik yuz berdi.');
      setIsLoading(false);
    }
  };

  const handleGoogleError = (errorResponse?: any) => {
    console.warn('Google OAuth login error or closed:', errorResponse);
    setIsLoading(false);
    setErrorMsg('Google orqali kirish bekor qilindi yoki xatolik yuz berdi.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedEmail = email.trim();
    if (!validateEmail(trimmedEmail)) {
      setErrorMsg('Email yoki parol noto‘g‘ri. Iltimos, haqiqiy email kiriting (masalan: user@gmail.com).');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg('Email yoki parol noto‘g‘ri. Parol kamida 6 belgidan iborat bo‘lishi kerak.');
      return;
    }

    setIsLoading(true);
    try {
      await login(trimmedEmail, password);
      setSuccessMsg('✓ EMAIL VA PAROL TASDIQLANDI');

      // Reload smoothly into Home page after 1 second
      setTimeout(() => {
        window.location.href = '/';
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Email yoki parol noto‘g‘ri.');
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (quickEmail: string, quickPass: string) => {
    setEmail(quickEmail);
    setPassword(quickPass);
    setErrorMsg('');
    setSuccessMsg('');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-[#FFFBF2] border border-[#EFE2C8] rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
        {/* Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-[#FFF8EA] border border-[#EFE2C8] rounded-full text-xs uppercase tracking-luxury text-gold font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Client Portal</span>
          </div>
          <h1 className="text-3xl font-light text-dark tracking-wide uppercase">Sign In</h1>
          <p className="text-xs text-subtle">Access your saved favorites, orders, and branch preferences</p>
        </div>

        {/* Visual Feedback Banners */}
        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 text-sm font-medium tracking-wide rounded-xs flex items-center space-x-2.5 animate-fade-in shadow-xs">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xs flex items-center space-x-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Google Continue Button */}
        {hasGoogleClientId ? (
          <RealGoogleOAuthButton
            isLoading={isLoading}
            disabled={Boolean(successMsg)}
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setErrorMsg(
                'Google Client ID topilmadi! Google OAuth oynasini ochish uchun frontend/.env fayliga VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com qiymatini kiriting.'
              );
            }}
            disabled={isLoading || Boolean(successMsg)}
            className="w-full py-3.5 px-4 border border-[#EFE2C8] bg-[#FFF8EA] hover:bg-[#FFEFD2] text-dark text-xs uppercase tracking-luxury font-medium rounded-xs transition flex items-center justify-center space-x-3 shadow-2xs hover:border-dark cursor-pointer disabled:opacity-50"
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>
        )}

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-[#EFE2C8] w-full" />
          <span className="bg-[#FFFBF2] px-3 text-[11px] text-subtle uppercase tracking-luxury font-medium shrink-0">
            Or Sign In With Email
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@gmail.com"
                className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2.5 pl-9 text-xs focus:outline-none focus:border-gold rounded-xs transition"
              />
              <Mail className="w-4 h-4 text-subtle absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs uppercase tracking-wider text-subtle font-semibold">
                Password (Min 6 Characters)
              </label>
              <a href="#" className="text-[11px] text-gold hover:underline">Forgot?</a>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2.5 pl-9 text-xs focus:outline-none focus:border-gold rounded-xs transition"
              />
              <Lock className="w-4 h-4 text-subtle absolute left-3 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || Boolean(successMsg)}
            className="w-full py-3.5 bg-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-gold transition shadow disabled:bg-subtle flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>{isLoading ? 'Signing In...' : successMsg ? 'Tizimga kirildi...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Credentials Quick-Fill Helpers */}
        <div className="border-t border-[#EFE2C8] pt-6 space-y-3">
          <span className="text-[11px] uppercase tracking-luxury text-subtle font-semibold block text-center">
            Quick Demo Accounts (1-Click Fill)
          </span>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => handleQuickLogin('customer@gmail.com', 'Password123!')}
              className="p-2 border border-[#EFE2C8] hover:border-gold rounded-xs text-left bg-[#FFF8EA] transition hover:bg-[#FFEFD2] cursor-pointer"
            >
              <div className="font-bold text-dark">Customer</div>
              <div className="text-subtle text-[10px]">customer@gmail.com</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@stylestore.uz', 'Password123!')}
              className="p-2 border border-[#EFE2C8] hover:border-gold rounded-xs text-left bg-[#FFF8EA] transition hover:bg-[#FFEFD2] cursor-pointer"
            >
              <div className="font-bold text-dark">Super Admin</div>
              <div className="text-subtle text-[10px]">admin@stylestore.uz</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('chilonzor.admin@stylestore.uz', 'Password123!')}
              className="p-2 border border-[#EFE2C8] hover:border-gold rounded-xs text-left bg-[#FFF8EA] transition hover:bg-[#FFEFD2] cursor-pointer"
            >
              <div className="font-bold text-dark">Chilonzor Admin</div>
              <div className="text-subtle text-[10px]">chilonzor.admin...</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('warehouse.manager@stylestore.uz', 'Password123!')}
              className="p-2 border border-[#EFE2C8] hover:border-gold rounded-xs text-left bg-[#FFF8EA] transition hover:bg-[#FFEFD2] cursor-pointer"
            >
              <div className="font-bold text-dark">Warehouse Mgr</div>
              <div className="text-subtle text-[10px]">warehouse.manager...</div>
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-subtle pt-2">
          Don&apos;t have an account yet?{' '}
          <Link to="/register" className="text-dark font-semibold hover:text-gold underline">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};
