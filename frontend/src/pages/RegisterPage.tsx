import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, Phone, Lock, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const RegisterPage: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const validateEmail = (emailStr: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr.trim());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedEmail = email.trim();
    if (!validateEmail(trimmedEmail)) {
      setErrorMsg('Yaroqsiz email formati. Iltimos, to‘g‘ri email kiriting.');
      return;
    }

    if (!phone || phone.trim().length < 7) {
      setErrorMsg('Iltimos, haqiqiy telefon raqamini kiriting.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg('Parol kamida 6 belgidan iborat bo‘lishi kerak.');
      return;
    }

    setIsLoading(true);
    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: trimmedEmail,
        phone: phone.trim(),
        password,
      });

      setSuccessMsg('✓ AKKAUNT YARATILDI VA EMAIL TASDIQLANDI');
      setTimeout(() => {
        navigate('/profile');
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Ro‘yxatdan o‘tishda xatolik yuz berdi.');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-[#FFFBF2] border border-[#EFE2C8] rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
        {/* Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-[#FFF8EA] border border-[#EFE2C8] rounded-full text-xs uppercase tracking-luxury text-gold font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Client Registration</span>
          </div>
          <h1 className="text-3xl font-light text-dark tracking-wide uppercase">Join STYLESTORE</h1>
          <p className="text-xs text-subtle">Experience seamless multi-branch luxury fashion shopping</p>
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
                First Name *
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Aziz"
                className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Rahimov"
                className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 text-xs focus:outline-none focus:border-gold rounded-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
              Email Address *
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 pl-9 text-xs focus:outline-none focus:border-gold rounded-xs"
              />
              <Mail className="w-4 h-4 text-subtle absolute left-3 top-2.5" />
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
              Phone Number *
            </label>
            <div className="relative">
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 pl-9 text-xs focus:outline-none focus:border-gold rounded-xs"
              />
              <Phone className="w-4 h-4 text-subtle absolute left-3 top-2.5" />
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
              Password (Min 6 Characters) *
            </label>
            <div className="relative">
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white px-3 py-2 pl-9 text-xs focus:outline-none focus:border-gold rounded-xs"
              />
              <Lock className="w-4 h-4 text-subtle absolute left-3 top-2.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || Boolean(successMsg)}
            className="w-full py-3.5 bg-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-gold transition shadow disabled:bg-subtle flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>{isLoading ? 'Creating Account...' : successMsg ? 'Kirilmoqda...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-subtle pt-2">
          Already registered?{' '}
          <Link to="/login" className="text-dark font-semibold hover:text-gold underline">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};
