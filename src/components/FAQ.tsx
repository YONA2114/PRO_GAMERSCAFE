import React, { useState } from "react";
import { Plus, Minus, HelpCircle } from "lucide-react";
import { CafeConfig, FAQItem } from "../types";

interface FAQProps {
  config?: CafeConfig;
  faqs?: FAQItem[];
}

export default function FAQ({ config, faqs: propsFaqs }: FAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const pcRate = config?.pcPrice ?? 40;
  const ps5Rate = config?.ps5Price ?? 60;

  const defaultFaqs = [
    {
      q: "What are the pricing rates for Gaming PCs and PS5s?",
      a: `Our standard rates are ₹${pcRate} per hour for high-spec Gaming PCs and ₹${ps5Rate} per hour for the PlayStation 5 console zones. No registration or hidden fee required.`
    },
    {
      q: "What configurations do your Gaming PCs have?",
      a: "Our high-performance gaming rigs are powered by 13th and 14th Gen Intel Core i5 processors paired with NVIDIA RTX 4060 and RTX 5060 graphics cards. All stations are equipped with ultra-smooth 240Hz monitors, mechanical keyboards, gaming mice, and premium noise-canceling headsets."
    },
    {
      q: "How does the real-time booking system work?",
      a: "You select your platform (PC or PS5), enter players count and date. Our system checks real-time slot bookings in our Firestore database to display accurate vacant stations. You then pick a slot, enter your name/phone, and submit. Upon successful booking, you get a booking ID with a WhatsApp link to share your receipt with us!"
    },
    {
      q: "Can I bring my own peripherals (Mouse, Keyboard, Headset)?",
      a: "Yes, absolutely! You are welcome to plug in your own gaming peripherals. Our staff will happily assist you in connecting and configuring them."
    },
    {
      q: "Can I request to cancel or reschedule my booked slots?",
      a: "If you need to change or cancel your slot, please contact our administrator directly on WhatsApp. We will update your reservation instantly."
    },
    {
      q: "Do you host esports tournaments or multiplayer LAN events?",
      a: "Yes, we regularly host local Valorant, Counter-Strike, and EA FC tournaments. We also offer bulk packages for private LAN parties, birthday gaming events, or corporate outings. Contact us on WhatsApp for bookings!"
    }
  ];

  const customFaqs = propsFaqs && propsFaqs.length > 0
    ? propsFaqs.map(f => ({
        q: f.question || (f as any).q || "",
        a: f.answer || (f as any).a || ""
      }))
    : defaultFaqs;

  const faqs = customFaqs.length > 0 ? customFaqs : defaultFaqs;

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-24 bg-[#050505] relative overflow-hidden border-t border-white/10">
      <div className="absolute top-1/2 left-0 w-80 h-80 rounded-full bg-red-600/5 blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-red-500 font-bold uppercase tracking-[0.2em] text-xs">FAQ</span>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter uppercase italic mt-2 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-zinc-400 text-sm tracking-wide">
            Have questions about specifications, licensing, booking, or payments? Find instant answers below.
          </p>
        </div>

        {/* Accordions */}
        <div className="space-y-4">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className="rounded-sm border border-white/10 bg-[#111111]/40 overflow-hidden transition-all duration-300 hover:border-red-600/30"
              >
                <button
                  onClick={() => toggleAccordion(i)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                >
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    {faq.q}
                  </span>
                  <div className={`p-1.5 rounded-sm border border-white/10 text-red-500 transition-transform ${isOpen ? 'rotate-180 bg-red-950/20' : ''}`}>
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                </button>

                <div
                  className={`transition-all duration-300 ease-in-out ${
                    isOpen ? "max-h-[250px] border-t border-white/10 p-6 bg-[#0E0E0E]" : "max-h-0 overflow-hidden"
                  }`}
                >
                  <p className="text-zinc-400 text-xs leading-relaxed tracking-wide">
                    {faq.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
