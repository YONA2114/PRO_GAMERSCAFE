import React, { useState } from "react";
import { Phone, MessageSquare, MapPin, Clock, Navigation, Send, CheckCircle2, Mail } from "lucide-react";
import { motion } from "motion/react";
import { CafeConfig } from "../types";

interface ContactProps {
  config?: CafeConfig;
}

export default function Contact({ config }: ContactProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);

  const phoneNum = config?.phone || "+91 98207 24270";
  const cleanPhone = phoneNum.replace(/[^0-9]/g, "");
  const supportEmail = config?.email || "info@progamerscafe.com";
  const addressText = config?.address || "Shop No. 14, 1st Floor, Platinum Venezia, Sector 29, Nerul East, Navi Mumbai, Maharashtra – 400706";
  const hoursText = config?.businessHours || "Monday – Sunday: 10:00 AM – 11:00 PM";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    // Simulate email notification / message storing
    setTimeout(() => {
      setSending(false);
      setSuccess(true);
      setName("");
      setEmail("");
      setMessage("");
      setTimeout(() => setSuccess(false), 5000);
    }, 1200);
  };

  const handleCall = () => {
    window.open(`tel:${cleanPhone}`, "_self");
  };

  const handleWhatsApp = () => {
    window.open(`https://wa.me/${cleanPhone}?text=Hi,%20I'd%20like%20to%20know%20more%20about%20Pro%20Gamers%20Cafe%20slots.`, "_blank");
  };

  const handleDirections = () => {
    window.open("https://maps.app.goo.gl/mMx8Xz9kFjWvfPbE8", "_blank");
  };

  return (
    <section id="contact" className="py-24 bg-[#0A0A0A] relative overflow-hidden border-t border-white/10 scroll-mt-20">
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-red-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-red-500 font-bold uppercase tracking-[0.2em] text-xs">GET IN TOUCH</span>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter uppercase italic mt-2 mb-4">
            Locate Our Arena
          </h2>
          <p className="text-zinc-400 text-sm tracking-wide">
            Drop by for a casual gaming session, join competitive LAN tourneys, or secure slot bookings with our team.
          </p>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          
          {/* Card 1: Contact details & quick actions */}
          <div className="space-y-8">
            <div className="p-8 rounded-sm bg-[#111111] border border-white/10 space-y-6">
              
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-sm bg-zinc-900 border border-white/5 text-red-500">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Our Address</h4>
                  <p className="text-zinc-400 text-xs leading-relaxed tracking-wide">
                    {addressText}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-sm bg-zinc-900 border border-white/5 text-red-500">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Booking & Support</h4>
                  <p className="text-zinc-400 text-xs leading-relaxed tracking-wide mb-1">
                    Call or message us on WhatsApp to check slot statuses instantly:
                  </p>
                  <strong className="text-white text-sm block">{phoneNum}</strong>
                  <span className="text-zinc-500 text-[11px] block mt-1">{supportEmail}</span>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-sm bg-zinc-900 border border-white/5 text-red-500">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Opening Hours</h4>
                  <p className="text-zinc-400 text-xs leading-relaxed tracking-wide">
                    <strong className="text-white">{hoursText}</strong>
                  </p>
                </div>
              </div>

            </div>

            {/* Quick action buttons row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={handleCall}
                className="py-4 rounded-sm bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Phone className="w-4 h-4 fill-current" />
                Call Now
              </button>

              <button
                onClick={handleWhatsApp}
                className="py-4 rounded-sm bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 fill-current" />
                WhatsApp Us
              </button>

              <button
                onClick={handleDirections}
                className="py-4 rounded-sm bg-transparent border border-white/10 hover:border-red-500 text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:bg-red-950/10 cursor-pointer"
              >
                <Navigation className="w-4 h-4" />
                Get Directions
              </button>
            </div>
          </div>

          {/* Card 2: Contact Form */}
          <div className="p-8 rounded-sm bg-[#111111] border border-white/10 flex flex-col justify-between">
            <form onSubmit={handleSubmit} className="space-y-6">
              <h4 className="text-xs font-bold text-white uppercase tracking-widest border-b border-white/5 pb-4">
                Send Online Message
              </h4>

              {success && (
                <div className="p-4 rounded-sm bg-green-950/20 border border-green-900/40 text-green-500 text-xs flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>Your message was sent successfully! We'll reply via email shortly.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-400 tracking-wider mb-2">Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Rahul Sharma"
                    className="w-full bg-[#0A0A0A] border border-white/10 rounded-sm px-4 py-3.5 text-white text-xs focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-400 tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rahul@gmail.com"
                    className="w-full bg-[#0A0A0A] border border-white/10 rounded-sm px-4 py-3.5 text-white text-xs focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 tracking-wider mb-2">Message</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you're planning (e.g. LAN party, bulk booking query...)"
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-sm px-4 py-3.5 text-white text-xs focus:outline-none focus:border-red-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full py-4 rounded-sm bg-transparent border border-red-600 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{sending ? "Sending Message..." : "Submit Message"}</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Embedded Dark Theme Google Map */}
        <div className="relative rounded-sm overflow-hidden border border-white/10 shadow-2xl h-[400px]">
          <iframe
            id="contact-map-iframe"
            src="https://maps.google.com/maps?q=19.03726029114283,73.0189599662331+(Pro%20Gamers%20Cafe)&t=&z=17&ie=UTF8&iwloc=B&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0, filter: "invert(90%) hue-rotate(180deg) contrast(120%)" }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Pro Gamers Cafe Google Maps Location"
          />
        </div>

      </div>
    </section>
  );
}
