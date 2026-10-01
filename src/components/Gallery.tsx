import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Image as ImageIcon, Eye, Camera } from "lucide-react";
import { GalleryItem } from "../types";

interface GalleryProps {
  items: GalleryItem[];
}

export default function Gallery({ items }: GalleryProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  const categories = ["All", "Gaming PCs", "PlayStation Zone"];

  const filteredItems = items.filter((item) => {
    return activeCategory === "All" || item.category === activeCategory;
  });

  return (
    <section id="gallery" className="py-24 bg-[#050505] relative overflow-hidden border-t border-white/10 scroll-mt-20">
      <div className="absolute top-1/4 left-0 w-80 h-80 rounded-full bg-red-600/5 blur-[100px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-red-500 font-bold uppercase tracking-[0.2em] text-xs">TOUR THE ARENA</span>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter uppercase italic mt-2 mb-4">
            Lounge Photo Gallery
          </h2>
          <p className="text-zinc-400 text-sm tracking-wide">
            Take a visual tour of Pro Gamers Cafe. Experience the immersive lighting, ergonomic seating, and tournament desks designed for gamers.
          </p>
        </div>

        {/* Filter categories */}
        <div className="flex items-center justify-start md:justify-center gap-2 overflow-x-auto pb-4 mb-12 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2.5 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-all duration-300 flex-shrink-0 cursor-pointer ${
                activeCategory === cat
                  ? "bg-red-600 text-white border border-red-500 shadow-[0_0_15px_rgba(220,38,38,0.4)]"
                  : "bg-[#111111] text-zinc-400 hover:text-white border border-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, i) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                key={item.id || i}
                onClick={() => setSelectedImage(item)}
                className="relative aspect-square rounded-sm overflow-hidden bg-[#111111] border border-white/10 hover:border-red-600/40 group shadow-lg cursor-pointer shadow-black/40"
              >
                {/* Image */}
                <img
                  src={item.url}
                  alt={item.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                />

                {/* Hover overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5" />

                {/* Hover metadata & icon */}
                <div className="absolute inset-0 flex flex-col justify-between p-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                  <div className="self-end p-2 rounded-sm bg-red-600 text-white shadow-lg shadow-red-600/40">
                    <Eye className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[9px] font-black tracking-widest text-red-500 uppercase block mb-1">
                      {item.category}
                    </span>
                    <h4 className="text-sm font-black text-white uppercase italic tracking-tight leading-tight">
                      {item.title}
                    </h4>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Lightbox Modal */}
        <AnimatePresence>
          {selectedImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedImage(null)}
              className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-10 cursor-zoom-out"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.3 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-5xl max-h-[85vh] rounded-sm overflow-hidden bg-[#111111] border border-white/10 flex flex-col"
              >
                <img
                  src={selectedImage.url}
                  alt={selectedImage.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto max-h-[70vh] object-contain"
                />
                
                {/* Meta details footer in modal */}
                <div className="p-6 bg-[#0E0E0E] border-t border-white/10 text-left">
                  <span className="text-xs font-black tracking-widest text-red-500 uppercase block mb-1">
                    {selectedImage.category}
                  </span>
                  <h3 className="text-lg font-black uppercase italic tracking-tight text-white">{selectedImage.title}</h3>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-4 right-4 p-2 rounded-sm bg-black/70 border border-white/10 text-zinc-400 hover:text-white hover:bg-black transition-all cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
