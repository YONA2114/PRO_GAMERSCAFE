import { motion } from "motion/react";
import { Coffee, ShieldCheck, Zap, Monitor } from "lucide-react";
import { CafeConfig } from "../types";

interface AboutProps {
  config?: CafeConfig;
}

export default function About({ config }: AboutProps) {
  const highlights = [
    {
      icon: <Monitor className="w-6 h-6 text-red-500" />,
      title: "Ultra-High End Gear",
      description: "NVIDIA RTX 4060 & 5060 paired with 13th and 14th Gen Intel Core i5 processors."
    },
    {
      icon: <Zap className="w-6 h-6 text-red-500" />,
      title: "High-Speed Internet",
      description: "Zero packet loss fiber internet designed to give you competitive ping in online battles."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-red-500" />,
      title: "Comfortable Seating",
      description: "Ergonomic gaming chairs designed for long, immersive competitive gaming sessions."
    },
    {
      icon: <Coffee className="w-6 h-6 text-red-500" />,
      title: "Premium Café Vibe",
      description: "Comfortable sofas, ambient RGB lighting, and refreshments to keep you powered up."
    }
  ];

  return (
    <section id="about" className="py-24 bg-[#0A0A0A] relative overflow-hidden border-t border-white/10">
      <div className="absolute top-1/2 left-0 w-80 h-80 rounded-full bg-red-600/5 blur-[100px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Visual Showcase Side */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="absolute -inset-1 rounded-sm bg-gradient-to-r from-red-600 to-red-900 opacity-20 blur-sm" />
            <div className="relative rounded-sm overflow-hidden border border-white/10 bg-[#111111] p-2">
              <img
                src={config?.aboutImage || "https://lh3.googleusercontent.com/gps-cs-s/APNQkAFl4ynRdneroHC6yFCm-ATtL5q4Na1URfOLNDlXHG_idIU1LsWQe6LW2pPOqaOXGQpn-msMGKDtsIklF_wJ_iB2-N1Djz0xguOuySScdwRPIaIR6DnchGhAJi8yKftLrLYVWO0WOFLVlSZV=s2000"}
                alt="Pro Gamers Cafe Interior"
                className="rounded-sm w-full h-[350px] object-cover hover:scale-[1.02] transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              
              {/* Overlapping badge */}
              <div className="absolute bottom-6 right-6 bg-red-600 text-white font-black px-6 py-4 rounded-sm shadow-2xl border border-red-500 flex flex-col items-center italic tracking-tighter">
                <span className="text-3xl leading-none">{config?.aboutBadgeNumber || "NO. 1"}</span>
                <span className="text-[9px] tracking-widest uppercase mt-1">{config?.aboutBadgeText || "LOUNGE IN NERUL"}</span>
              </div>
            </div>
          </motion.div>

          {/* Text Content Side */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="flex flex-col justify-center"
          >
            <span className="text-red-500 font-bold uppercase tracking-[0.2em] text-xs mb-2">ABOUT US</span>
            <h2 className="text-3xl sm:text-4xl font-black text-white uppercase italic tracking-tighter mb-6">
              {config?.aboutTitle ? (
                config.aboutTitle
              ) : (
                <>
                  Who We Are <br />
                  <span className="text-red-600">
                    Pro Gamers Cafe
                  </span>
                </>
              )}
            </h2>
            
            <p className="text-zinc-400 text-sm leading-relaxed mb-8 tracking-wide">
              {config?.aboutText || "Pro Gamers Cafe offers one of the best gaming experiences in Navi Mumbai. Whether you're a casual gamer or a competitive esports player, enjoy premium gaming hardware, ultra-fast internet, comfortable seating, and an affordable hourly pricing model."}
            </p>

            {/* Micro Highlights Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {highlights.map((h, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-sm bg-[#111111] border border-white/10 hover:border-red-600/50 transition-all duration-300">
                  <div className="flex-shrink-0 p-2 rounded-sm bg-red-950/40 border border-white/10 h-fit">
                    {h.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-1">{h.title}</h4>
                    <p className="text-xs text-zinc-500 leading-relaxed">{h.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
