import { motion } from "motion/react";
import { 
  Cpu, 
  Tv, 
  Activity, 
  DollarSign, 
  Wifi, 
  Armchair, 
  Flame, 
  Smile, 
  Sparkles 
} from "lucide-react";
import { CafeConfig } from "../types";

interface WhyChooseUsProps {
  config?: CafeConfig;
}

export default function WhyChooseUs({ config }: WhyChooseUsProps) {
  const pcRate = config?.pcPrice ?? 40;
  const ps5Rate = config?.ps5Price ?? 60;

  const features = [
    {
      icon: <Activity className="w-5 h-5 text-red-500" />,
      title: "RTX Gaming PCs",
      desc: "NVIDIA RTX 4060 and RTX 5060 powered rigs to handle any modern AAA title with ray tracing on."
    },
    {
      icon: <Cpu className="w-5 h-5 text-red-500" />,
      title: "13th & 14th Gen Intel",
      desc: "High-frequency multi-core processors tailored for massive frame-rates and fast multi-tasking."
    },
    {
      icon: <Tv className="w-5 h-5 text-red-500" />,
      title: "240Hz Gaming Displays",
      desc: "Ultra-fast response screens to make sure you see the action before your competitors do."
    },
    {
      icon: <DollarSign className="w-5 h-5 text-red-500" />,
      title: "Affordable Pricing",
      desc: `Gaming is for everyone. Play for as low as ₹${pcRate}/hr on PCs and ₹${ps5Rate}/hr on PlayStation 5.`
    },
    {
      icon: <Wifi className="w-5 h-5 text-red-500" />,
      title: "High-Speed Internet",
      desc: "Lag-free optical fiber line with redundant backups, ensuring your ping remains rock-solid."
    },
    {
      icon: <Armchair className="w-5 h-5 text-red-500" />,
      title: "Comfortable Seating",
      desc: "Ergonomic high-back leather chairs and premium plush couches for long, zero-fatigue sessions."
    },
    {
      icon: <Flame className="w-5 h-5 text-red-500" />,
      title: "Premium Experience",
      desc: "Perfect gaming ambiance with dim red custom neon lighting, heavy bass soundtracks, and gaming desks."
    },
    {
      icon: <Smile className="w-5 h-5 text-red-500" />,
      title: "Friendly Staff",
      desc: "Our on-site technicians are passionate gamers themselves. Always ready to troubleshoot or setup custom configs."
    },
    {
      icon: <Sparkles className="w-5 h-5 text-red-500" />,
      title: "Clean Gaming Space",
      desc: "High hygiene standards with daily sanitization of peripherals, mousepads, chairs, and consoles."
    }
  ];

  return (
    <section id="why-choose-us" className="py-24 bg-[#0A0A0A] relative overflow-hidden border-t border-white/10">
      <div className="absolute top-1/2 right-1/4 w-80 h-80 rounded-full bg-red-600/5 blur-[100px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-red-500 font-bold uppercase tracking-[0.2em] text-xs">BENEFITS</span>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter uppercase italic mt-2 mb-4">
            Why Play with Us?
          </h2>
          <p className="text-zinc-400 text-sm tracking-wide">
            We've built Navi Mumbai's premier gaming environment by combining top-tier performance hardware with luxurious physical comfort.
          </p>
        </div>

        {/* Bento/Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="p-6 rounded-sm bg-[#111111] border border-white/10 hover:border-red-600/30 transition-all duration-300 relative group overflow-hidden"
            >
              {/* Corner Ambient Glow on hover */}
              <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-red-600/0 group-hover:bg-red-600/5 blur-[30px] pointer-events-none transition-all duration-300" />

              <div className="w-10 h-10 rounded-sm bg-zinc-900 border border-white/5 flex items-center justify-center mb-5 text-red-500 group-hover:bg-red-600 group-hover:text-white transition-all duration-300">
                {feat.icon}
              </div>

              <h3 className="text-base font-black text-white mb-2 uppercase italic tracking-tight group-hover:text-red-500 transition-colors">
                {feat.title}
              </h3>
              
              <p className="text-zinc-400 text-xs leading-relaxed tracking-wide">
                {feat.desc}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
