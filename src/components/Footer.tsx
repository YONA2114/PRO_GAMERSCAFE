import React from "react";
import { Mail, Phone, MapPin, Clock, Facebook, Instagram, Youtube, Send, Shield } from "lucide-react";
import { CafeConfig } from "../types";

interface FooterProps {
  config?: CafeConfig;
  onBookClick: () => void;
  onAdminClick?: () => void;
}

export default function Footer({ config, onBookClick, onAdminClick }: FooterProps) {
  
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const targetElement = document.querySelector(href);
    if (targetElement) {
      const offset = 80; // height of navbar
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  return (
    <footer className="bg-[#050505] border-t border-white/10 text-gray-400 pt-20 pb-10 relative overflow-hidden">
      
      {/* Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          
          {/* Col 1: Branding */}
          <div className="space-y-6">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 rounded-sm bg-red-600 border border-red-500 flex items-center justify-center font-black text-xl italic tracking-tighter text-white shadow-[0_0_15px_rgba(220,38,38,0.3)]">
                PGC
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black tracking-wider text-white uppercase">
                  PRO GAMERS
                </span>
                <span className="text-[9px] tracking-widest text-zinc-500 -mt-1 uppercase font-bold">
                  CAFE
                </span>
              </div>
            </div>
            
            <p className="text-xs text-zinc-500 leading-relaxed tracking-wide">
              Navi Mumbai's premier luxury esports arena and gaming lounge. High-spec RTX rigs, PlayStation 5 zones, ultra-low latency internet, and premium ergonomic comfort.
            </p>

            <div className="flex items-center gap-3">
              <a href="https://facebook.com" target="_blank" className="p-2 rounded-sm bg-[#111111] hover:bg-red-600 hover:text-white border border-white/10 transition-colors" title="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://instagram.com" target="_blank" className="p-2 rounded-sm bg-[#111111] hover:bg-red-600 hover:text-white border border-white/10 transition-colors" title="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://youtube.com" target="_blank" className="p-2 rounded-sm bg-[#111111] hover:bg-red-600 hover:text-white border border-white/10 transition-colors" title="YouTube">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-6">
            <h4 className="text-xs font-bold uppercase text-white tracking-widest border-l-2 border-red-600 pl-3">Quick Navigation</h4>
            <ul className="space-y-3.5 text-xs uppercase tracking-wider font-bold">
              <li>
                <a href="#home" onClick={(e) => handleNavClick(e, "#home")} className="hover:text-red-500 transition-colors text-zinc-400">Home Base</a>
              </li>
              <li>
                <a href="#setup" onClick={(e) => handleNavClick(e, "#setup")} className="hover:text-red-500 transition-colors text-zinc-400">Gaming PCs Zone</a>
              </li>
              <li>
                <a href="#setup" onClick={(e) => handleNavClick(e, "#setup")} className="hover:text-red-500 transition-colors text-zinc-400">PS5 Console Lounge</a>
              </li>
              <li>
                <a href="#pricing" onClick={(e) => handleNavClick(e, "#pricing")} className="hover:text-red-500 transition-colors text-zinc-400">Hourly Pricing</a>
              </li>
              <li>
                <a href="#gallery" onClick={(e) => handleNavClick(e, "#gallery")} className="hover:text-red-500 transition-colors text-zinc-400">Arena Gallery</a>
              </li>
              <li>
                <a href="#reviews" onClick={(e) => handleNavClick(e, "#reviews")} className="hover:text-red-500 transition-colors text-zinc-400">Customer Reviews</a>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact Info */}
          <div className="space-y-6">
            <h4 className="text-xs font-bold uppercase text-white tracking-widest border-l-2 border-red-600 pl-3">Contact Details</h4>
            <ul className="space-y-4 text-xs">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <a
                  href="https://maps.app.goo.gl/mMx8Xz9kFjWvfPbE8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-500 hover:text-white transition-colors duration-200 leading-relaxed tracking-wide"
                >
                  {config?.address || "Shop No. 14, 1st Floor, Platinum Venezia, Sector 29, Nerul East, Navi Mumbai - 400706"}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span className="text-white font-bold">{config?.phone || "+91 98207 24270"}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span className="text-zinc-400">{config?.email || "info@progamerscafe.com"}</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Newsletter */}
          <div className="space-y-6">
            <h4 className="text-xs font-bold uppercase text-white tracking-widest border-l-2 border-red-600 pl-3">Arena Newsletter</h4>
            <p className="text-xs text-zinc-500 leading-relaxed tracking-wide">
              Subscribe to receive instant updates on upcoming esports tournaments, weekend flash discounts, and midnight gaming events!
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter email address"
                className="w-full bg-[#111111] border border-white/10 rounded-sm px-4 py-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-red-500"
              />
              <button className="p-3 bg-red-600 text-white rounded-sm hover:bg-red-500 transition-all cursor-pointer">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Row */}
      <div className="border-t border-white/5 pt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-zinc-600 uppercase tracking-widest font-bold">
        <p>© {new Date().getFullYear()} Pro Gamers Cafe. All Rights Reserved. Designed for premium esports gaming.</p>
        <div className="flex items-center gap-6">
          <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-red-500 transition-colors">Privacy Policy</a>
          <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-red-500 transition-colors">Terms & Conditions</a>
          {onAdminClick && (
            <button
              onClick={onAdminClick}
              className="text-zinc-400 hover:text-red-500 transition-colors font-bold uppercase tracking-widest flex items-center gap-1.5 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-red-500" />
              <span>Admin Portal</span>
            </button>
          )}
        </div>
      </div>

    </footer>
  );
}
