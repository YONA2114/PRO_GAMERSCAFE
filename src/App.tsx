import React, { useState, useEffect } from "react";
import { collection, doc, onSnapshot, addDoc } from "firebase/firestore";

import { db, auth, seedDatabaseIfNeeded, DEFAULT_SLOTS, DEFAULT_GAMES, DEFAULT_GALLERY, handleFirestoreError, OperationType } from "./firebase";
import { Booking, CafeConfig, Game, GalleryItem, Review, FAQItem, ContactMessage, NewsletterSubscriber } from "./types";

// Components
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Setup from "./components/Setup";
import Pricing from "./components/Pricing";
import BookingSystem from "./components/BookingSystem";
import Gallery from "./components/Gallery";
import WhyChooseUs from "./components/WhyChooseUs";
import Reviews from "./components/Reviews";
import Contact from "./components/Contact";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import FloatingWhatsApp from "./components/FloatingWhatsApp";

// Admin Dashboard Components
import AdminLoginModal from "./components/admin/AdminLoginModal";
import AdminDashboard from "./components/admin/AdminDashboard";

export default function App() {
  // Global configurations & static data synchronized with Firestore
  const [config, setConfig] = useState<CafeConfig>({
    pcPrice: 40,
    ps5Price: 60,
    totalPCs: 7,
    totalPS5s: 2,
    availableSlots: DEFAULT_SLOTS
  });
  
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);

  // UI state toggles
  const [bookingPlatform, setBookingPlatform] = useState<"PC" | "PS5" | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  // Admin Dashboard States
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");

  // Initialize and Seed Database if Empty, then fetch data
  useEffect(() => {
    async function initApp() {
      // Seed first
      await seedDatabaseIfNeeded();

      // Synchronize configurations
      const configDocRef = doc(db, "config", "settings");
      onSnapshot(configDocRef, (snap) => {
        if (snap.exists()) {
          setConfig(snap.data() as CafeConfig);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, "config/settings");
      });

      // Synchronize bookings
      const bookingsCol = collection(db, "bookings");
      onSnapshot(bookingsCol, (snap) => {
        const list: Booking[] = [];
        snap.forEach(d => {
          list.push({ id: d.id, ...d.data() } as Booking);
        });
        setBookings(list);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, "bookings");
      });

      // Synchronize games library
      const gamesCol = collection(db, "games");
      onSnapshot(gamesCol, (snap) => {
        const list: Game[] = [];
        snap.forEach(doc => {
          list.push({ id: doc.id, ...doc.data() } as Game);
        });
        setGames(list.length > 0 ? list : DEFAULT_GAMES);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, "games");
      });

      // Synchronize gallery photos
      const galleryCol = collection(db, "gallery");
      let hasAttemptedGallerySeed = false;

      onSnapshot(galleryCol, async (snap) => {
        if (snap.empty && !hasAttemptedGallerySeed) {
          const isAlreadySeeded = localStorage.getItem("pga_gallery_seeded");
          if (!isAlreadySeeded) {
            hasAttemptedGallerySeed = true;
            localStorage.setItem("pga_gallery_seeded", "true");
            for (const item of DEFAULT_GALLERY) {
              try {
                await addDoc(galleryCol, item);
              } catch (e) {
                console.warn("Could not seed default gallery item:", e);
              }
            }
            return;
          }
        }

        const list: GalleryItem[] = [];
        snap.forEach(docSnap => {
          const data = docSnap.data();
          list.push({
            title: data.title || "Pro Gamers Setup",
            category: data.category || "Gaming PCs",
            url: data.url || "",
            ...data,
            id: docSnap.id
          });
        });

        setGallery(list);
        setLoading(false);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, "gallery");
      });

      // Synchronize reviews
      const reviewsCol = collection(db, "reviews");
      onSnapshot(reviewsCol, (snap) => {
        const list: Review[] = [];
        snap.forEach(d => {
          list.push({ id: d.id, ...d.data() } as Review);
        });
        setReviews(list);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, "reviews");
      });

      // Synchronize messages
      const messagesCol = collection(db, "messages");
      onSnapshot(messagesCol, (snap) => {
        const list: ContactMessage[] = [];
        snap.forEach(d => {
          list.push({ id: d.id, ...d.data() } as ContactMessage);
        });
        setMessages(list);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, "messages");
      });

      // Synchronize FAQs
      const faqCol = collection(db, "faq");
      onSnapshot(faqCol, (snap) => {
        const list: FAQItem[] = [];
        snap.forEach(d => {
          list.push({ id: d.id, ...d.data() } as FAQItem);
        });
        setFaqs(list);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, "faq");
      });

      // Synchronize subscribers
      const subCol = collection(db, "subscribers");
      onSnapshot(subCol, (snap) => {
        const list: NewsletterSubscriber[] = [];
        snap.forEach(d => {
          list.push({ id: d.id, ...d.data() } as NewsletterSubscriber);
        });
        setSubscribers(list);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, "subscribers");
      });
    }

    initApp();
  }, []);

  const handleBookNowTrigger = (platform?: "PC" | "PS5") => {
    if (platform) {
      setBookingPlatform(platform);
    }
    setTimeout(() => {
      const element = document.getElementById("booking");
      if (element) {
        const offset = 85;
        const elementRect = element.getBoundingClientRect().top;
        const offsetPosition = elementRect + (window.scrollY || window.pageYOffset || 0) - offset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    }, 150);
  };

  const handleScrollToPricing = () => {
    setTimeout(() => {
      const element = document.getElementById("pricing");
      if (element) {
        const offset = 85;
        const elementRect = element.getBoundingClientRect().top;
        const offsetPosition = elementRect + (window.scrollY || window.pageYOffset || 0) - offset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    }, 150);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-white gap-6">
        {/* Loader Logo */}
        <div className="w-16 h-16 rounded-sm bg-red-600 border border-red-500 flex items-center justify-center font-black text-2xl italic tracking-tighter animate-pulse shadow-[0_0_30px_rgba(220,38,38,0.25)]">
          PGC
        </div>
        <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-red-500 mt-2">
          <div className="w-3.5 h-3.5 border border-red-500 border-t-transparent animate-spin rounded-none" />
          <span>Syncing Arena Data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-red-600 selection:text-white">
      
      {/* Navigation bar */}
      <Navbar
        onBookClick={() => handleBookNowTrigger()}
        onAdminClick={() => setIsAdminLoginOpen(true)}
      />

      {/* Main Page Layout Sections */}
      <Hero 
        config={config}
        onBookClick={() => handleBookNowTrigger()} 
        onPricingClick={handleScrollToPricing} 
      />

      <About config={config} />

      <Setup config={config} onBookClick={handleBookNowTrigger} />

      <Pricing config={config} onBookClick={handleBookNowTrigger} />

      {/* Booking Form with Real-time Seat Availability and WhatsApp Click-to-Chat */}
      <BookingSystem 
        initialPlatform={bookingPlatform} 
        config={config} 
        onSuccess={() => {
          // Success callback
        }}
      />

      <Gallery items={gallery} />

      <WhyChooseUs config={config} />

      <Reviews reviews={reviews} />

      <Contact config={config} />

      <FAQ config={config} faqs={faqs} />

      <Footer 
        config={config}
        onBookClick={() => handleBookNowTrigger()} 
        onAdminClick={() => setIsAdminLoginOpen(true)}
      />

      {/* Floating Call & WhatsApp Widgets */}
      <FloatingWhatsApp />

      {/* Enterprise Admin Authentication Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSuccess={(email) => {
          setAdminEmail(email);
          setIsAdminDashboardOpen(true);
        }}
      />

      {/* Full-screen Admin Enterprise Dashboard Overlay */}
      <AdminDashboard
        isOpen={isAdminDashboardOpen}
        onClose={() => setIsAdminDashboardOpen(false)}
        adminEmail={adminEmail}
        config={config}
        bookings={bookings}
        games={games}
        gallery={gallery}
        reviews={reviews}
        messages={messages}
        faqs={faqs}
        subscribers={subscribers}
      />

    </div>
  );
}
