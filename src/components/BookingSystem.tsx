import React, { useState, useEffect } from "react";
import { 
  Calendar, 
  Clock, 
  Users, 
  Monitor, 
  Gamepad2, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Phone, 
  AlertTriangle,
  XCircle,
  HelpCircle
} from "lucide-react";
import { collection, addDoc, getDocs, query, where, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db, Booking, CafeConfig, handleFirestoreError, OperationType } from "../firebase";

interface BookingSystemProps {
  initialPlatform?: "PC" | "PS5";
  config: CafeConfig;
  onSuccess: () => void;
}

function parseStartTimeToMinutes(slot: string): number {
  if (!slot) return 9999;
  const startTimePart = slot.split(/[-–to]/)[0].trim();
  const match = startTimePart.match(/(\d{1,2}):?(\d{2})?\s*(AM|PM|am|pm)?/i);
  if (!match) return 9999;

  let hours = parseInt(match[1], 10);
  const minutes = match[2] ? parseInt(match[2], 10) : 0;
  const period = match[3] ? match[3].toUpperCase() : null;

  if (period === "PM" && hours < 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

export default function BookingSystem({ initialPlatform = "PC", config, onSuccess }: BookingSystemProps) {
  // Booking Form State
  const [step, setStep] = useState(1);
  const [platform, setPlatform] = useState<"PC" | "PS5">(initialPlatform);
  const [players, setPlayers] = useState<number>(1);
  const [bookingDate, setBookingDate] = useState<string>(
    new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split("T")[0]
  );
  const [timeSlot, setTimeSlot] = useState<string>("");
  const [hours, setHours] = useState<number>(1);
  const [fullName, setFullName] = useState<string>("");
  const [mobileNumber, setMobileNumber] = useState<string>("");
  
  // Loading & UI States
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"book" | "lookup">("book");

  // Slot occupancy map
  const [slotOccupancy, setSlotOccupancy] = useState<Record<string, number>>({});
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Search/Lookup states
  const [searchMobile, setSearchMobile] = useState("");
  const [searchResults, setSearchResults] = useState<Booking[]>([]);
  const [searching, setSearching] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // Sync initial platform prop
  useEffect(() => {
    if (initialPlatform) {
      setPlatform(initialPlatform);
    }
  }, [initialPlatform]);

  // Fetch slot occupancy for the selected date and platform
  useEffect(() => {
    async function fetchOccupancy() {
      if (!bookingDate) return;
      setLoadingSlots(true);
      try {
        const bookingsCol = collection(db, "bookings");
        const q = query(
          bookingsCol,
          where("date", "==", bookingDate),
          where("platform", "==", platform),
          where("status", "in", ["pending", "approved"])
        );
        const snapshot = await getDocs(q);
        
        const occupancy: Record<string, number> = {};
        // Initialize slots
        config.availableSlots.forEach(slot => {
          occupancy[slot] = 0;
        });

        snapshot.forEach(doc => {
          const booking = doc.data() as Booking;
          if (occupancy[booking.timeSlot] !== undefined) {
            occupancy[booking.timeSlot] += booking.players;
          } else {
            occupancy[booking.timeSlot] = booking.players;
          }
        });

        setSlotOccupancy(occupancy);
      } catch (err) {
        console.error("Error loading slot occupancy:", err);
        handleFirestoreError(err, OperationType.LIST, "bookings");
      } finally {
        setLoadingSlots(false);
      }
    }

    fetchOccupancy();
  }, [bookingDate, platform, config.availableSlots]);

  // Calculate rate
  const ratePerHour = platform === "PC" ? config.pcPrice : config.ps5Price;
  const totalAmount = players * hours * ratePerHour;
  const maxCapacity = platform === "PC" ? config.totalPCs : config.totalPS5s;

  const handleNextStep = () => {
    if (step === 1) {
      if (players > maxCapacity) {
        setErrorMsg(`Maximum capacity is ${maxCapacity} players for ${platform}.`);
        return;
      }
      setErrorMsg("");
      setStep(2);
    } else if (step === 2) {
      if (!timeSlot) {
        setErrorMsg("Please select an available time slot.");
        return;
      }
      const occupied = slotOccupancy[timeSlot] || 0;
      const left = maxCapacity - occupied;
      if (players > left) {
        setErrorMsg(`Only ${left} slot(s) left in this time range. Choose another slot or decrease players.`);
        return;
      }
      setErrorMsg("");
      setStep(3);
    }
  };

  const handlePrevStep = () => {
    setErrorMsg("");
    setStep(prev => prev - 1);
  };

  const generateBookingId = () => {
    const random = Math.floor(1000 + Math.random() * 9000);
    const dateStr = bookingDate.replace(/-/g, "");
    return `PGC-${dateStr}-${random}`;
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !mobileNumber.trim()) {
      setErrorMsg("Please enter your full name and mobile number.");
      return;
    }
    
    // Simple Indian Mobile validation
    if (!/^\d{10}$/.test(mobileNumber.replace(/\D/g, ""))) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const bookingId = generateBookingId();
    const newBooking: Booking = {
      bookingId,
      name: fullName.trim(),
      mobile: mobileNumber.trim(),
      platform,
      players,
      date: bookingDate,
      timeSlot,
      hours,
      totalAmount,
      status: "approved",
    };

    try {
      const bookingsCol = collection(db, "bookings");
      
      // Double check slot occupancy inside a mock transac or check first
      const q = query(
        bookingsCol,
        where("date", "==", bookingDate),
        where("platform", "==", platform),
        where("timeSlot", "==", timeSlot),
        where("status", "in", ["pending", "approved"])
      );
      
      let snapshot;
      try {
        snapshot = await getDocs(q);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, "bookings");
        throw err;
      }
      
      let currentOccupied = 0;
      snapshot.forEach(doc => {
        const b = doc.data() as Booking;
        currentOccupied += b.players;
      });

      if (currentOccupied + players > maxCapacity) {
        throw new Error("This slot was recently booked. Only " + (maxCapacity - currentOccupied) + " spot(s) remaining.");
      }

      try {
        await addDoc(bookingsCol, {
          ...newBooking,
          createdAt: serverTimestamp()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, "bookings");
        throw err;
      }

      setConfirmedBooking(newBooking);
      onSuccess();
      performWhatsAppRedirect(newBooking);
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred while saving your booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const performWhatsAppRedirect = (b: Booking) => {
    const formattedDate = new Date(b.date).toLocaleDateString("en-IN", {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    const msg = `*Booking Confirmed - Pro Gamers Cafe*%0A%0A` +
      `*Booking ID:* ${b.bookingId}%0A` +
      `*Name:* ${b.name}%0A` +
      `*Phone:* ${b.mobile}%0A` +
      `*Platform:* ${b.platform === 'PC' ? 'RTX Gaming PC' : 'PlayStation 5'}%0A` +
      `*Date:* ${formattedDate}%0A` +
      `*Time Slot:* ${b.timeSlot}%0A` +
      `*Duration:* ${b.hours} Hour(s)%0A` +
      `*Players:* ${b.players}%0A` +
      `*Total Amount:* ₹${b.totalAmount}%0A%0A` +
      `Please show this receipt upon arrival at the Cafe. See you soon! 🎮`;

    const url = `https://wa.me/919820724270?text=${msg}`;
    const opened = window.open(url, "_blank");
    if (!opened) {
      window.location.href = url;
    }
  };

  const handleWhatsAppRedirect = () => {
    if (!confirmedBooking) return;
    performWhatsAppRedirect(confirmedBooking);
  };

  const handleSearchBookings = async () => {
    if (!searchMobile.trim()) return;
    setSearching(true);
    setSearchResults([]);
    try {
      const cleanPhone = searchMobile.replace(/\D/g, "");
      const bookingsCol = collection(db, "bookings");
      const q = query(
        bookingsCol, 
        where("mobile", "==", cleanPhone)
      );
      let snap;
      try {
        snap = await getDocs(q);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, "bookings");
        return;
      }
      const results: Booking[] = [];
      snap.forEach(doc => {
        results.push({ id: doc.id, ...doc.data() } as Booking);
      });
      // Sort by date desc
      results.sort((a,b) => b.date.localeCompare(a.date));
      setSearchResults(results);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  const handleCancelBooking = async (booking: Booking) => {
    if (!booking.id) return;
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    
    setCancellingId(booking.id);
    try {
      const docRef = doc(db, "bookings", booking.id);
      try {
        await updateDoc(docRef, { status: "cancelled" });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `bookings/${booking.id}`);
        throw err;
      }
      
      // Update local array state
      setSearchResults(prev => prev.map(item => {
        if (item.id === booking.id) {
          return { ...item, status: "cancelled" };
        }
        return item;
      }));
    } catch (err) {
      alert("Failed to cancel booking. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section id="booking" className="py-24 bg-[#0A0A0A] relative overflow-hidden border-t border-white/10 scroll-mt-20">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-red-600/5 blur-[150px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
        
          {/* BOOKING PORTAL */}
          <div className="bg-[#111111] border border-white/10 rounded-sm p-6 sm:p-10 shadow-2xl relative overflow-hidden">
            
            {/* Confirmed Receipt View */}
            {confirmedBooking ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-950/40 border border-green-500 rounded-sm flex items-center justify-center mx-auto mb-6 text-green-500 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                  <CheckCircle2 className="w-8 h-8 animate-bounce" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white uppercase italic tracking-tighter mb-2">Booking Approved & Redirecting to WhatsApp...</h3>
                <p className="text-zinc-400 text-xs max-w-md mx-auto mb-8 tracking-wide">
                  Your seat has been directly approved in our admin system. You are being redirected to WhatsApp to receive your instant confirmation receipt. If it did not open automatically, please click the button below.
                </p>

                {/* Receipt Card */}
                <div className="max-w-md mx-auto bg-[#0A0A0A] border border-white/10 rounded-sm p-6 text-left mb-8 relative">
                  <div className="flex justify-between items-center pb-4 border-b border-white/10 mb-4">
                    <div>
                      <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Booking ID</span>
                      <p className="text-sm font-black text-red-500 italic tracking-tight">{confirmedBooking.bookingId}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-sm border border-green-700/40 bg-green-950/40 text-[9px] text-green-500 font-bold uppercase tracking-widest">
                      DIRECTLY APPROVED
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-500 uppercase font-bold tracking-wider text-[10px]">Gamer:</span>
                      <strong className="text-white">{confirmedBooking.name}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 uppercase font-bold tracking-wider text-[10px]">Phone:</span>
                      <span className="text-zinc-300">{confirmedBooking.mobile}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 uppercase font-bold tracking-wider text-[10px]">Platform:</span>
                      <strong className="text-white">
                        {confirmedBooking.platform === "PC" ? "RTX Gaming PC" : "PlayStation 5"}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 uppercase font-bold tracking-wider text-[10px]">Date & Slot:</span>
                      <span className="text-zinc-300">{confirmedBooking.date} | {confirmedBooking.timeSlot}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500 uppercase font-bold tracking-wider text-[10px]">Players & Duration:</span>
                      <span className="text-zinc-300">{confirmedBooking.players} player(s) for {confirmedBooking.hours} hr(s)</span>
                    </div>
                    <div className="flex justify-between border-t border-white/10 pt-3 text-sm">
                      <span className="text-zinc-400 font-bold uppercase tracking-wider text-[10px]">Total Amount:</span>
                      <strong className="text-red-500 text-lg font-black italic tracking-tighter">₹{confirmedBooking.totalAmount}</strong>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-center gap-4 max-w-md mx-auto">
                  <button
                    onClick={handleWhatsAppRedirect}
                    className="flex-1 py-4 px-6 rounded-sm bg-green-600 hover:bg-green-500 text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_20px_rgba(22,163,74,0.3)]"
                  >
                    <Phone className="w-4 h-4 fill-current" />
                    Send WhatsApp Receipt
                  </button>
                  <button
                    onClick={() => {
                      setConfirmedBooking(null);
                      setStep(1);
                      setFullName("");
                      setMobileNumber("");
                    }}
                    className="py-4 px-6 rounded-sm bg-transparent border border-white/10 hover:border-white/20 text-zinc-400 hover:text-white font-bold text-xs uppercase tracking-widest cursor-pointer transition-all"
                  >
                    Book Another
                  </button>
                </div>
              </div>
            ) : (
              /* ACTIVE FORM WORKFLOW */
              <div>
                
                {/* Steps indicator */}
                <div className="flex items-center justify-between mb-10 relative">
                  <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-white/10 -translate-y-1/2 -z-10" />
                  {[1, 2, 3].map((s) => (
                    <div
                      key={s}
                      className={`w-8 h-8 rounded-sm flex items-center justify-center font-bold text-xs border transition-all duration-300 ${
                        step >= s
                          ? "bg-red-600 border-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]"
                          : "bg-[#111111] border-white/10 text-zinc-500"
                      }`}
                    >
                      {s}
                    </div>
                  ))}
                </div>

                {errorMsg && (
                  <div className="mb-6 p-4 rounded-sm bg-red-950/20 border border-white/10 text-red-500 text-xs uppercase tracking-wider font-bold flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* STEP 1: Select Platform, Players, Date */}
                {step === 1 && (
                  <div>
                    <h3 className="text-base font-black text-white uppercase italic tracking-wider mb-6 flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-red-500" />
                      Step 1: Choose Your Session
                    </h3>
                    
                    {/* Platform toggle cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                      <button
                        type="button"
                        onClick={() => {
                          setPlatform("PC");
                          if (players > config.totalPCs) setPlayers(1);
                        }}
                        className={`p-6 rounded-sm border text-left flex items-start gap-4 transition-all cursor-pointer ${
                          platform === "PC"
                            ? "border-red-600 bg-red-950/20 shadow-[0_0_20px_rgba(220,38,38,0.15)]"
                            : "border-white/10 bg-[#0A0A0A] hover:border-white/20"
                        }`}
                      >
                        <div className={`p-3 rounded-sm ${platform === 'PC' ? 'bg-red-600 text-white' : 'bg-zinc-900 text-zinc-500'}`}>
                          <Monitor className="w-5 h-5" />
                        </div>
                        <div>
                          <strong className="block text-white text-sm uppercase font-black italic">Gaming PC</strong>
                          <span className="text-xs text-zinc-500 block mt-1">₹{config.pcPrice || 40}/hr • Core i5 / RTX 4060/5060</span>
                          <span className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-2 block">
                            {config.totalPCs} stations available
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPlatform("PS5");
                          if (players > config.totalPS5s) setPlayers(1);
                        }}
                        className={`p-6 rounded-sm border text-left flex items-start gap-4 transition-all cursor-pointer ${
                          platform === "PS5"
                            ? "border-red-600 bg-red-950/20 shadow-[0_0_20px_rgba(220,38,38,0.15)]"
                            : "border-white/10 bg-[#0A0A0A] hover:border-white/20"
                        }`}
                      >
                        <div className={`p-3 rounded-sm ${platform === 'PS5' ? 'bg-red-600 text-white' : 'bg-zinc-900 text-zinc-500'}`}>
                          <Gamepad2 className="w-5 h-5" />
                        </div>
                        <div>
                          <strong className="block text-white text-sm uppercase font-black italic">PlayStation 5</strong>
                          <span className="text-xs text-zinc-500 block mt-1">₹{config.ps5Price || 60}/hr • 50" Smart TV • Sofas</span>
                          <span className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-2 block">
                            {config.totalPS5s} stations available
                          </span>
                        </div>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                      {/* Players count */}
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-red-500" />
                          Number of Players
                        </label>
                        <select
                          value={players}
                          onChange={(e) => setPlayers(Number(e.target.value))}
                          className="w-full bg-[#0A0A0A] border border-white/10 rounded-sm px-4 py-3.5 text-white text-xs focus:outline-none focus:border-red-500"
                        >
                          {Array.from({ length: maxCapacity }, (_, i) => i + 1).map((n) => (
                            <option key={n} value={n}>
                              {n} Gamer{n > 1 ? "s" : ""}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Date selection */}
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-red-500" />
                          Booking Date
                        </label>
                        <input
                          type="date"
                          min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split("T")[0]}
                          value={bookingDate}
                          onChange={(e) => setBookingDate(e.target.value)}
                          className="w-full bg-[#0A0A0A] border border-white/10 rounded-sm px-4 py-3 text-white text-xs focus:outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-white/10">
                      <button
                        onClick={handleNextStep}
                        className="px-6 py-3.5 rounded-sm bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer"
                      >
                        Next Step
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Slots & Hours */}
                {step === 2 && (
                  <div>
                    <h3 className="text-base font-black text-white uppercase italic tracking-wider mb-4 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-red-500" />
                      Step 2: Time Slot & Duration
                    </h3>

                    <p className="text-xs text-zinc-500 mb-6 tracking-wide">
                      *Please select your preferred hourly time slot.
                    </p>

                    {loadingSlots ? (
                      <div className="flex items-center justify-center py-12 gap-3 text-zinc-400 text-xs uppercase tracking-widest">
                        <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                        <span>Calculating real-time hardware slot availability...</span>
                      </div>
                    ) : (
                      /* Slots Grid */
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-8">
                        {[...config.availableSlots]
                          .sort((a, b) => parseStartTimeToMinutes(a) - parseStartTimeToMinutes(b))
                          .map((slot) => {
                          const occupied = slotOccupancy[slot] || 0;
                          const left = maxCapacity - occupied;
                          const isFullyBooked = left <= 0;
                          const isSelected = timeSlot === slot;

                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isFullyBooked}
                              onClick={() => setTimeSlot(slot)}
                              className={`p-3.5 rounded-sm border text-left transition-all ${
                                isFullyBooked
                                  ? "border-zinc-900 bg-zinc-950/20 text-zinc-600 cursor-not-allowed opacity-50"
                                  : isSelected
                                  ? "border-red-600 bg-red-950/30 text-white"
                                  : "border-white/10 bg-[#0A0A0A] hover:border-white/20 cursor-pointer"
                              }`}
                            >
                              <span className={`block text-xs font-bold ${isFullyBooked ? 'text-zinc-600' : 'text-white'}`}>
                                {slot}
                              </span>
                              {isFullyBooked && (
                                <span className="text-[9px] uppercase font-bold mt-1.5 block text-red-950">
                                  Fully Booked
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Booking duration hours selector */}
                    <div className="mb-8 max-w-sm">
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-red-500" />
                        Duration of Play
                      </label>
                      <select
                        value={hours}
                        onChange={(e) => setHours(Number(e.target.value))}
                        className="w-full bg-[#0A0A0A] border border-white/10 rounded-sm px-4 py-3.5 text-white text-xs focus:outline-none focus:border-red-500"
                      >
                        {[1, 2, 3, 4, 5, 6, 8].map((hr) => (
                          <option key={hr} value={hr}>
                            {hr} Hour{hr > 1 ? "s" : ""} Session
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex justify-between pt-4 border-t border-white/10">
                      <button
                        onClick={handlePrevStep}
                        className="px-5 py-3.5 rounded-sm border border-white/10 hover:bg-zinc-900 text-zinc-400 hover:text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                      </button>
                      <button
                        onClick={handleNextStep}
                        className="px-6 py-3.5 rounded-sm bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer"
                      >
                        Next Step
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: Checkout Details */}
                {step === 3 && (
                  <form onSubmit={handleBookingSubmit}>
                    <h3 className="text-base font-black text-white uppercase italic tracking-wider mb-6 flex items-center gap-2">
                      <Users className="w-4 h-4 text-red-500" />
                      Step 3: Gamer Information
                    </h3>

                    {/* Input name & number */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">
                          Your Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Rahul Sharma"
                          className="w-full bg-[#0A0A0A] border border-white/10 rounded-sm px-4 py-3.5 text-white text-xs focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">
                          10-Digit Mobile Number
                        </label>
                        <input
                          type="tel"
                          required
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                          placeholder="e.g. 9820724270"
                          className="w-full bg-[#0A0A0A] border border-white/10 rounded-sm px-4 py-3.5 text-white text-xs focus:outline-none focus:border-red-500"
                        />
                      </div>
                    </div>

                    {/* Summary row */}
                    <div className="p-6 rounded-sm bg-[#0A0A0A] border border-white/10 mb-8">
                      <h4 className="text-[10px] font-bold uppercase text-red-500 tracking-widest mb-4">Reservation Summary</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="text-zinc-500 block mb-1 uppercase font-bold text-[9px] tracking-wider">Platform</span>
                          <strong className="text-white text-xs uppercase">{platform === "PC" ? "RTX Gaming PC" : "PS5 Console"}</strong>
                        </div>
                        <div>
                          <span className="text-zinc-500 block mb-1 uppercase font-bold text-[9px] tracking-wider">Date & Slot</span>
                          <strong className="text-white text-xs">{bookingDate} • {timeSlot}</strong>
                        </div>
                        <div>
                          <span className="text-zinc-500 block mb-1 uppercase font-bold text-[9px] tracking-wider">Gamers</span>
                          <strong className="text-white text-xs">{players} Player{players > 1 ? "s" : ""}</strong>
                        </div>
                        <div>
                          <span className="text-zinc-500 block mb-1 uppercase font-bold text-[9px] tracking-wider">Duration</span>
                          <strong className="text-white text-xs">{hours} Hour{hours > 1 ? "s" : ""}</strong>
                        </div>
                      </div>
                      <div className="border-t border-white/10 mt-4 pt-4 flex justify-between items-center">
                        <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Estimated Amount:</span>
                        <div className="text-right">
                          <strong className="text-red-500 text-2xl font-black italic tracking-tighter">₹{totalAmount}</strong>
                          <span className="text-[9px] text-zinc-500 block mt-0.5">Pay at Cafe ({players} × ₹{ratePerHour}/hr × {hours} hrs)</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between pt-4 border-t border-white/10">
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="px-5 py-3.5 rounded-sm border border-white/10 hover:bg-zinc-900 text-zinc-400 hover:text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-8 py-3.5 rounded-sm bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {submitting ? "Booking..." : "Confirm & Book"}
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

      </div>
    </section>
  );
}
