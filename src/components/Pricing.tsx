import { motion } from "motion/react";
import { Monitor, Gamepad2, Check, ArrowRight } from "lucide-react";
import { CafeConfig } from "../types";

interface PricingProps {
  config?: CafeConfig;
  onBookClick: (platform?: "PC" | "PS5") => void;
}

export default function Pricing({ config, onBookClick }: PricingProps) {
  const pcRate = config?.pcPrice ?? 40;
  const ps5Rate = config?.ps5Price ?? 60;

  const plans = [
    {
      id: "PC" as const,
      name: "High-Spec Gaming PC",
      price: `₹${pcRate}`,
      period: "hour",
      icon: <Monitor className="w-8 h-8 text-red-500" />,
      description: "Best for FPS, MOBA, and battle royale competitive play.",
      badge: "Popular Zone",
      features: [
        "Intel Core i5 13th/14th Gen",
        "NVIDIA RTX 4060 / RTX 5060",
        "240Hz Gaming Monitor (Ultra Smooth)",
        "Mechanical RGB Keyboard",
        "Gaming Mouse & Headset included",
        "Lag-free fiber high-speed internet"
      ],
      ctaText: "Book Gaming PC"
    },
    {
      id: "PS5" as const,
      name: "PlayStation 5 Console",
      price: `₹${ps5Rate}`,
      period: "hour",
      icon: <Gamepad2 className="w-8 h-8 text-red-500" />,
      description: "Ideal for EA FC, racing games, fighting games, and local multiplayer.",
      badge: "Console Lounge",
      features: [
        "PlayStation 5 Console (Disc Edition)",
        "50-inch Smart 4K TV screen",
        "Two DualSense wireless controllers",
        "Cozy comfortable sofa seating",
        "Latest titles pre-installed (EA FC 26, etc.)",
        "High-Speed Internet for multiplayer"
      ],
      ctaText: "Book PS5 Lounge"
    }
  ];

  return (
    <section id="pricing" className="py-24 bg-[#050505] relative overflow-hidden border-t border-white/10 scroll-mt-20">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 right-0 w-96 h-96 rounded-full bg-red-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-96 h-96 rounded-full bg-red-800/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-red-500 font-bold uppercase tracking-[0.2em] text-xs">TRANSPARENT RATES</span>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter uppercase italic mt-2 mb-4">
            Affordable Gaming Pricing
          </h2>
          <p className="text-zinc-400 text-sm tracking-wide">
            No hidden charges. Enjoy high-spec gaming environments at friendly rates with discounts on bulk bookings.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="relative flex flex-col justify-between rounded-sm bg-[#111111] border border-white/10 hover:border-red-600/50 p-8 sm:p-10 transition-all duration-300 shadow-xl shadow-black/60 group"
            >
              <div>
                {/* Header Row */}
                <div className="flex items-start justify-between mb-6">
                  <div className="p-3.5 rounded-sm bg-red-950/30 text-red-500 border border-white/10">
                    {plan.icon}
                  </div>
                  <span className="px-3.5 py-1 text-[9px] font-bold uppercase tracking-widest rounded-sm bg-red-950/40 text-red-500 border border-white/10">
                    {plan.badge}
                  </span>
                </div>

                {/* Name */}
                <h3 className="text-xl font-black uppercase italic text-white mb-2">{plan.name}</h3>
                <p className="text-zinc-400 text-xs mb-6 leading-relaxed tracking-wide">{plan.description}</p>

                {/* Price Display */}
                <div className="flex items-baseline mb-8">
                  <span className="text-4xl sm:text-5xl font-black text-white tracking-tighter italic">{plan.price}</span>
                  <span className="text-zinc-500 text-xs uppercase tracking-widest font-bold ml-2">/ {plan.period}</span>
                </div>

                {/* Features List */}
                <ul className="space-y-4 border-t border-white/10 pt-6 mb-10">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-xs text-zinc-300 tracking-wide">
                      <div className="w-1.5 h-1.5 bg-red-600 rounded-none shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <button
                id={`pricing-book-btn-${plan.id}`}
                onClick={() => onBookClick(plan.id)}
                className="w-full py-4 rounded-sm bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer shadow-[0_0_15px_rgba(220,38,38,0.05)] hover:shadow-[0_0_20px_rgba(220,38,38,0.4)]"
              >
                <span>{plan.ctaText}</span>
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Dynamic Pricing Note */}
        <div className="mt-16 text-center max-w-xl mx-auto p-5 rounded-sm bg-red-950/10 border border-white/10">
          <p className="text-xs text-zinc-400 leading-relaxed tracking-wide">
            💡 <strong className="text-white uppercase font-bold">Planning a lan tournament or bulk gaming night?</strong> Contact us on WhatsApp for custom session packages and full lounge booking discounts.
          </p>
        </div>

      </div>
    </section>
  );
}
