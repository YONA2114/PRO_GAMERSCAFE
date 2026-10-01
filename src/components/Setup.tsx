import { motion } from "motion/react";
import { Monitor, Gamepad, ArrowUpRight } from "lucide-react";
import { CafeConfig } from "../types";

interface SetupProps {
  config?: CafeConfig;
  onBookClick: (platform?: "PC" | "PS5") => void;
}

export default function Setup({ config, onBookClick }: SetupProps) {
  const specsPC = [
    { label: "Processors", value: "Intel Core i5 13th & 14th Gen" },
    { label: "Graphics", value: "NVIDIA RTX 4060 / RTX 5060" },
    { label: "Display", value: "240Hz High Refresh Gaming Monitor" },
    { label: "Peripherals", value: "RGB Mechanical Keyboard & Gaming Mouse" },
    { label: "Audio", value: "Noise Isolating Gaming Headset" },
    { label: "Network", value: "Fiber-backed ultra-low latency ping" }
  ];

  const specsPS5 = [
    { label: "Consoles", value: "2 x PlayStation 5 Consoles" },
    { label: "Displays", value: "2 x 50-inch Smart 4K UHD TVs" },
    { label: "Controllers", value: "DualSense Wireless Controllers" },
    { label: "Comfort", value: "Comfortable ergonomic leather sofa seating" },
    { label: "Network", value: "High-speed internet for online co-op" }
  ];

  return (
    <section id="setup" className="py-24 bg-[#0A0A0A] relative overflow-hidden border-t border-white/10 scroll-mt-20">
      <div className="absolute top-1/2 left-1/4 w-96 h-96 rounded-full bg-red-600/5 blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-red-500 font-bold uppercase tracking-[0.2em] text-xs">SPECIFICATIONS</span>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter uppercase italic mt-2 mb-4">
            Our Elite Battle Stations
          </h2>
          <p className="text-zinc-400 text-sm tracking-wide">
            Equipped with tournament-grade peripherals and 240Hz displays built to eliminate lag and maximize your reflexes.
          </p>
        </div>

        {/* Setup Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* PC setup card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex flex-col justify-between rounded-sm bg-[#111111] border border-white/10 p-8 hover:border-red-600/50 transition-all duration-300 relative group overflow-hidden"
          >
            {/* Ambient subtle background lighting in card */}
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-red-600/5 blur-[60px] pointer-events-none group-hover:bg-red-600/10 transition-colors" />

            <div>
              {/* Header inside card */}
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/10">
                <div className="flex items-center gap-4">
                  <div className="p-3.5 rounded-sm bg-red-950/30 text-red-500 border border-white/10">
                    <Monitor className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black uppercase italic text-white">Gaming PCs</h3>
                    <span className="text-[10px] text-red-500 font-bold tracking-widest uppercase">Esports Zone</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-white block italic tracking-tighter">{config?.totalPCs ?? 7}</span>
                  <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Total PCs</span>
                </div>
              </div>

              {/* Specs Grid */}
              <div className="space-y-4 mb-10">
                {specsPC.map((spec, i) => (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-white/5 text-xs">
                    <span className="text-zinc-500 font-bold uppercase tracking-wider">{spec.label}</span>
                    <span className="text-white font-medium mt-1 sm:mt-0 text-left sm:text-right">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              id="setup-book-pc-btn"
              onClick={() => onBookClick("PC")}
              className="w-full py-4 rounded-sm bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer shadow-[0_4px_20px_rgba(220,38,38,0.25)]"
            >
              <span>Reserve a Gaming PC</span>
              <ArrowUpRight className="w-4 h-4 transform group-hover:translate-y-[-2px] group-hover:translate-x-[2px] transition-transform" />
            </button>
          </motion.div>

          {/* PS5 setup card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="flex flex-col justify-between rounded-sm bg-[#111111] border border-white/10 p-8 hover:border-red-600/50 transition-all duration-300 relative group overflow-hidden"
          >
            {/* Ambient subtle background lighting in card */}
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-red-600/5 blur-[60px] pointer-events-none group-hover:bg-red-600/10 transition-colors" />

            <div>
              {/* Header inside card */}
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/10">
                <div className="flex items-center gap-4">
                  <div className="p-3.5 rounded-sm bg-red-950/30 text-red-500 border border-white/10">
                    <Gamepad className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black uppercase italic text-white">PlayStation Zone</h3>
                    <span className="text-[10px] text-red-500 font-bold tracking-widest uppercase">Console Lounge</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-white block italic tracking-tighter">{config?.totalPS5s ?? 2}</span>
                  <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Stations</span>
                </div>
              </div>

              {/* Specs Grid */}
              <div className="space-y-4 mb-10">
                {specsPS5.map((spec, i) => (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-white/5 text-xs">
                    <span className="text-zinc-500 font-bold uppercase tracking-wider">{spec.label}</span>
                    <span className="text-white font-medium mt-1 sm:mt-0 text-left sm:text-right">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              id="setup-book-ps5-btn"
              onClick={() => onBookClick("PS5")}
              className="w-full py-4 rounded-sm bg-transparent border border-white/10 hover:border-red-500 text-white text-[11px] font-bold uppercase tracking-widest hover:bg-red-950/20 transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>Reserve a PS5 Slot</span>
              <ArrowUpRight className="w-4 h-4 transform group-hover:translate-y-[-2px] group-hover:translate-x-[2px] transition-transform" />
            </button>
          </motion.div>

        </div>

      </div>
    </section>
  );
}
