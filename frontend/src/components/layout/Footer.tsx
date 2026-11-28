import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Mail, Instagram, Facebook, Send } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-dark text-white pt-16 pb-8 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-1">
              <span className="text-xl font-bold tracking-widest text-white uppercase">
                STYLESTORE
              </span>
              <span className="text-gold text-lg">✦</span>
            </Link>
            <p className="text-xs text-subtle leading-relaxed">
              Curated contemporary fashion defined by architectural precision, luxurious natural fabrics, and timeless multi-branch retail presence in Tashkent.
            </p>
            <div className="flex space-x-3 pt-2 text-white/70">
              <a href="#" className="p-2 border border-white/20 rounded-full hover:text-gold hover:border-gold transition">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 border border-white/20 rounded-full hover:text-gold hover:border-gold transition">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 border border-white/20 rounded-full hover:text-gold hover:border-gold transition">
                <Send className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Branch Network */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-luxury font-bold text-gold">Store Branches</h4>
            <div className="space-y-4 text-xs text-subtle">
              <div>
                <div className="font-semibold text-white flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gold" />
                  <span>Chilonzor Flagship Branch</span>
                </div>
                <p className="pl-5 mt-1">Chilonzor 9-kvartal, Tashkent</p>
                <p className="pl-5 flex items-center space-x-1 text-[11px] text-white/60 mt-0.5">
                  <Clock className="w-3 h-3 text-gold" />
                  <span>Mon - Sun: 09:00 - 22:00</span>
                </p>
              </div>

              <div>
                <div className="font-semibold text-white flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gold" />
                  <span>Yunusobod Fashion Hub</span>
                </div>
                <p className="pl-5 mt-1">Yunusobod 4-mavze, Amir Temur ko&apos;chasi</p>
                <p className="pl-5 flex items-center space-x-1 text-[11px] text-white/60 mt-0.5">
                  <Clock className="w-3 h-3 text-gold" />
                  <span>Mon - Sun: 09:00 - 22:00</span>
                </p>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-luxury font-bold text-gold">Collections</h4>
            <ul className="space-y-2 text-xs text-subtle">
              <li>
                <Link to="/catalog?gender=men" className="hover:text-white transition">Men&apos;s Collection</Link>
              </li>
              <li>
                <Link to="/catalog?gender=women" className="hover:text-white transition">Women&apos;s Atelier</Link>
              </li>
              <li>
                <Link to="/catalog?category=shoes" className="hover:text-white transition">Footwear & Boots</Link>
              </li>
              <li>
                <Link to="/catalog?category=accessories" className="hover:text-white transition">Leather Accessories</Link>
              </li>
              <li>
                <Link to="/catalog?onSaleOnly=true" className="hover:text-gold transition font-medium">Seasonal Offers (Sale)</Link>
              </li>
            </ul>
          </div>

          {/* Customer Support & Newsletter */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-luxury font-bold text-gold">Client Service</h4>
            <div className="space-y-2 text-xs text-subtle">
              <div className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-gold" />
                <span>+998 71 200 11 22</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-gold" />
                <span>concierge@stylestore.uz</span>
              </div>
            </div>

            <div className="pt-3">
              <span className="text-[11px] uppercase tracking-wider text-white font-medium block mb-2">
                Join the Private Circle
              </span>
              <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed to STYLESTORE updates!'); }} className="flex">
                <input
                  type="email"
                  required
                  placeholder="Your email address"
                  className="bg-dark-light text-xs px-3 py-2 text-white border border-white/20 focus:outline-none focus:border-gold w-full"
                />
                <button
                  type="submit"
                  className="bg-gold hover:bg-gold-dark text-dark px-4 text-xs uppercase tracking-wider font-bold transition"
                >
                  Join
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-subtle">
          <p>© {new Date().getFullYear()} STYLESTORE Inc. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <Link to="/about" className="hover:text-white transition">Privacy Policy</Link>
            <Link to="/about" className="hover:text-white transition">Terms of Service</Link>
            <Link to="/contact" className="hover:text-white transition">Branch Locator</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
