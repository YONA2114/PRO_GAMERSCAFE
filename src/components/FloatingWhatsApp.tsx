import { MessageCircle, Phone, Sparkles } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export default function FloatingWhatsApp() {
  const [isOpen, setIsOpen] = useState(false);

  const handleWhatsApp = () => {
    window.open("https://wa.me/919820724270?text=Hi,%20I'd%20like%20to%20book%20a%20slot%20at%20Pro%20Gamers%20Cafe.", "_blank");
  };

  const handleCall = () => {
    window.open("tel:+919820724270", "_self");
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      
      {/* Floating Action Menu */}
      <AnimatePresence>
        {isOpen && (
          <div className="flex flex-col items-end gap-3 mb-2">
            
            {/* Call action button */}
            <motion.button
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              onClick={handleCall}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-red-600 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-red-600/30 border border-red-500 hover:bg-red-500 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 fill-current" />
              Call Lounge
            </motion.button>

            {/* WhatsApp action button */}
            <motion.button
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              transition={{ delay: 0.05 }}
              onClick={handleWhatsApp}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#25D366] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-green-600/30 border border-[#20ba59] hover:bg-[#20ba59] cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-current" />
              WhatsApp
            </motion.button>

          </div>
        )}
      </AnimatePresence>

      {/* Main Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-red-600 to-red-800 text-white flex items-center justify-center shadow-[0_4px_25px_rgba(220,38,38,0.45)] hover:shadow-[0_4px_35px_rgba(255,45,45,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 relative border border-red-500 cursor-pointer"
      >
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-green-500 border border-white animate-ping" />
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-green-500 border border-white" />
        
        {isOpen ? (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <MessageCircle className="w-6 h-6 fill-current" />
        )}
      </button>

    </div>
  );
}
