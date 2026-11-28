import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, Check } from 'lucide-react';
import {
  EditorialHeadingReveal,
  EditorialFadeReveal,
} from '../components/common/EditorialTextReveal';

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <EditorialFadeReveal delay={0} as="span" className="text-xs uppercase tracking-luxury text-gold font-bold block">
          Concierge &amp; Support
        </EditorialFadeReveal>
        <EditorialHeadingReveal
          text="Contact Our Atelier"
          as="h1"
          delay={100}
          className="text-3xl sm:text-4xl font-light text-dark uppercase tracking-wide"
        />
        <EditorialFadeReveal delay={260} className="text-xs sm:text-sm text-subtle">
          Reach our dedicated stylists, branch managers, and customer care team.
        </EditorialFadeReveal>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Contact Info (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-[#EFE2C8] rounded-sm p-6 bg-[#FFFBF2] space-y-6">
            <h3 className="text-xs uppercase tracking-luxury font-bold text-dark border-b border-[#EFE2C8] pb-2">
              Direct Contact Lines
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start space-x-3">
                <Phone className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold text-dark">Customer Hotline</div>
                  <div className="text-subtle">+998 71 200 11 22 / +998 71 200 33 44</div>
                  <div className="text-[11px] text-subtle/70 mt-0.5">Daily: 09:00 - 22:00</div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Mail className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold text-dark">Email Support</div>
                  <div className="text-subtle">concierge@stylestore.uz</div>
                  <div className="text-[11px] text-subtle/70 mt-0.5">Response within 2 hours</div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold text-dark">Chilonzor Flagship</div>
                  <div className="text-subtle">Chilonzor 9-kvartal, Tashkent, Uzbekistan</div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold text-dark">Yunusobod Store</div>
                  <div className="text-subtle">Yunusobod 4-mavze, Amir Temur ko&apos;chasi, Tashkent</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Message Form (7 cols) */}
        <div className="lg:col-span-7">
          <div className="border border-[#EFE2C8] rounded-sm p-8 bg-[#FFFBF2] space-y-6">
            <h3 className="text-xs uppercase tracking-luxury font-bold text-dark border-b border-[#EFE2C8] pb-2">
              Send an Inquiry
            </h3>

            {submitted ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded flex items-center space-x-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Thank you! Your message has been sent to our customer care team.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jasur Aliyev"
                      className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white p-2.5 text-xs focus:outline-none focus:border-gold rounded-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="jasur@gmail.com"
                      className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white p-2.5 text-xs focus:outline-none focus:border-gold rounded-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
                    Subject / Branch Related
                  </label>
                  <select className="w-full border border-[#EFE2C8] p-2.5 text-xs focus:outline-none focus:border-gold rounded-xs bg-[#FFF8EA] text-dark">
                    <option>General Question</option>
                    <option>Chilonzor Branch Fitting &amp; Pickup</option>
                    <option>Yunusobod Branch Inquiry</option>
                    <option>Exchange or Return</option>
                    <option>Corporate / Bulk Order</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider text-subtle font-semibold block mb-1">
                    Your Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Write your inquiry or question here..."
                    className="w-full border border-[#EFE2C8] bg-[#FFF8EA] focus:bg-white p-3 text-xs focus:outline-none focus:border-gold rounded-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="px-8 py-3 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition shadow flex items-center space-x-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
