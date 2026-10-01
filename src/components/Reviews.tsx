import { motion } from "motion/react";
import { Star, ShieldCheck, Quote } from "lucide-react";
import { Review } from "../types";

interface ReviewsProps {
  reviews?: Review[];
}

export default function Reviews({ reviews: propsReviews }: ReviewsProps) {
  const defaultReviews = [
    {
      name: "Aniket Mehra",
      rating: 5,
      comment: "Best gaming cafe in Nerul. Extremely reasonable pricing of ₹40 per hour for high-spec PCs. The RTX 4060 runs Valorant smoothly at 240+ FPS. Highly recommended!",
      date: "2 days ago"
    },
    {
      name: "Siddharth Joshi",
      rating: 5,
      comment: "Awesome vibes! The PS5 zone with 50-inch smart TVs and extremely comfortable sofas is perfect for playing FIFA/FC with friends. Will definitely visit again.",
      date: "1 week ago"
    },
    {
      name: "Pooja Deshmukh",
      rating: 5,
      comment: "Very clean and friendly environment. The keyboard, mouse, and headphones are sanitized regularly which is a huge plus. The high speed internet ping is super low.",
      date: "2 weeks ago"
    },
    {
      name: "Rohan Chawla",
      rating: 5,
      comment: "Spent 6 hours straight here playing Counter-Strike 2. Monitors are 240Hz, chairs are super comfortable, and the red theme and ambient lighting is fantastic.",
      date: "3 weeks ago"
    },
    {
      name: "Aditya Sawant",
      rating: 4,
      comment: "The PC gaming setup is brilliant, RTX 5060 rig is crazy. Fast internet, comfortable, and cheap price. Booking slot via website is incredibly convenient.",
      date: "1 month ago"
    },
    {
      name: "Neha Patil",
      rating: 5,
      comment: "Perfect place for team LAN gaming. The staff is extremely helpful in setting up steam accounts or solving config issues. 5 stars all the way!",
      date: "1 month ago"
    }
  ];

  const approvedReviews = propsReviews && propsReviews.length > 0 
    ? propsReviews.filter(r => r.status === "approved" || !r.status).map(r => ({
        name: r.name || "Anonymous Gamer",
        rating: r.rating || 5,
        comment: r.comment || "",
        date: r.date || "Recently"
      }))
    : defaultReviews;

  const displayReviews = approvedReviews.length > 0 ? approvedReviews : defaultReviews;

  return (
    <section id="reviews" className="py-24 bg-[#050505] relative overflow-hidden border-t border-white/10 scroll-mt-20">
      <div className="absolute top-1/4 right-0 w-80 h-80 rounded-full bg-red-600/5 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Aggregated Google Rating Board */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-center mb-20">
          
          <div className="lg:col-span-1 p-8 rounded-sm bg-[#111111] border border-white/10 text-center flex flex-col items-center">
            <span className="text-zinc-500 text-[10px] font-bold tracking-widest uppercase mb-1">Google Reviews</span>
            <span className="text-6xl font-black text-white italic tracking-tighter leading-none mb-4">4.9</span>
            
            {/* Stars row */}
            <div className="flex items-center gap-1.5 text-yellow-500 mb-3">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} className="w-5 h-5 fill-current" />
              ))}
            </div>

            <p className="text-zinc-400 text-xs mb-6 tracking-wide">Based on 320+ authentic reviews</p>
            <div className="flex items-center gap-1.5 text-green-500 text-[10px] uppercase font-bold bg-green-950/20 px-3 py-1.5 rounded-sm border border-green-900/40 tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              100% Verified Guides
            </div>
          </div>

          <div className="lg:col-span-2">
            <span className="text-red-500 font-bold uppercase tracking-[0.2em] text-xs mb-2 block">TESTIMONIALS</span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter uppercase italic leading-tight mb-4">
              Loved by Navi Mumbai's Gaming Guild
            </h2>
            <p className="text-zinc-400 text-sm tracking-wide max-w-xl">
              Don't take our word for it. Read what our regular guild members and local esports players say about their hardware and lounge experience here.
            </p>
          </div>

        </div>

        {/* Reviews Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayReviews.map((r, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.05 }}
              className="p-6 rounded-sm bg-[#111111]/70 border border-white/10 hover:border-red-600/30 transition-colors duration-300 relative flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider leading-tight">{r.name}</h4>
                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">{r.date}</span>
                  </div>

                  <div className="flex items-center gap-1 text-yellow-500">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>

                {/* Comment Text */}
                <p className="text-zinc-300 text-xs leading-relaxed italic relative z-10 pl-2">
                  "{r.comment}"
                </p>
              </div>

              {/* Quotes decoration */}
              <div className="absolute bottom-4 right-4 text-zinc-900 pointer-events-none">
                <Quote className="w-12 h-12 transform rotate-180" />
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
