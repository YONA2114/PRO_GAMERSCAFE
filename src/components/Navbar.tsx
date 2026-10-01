import React, { useState, useEffect } from "react";
import { Menu, X, Shield, PhoneCall } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NavbarProps {
  onBookClick: () => void;
  onAdminClick?: () => void;
}

export default function Navbar({ onBookClick, onAdminClick }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);


  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const menuItems = [
    { name: "Home", href: "#home" },
    { name: "Gaming PCs", href: "#setup" },
    { name: "PS5 Zone", href: "#setup" },
    { name: "Pricing", href: "#pricing" },
    { name: "Gallery", href: "#gallery" },
    { name: "Reviews", href: "#reviews" },
    { name: "Contact", href: "#contact" },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setIsOpen(false);
    const id = href.replace("#", "");
    const targetElement = document.getElementById(id);
    if (targetElement) {
      setTimeout(() => {
        const offset = 85; // height of navbar + breathing room
        const elementRect = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementRect + (window.scrollY || window.pageYOffset || 0) - offset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }, 150);
    }
  };

  return (
    <nav
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? "bg-[#0A0A0A]/95 backdrop-blur-md border-b border-white/10 py-3 shadow-[0_4px_30px_rgba(0,0,0,0.8)]" 
          : "bg-transparent py-5 border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <a href="#home" className="flex items-center gap-1 group">
              <div className="bg-red-600 px-3 py-1 font-black text-xl tracking-tighter italic shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                PGC
              </div>
              <span className="font-bold tracking-[0.2em] text-sm uppercase pl-2 text-white group-hover:text-red-500 transition-colors duration-300">
                Pro Gamers Cafe
              </span>
            </a>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {menuItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="text-[11px] font-bold uppercase tracking-widest text-zinc-400 hover:text-red-500 transition-colors duration-300"
              >
                {item.name}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {onAdminClick && (
              <button
                id="desktop-admin-shield-btn"
                onClick={onAdminClick}
                title="Admin Dashboard Portal"
                className="p-2.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-white/10 hover:border-red-500/40 text-zinc-400 hover:text-red-500 transition-all cursor-pointer flex items-center justify-center"
              >
                <Shield className="w-4 h-4 text-red-500" />
              </button>
            )}

            <button
              id="navbar-book-now-btn"
              onClick={onBookClick}
              className="bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-widest px-8 py-3 rounded-sm shadow-[0_0_20px_rgba(220,38,38,0.3)] transition-all duration-300 cursor-pointer"
            >
              BOOK NOW
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-gray-400 hover:text-white focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-[#0A0A0A]/95 border-b border-white/10 backdrop-blur-lg overflow-hidden"
          >
            <div className="px-2 pt-2 pb-6 space-y-1 sm:px-3">
              {menuItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="block px-3 py-3 rounded-sm text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white hover:bg-red-950/20 transition-all duration-200"
                >
                  {item.name}
                </a>
              ))}
              
              <div className="pt-4 pb-2 border-t border-white/10 px-3 flex flex-col space-y-3">
                <button
                  id="mobile-nav-book-btn"
                  onClick={() => {
                    setIsOpen(false);
                    onBookClick();
                  }}
                  className="w-full text-center px-4 py-3 rounded-sm bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(220,38,38,0.4)] cursor-pointer"
                >
                  BOOK NOW
                </button>

                {onAdminClick && (
                  <button
                    id="mobile-nav-admin-btn"
                    onClick={() => {
                      setIsOpen(false);
                      onAdminClick();
                    }}
                    className="w-full text-center px-4 py-3 rounded-sm bg-zinc-900 hover:bg-zinc-800 border border-white/10 hover:border-red-500/40 text-zinc-300 hover:text-white text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Shield className="w-4 h-4 text-red-500" />
                    <span>Admin Portal</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
