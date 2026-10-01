import { motion } from "motion/react";
import { ChevronDown, Sparkles, Trophy, Gamepad2 } from "lucide-react";
import { CafeConfig } from "../types";

interface HeroProps {
  config?: CafeConfig;
  onBookClick: () => void;
  onPricingClick: () => void;
}

export default function Hero({ config, onBookClick, onPricingClick }: HeroProps) {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#050505] pt-20 lg:pt-28 pb-20 sm:pb-24 scroll-mt-20"
    >
      {/* Background Image with Dark Red Ambient Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30 scale-105 transition-transform duration-10000"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1920&auto=format&fit=crop')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#050505]/95 to-transparent" />
      
      {/* Glowing Red Ambient Lights */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-red-600/10 blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-red-800/10 blur-[150px] pointer-events-none animate-pulse" style={{ animationDuration: '4s' }} />

      {/* Decorative Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10 lg:mt-8">
        
        {/* Esports Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-block px-4 py-1.5 border border-red-600/50 rounded-sm bg-red-950/20 text-[10px] font-bold text-red-500 uppercase tracking-widest mb-8 shadow-[0_0_15px_rgba(220,38,38,0.15)]"
        >
          Premium Esports Arena
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-[48px] sm:text-[80px] lg:text-[96px] leading-[0.9] font-black italic uppercase tracking-tighter mb-8"
        >
          {config?.heroTitle ? (
            <span className="text-white block">{config.heroTitle}</span>
          ) : (
            <>
              <span className="text-red-600 block">Play.</span>
              <span className="block text-white">Compete.</span>
              <span className="text-zinc-300 block">Win.</span>
            </>
          )}
        </motion.h1>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-2xl mx-auto text-sm sm:text-base text-zinc-400 mb-10 font-normal leading-relaxed tracking-wide"
        >
          {config?.heroSubtitle || "The Ultimate Gaming Experience in Navi Mumbai. Experience competitive gaming on high-performance RTX Gaming PCs or enjoy immersive PlayStation 5 gaming on large-screen TVs—all at affordable hourly prices."}
        </motion.p>

        {/* Call to Actions */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-16"
        >
          <button
            id="hero-book-now-btn"
            onClick={onBookClick}
            className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-widest px-10 py-4 rounded-sm shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:scale-[1.03] active:scale-95 transition-all duration-300 cursor-pointer"
          >
            Book Your Slot
          </button>
          
          <button
            id="hero-view-pricing-btn"
            onClick={onPricingClick}
            className="w-full sm:w-auto px-10 py-4 rounded-sm bg-transparent border border-white/10 hover:border-red-500 text-white text-[11px] font-bold uppercase tracking-widest hover:bg-red-950/10 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            View Pricing
          </button>
        </motion.div>

        {/* Features Highlights */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-0 max-w-4xl mx-auto border-t border-white/10 pt-8"
        >
          <div className="flex flex-col items-center p-6 border-r border-white/10 last:border-r-0 max-sm:border-b max-sm:even:border-r-0">
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">STATIONS</span>
            <span className="text-2xl font-black text-white italic">{config?.totalPCs ?? 7} PCs</span>
            <span className="text-[10px] font-mono text-zinc-400 mt-1 uppercase tracking-wide">240Hz RTX Rigs</span>
          </div>
          <div className="flex flex-col items-center p-6 border-r border-white/10 last:border-r-0 max-sm:border-b max-sm:even:border-r-0">
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">CONSOLES</span>
            <span className="text-2xl font-black text-white italic">{config?.totalPS5s ?? 2} PS5 Zones</span>
            <span className="text-[10px] font-mono text-zinc-400 mt-1 uppercase tracking-wide">50" 4K Smart TVs</span>
          </div>
          <div className="flex flex-col items-center p-6 border-r border-white/10 last:border-r-0 max-sm:even:border-r-0">
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">PERFORMANCE</span>
            <span className="text-2xl font-black text-red-600 italic">240Hz</span>
            <span className="text-[10px] font-mono text-zinc-400 mt-1 uppercase tracking-wide">Lag-Free Gaming</span>
          </div>
          <div className="flex flex-col items-center p-6">
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">PRICING</span>
            <span className="text-2xl font-black text-red-600 italic">₹{config?.pcPrice ?? 40}/hr</span>
            <span className="text-[10px] font-mono text-zinc-400 mt-1 uppercase tracking-wide">Esports Grade</span>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 opacity-75 animate-bounce z-20 pointer-events-none">
        <span className="text-[10px] tracking-widest text-zinc-400 font-semibold uppercase">Scroll</span>
        <ChevronDown className="w-4 h-4 text-red-500" />
      </div>
    </section>
  );
}
