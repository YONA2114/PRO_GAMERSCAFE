import React, { useState, useEffect, useRef } from "react";
import { Edit3, Save, CheckCircle, Globe, MapPin, Phone, Mail, Clock, Image as ImageIcon, Award, Sparkles, RefreshCw, Upload, Check } from "lucide-react";
import { CafeConfig } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { doc, setDoc } from "firebase/firestore";

interface WebsiteContentManagerProps {
  config: CafeConfig;
}

export default function WebsiteContentManager({ config }: WebsiteContentManagerProps) {
  const [heroTitle, setHeroTitle] = useState(config.heroTitle || "UNLEASH YOUR ULTIMATE GAMING POTENTIAL");
  const [heroSubtitle, setHeroSubtitle] = useState(config.heroSubtitle || "State-of-the-Art RTX 4090 Rigs, PS5 4K Consoles, and High-Speed Fiber Internet");
  const [phone, setPhone] = useState(config.phone || "+91 98207 24270");
  const [email, setEmail] = useState(config.email || "info@progamerscafe.com");
  const [address, setAddress] = useState(config.address || "Shop No. 14, 1st Floor, Platinum Venezia, Sector 29, Nerul East, Navi Mumbai, Maharashtra – 400706");
  const [businessHours, setBusinessHours] = useState(config.businessHours || "Monday – Sunday: 10:00 AM – 11:00 PM");

  // Pro Gamers Cafe Interior & About Us CMS State
  const [aboutImage, setAboutImage] = useState(config.aboutImage || "https://lh3.googleusercontent.com/gps-cs-s/APNQkAFl4ynRdneroHC6yFCm-ATtL5q4Na1URfOLNDlXHG_idIU1LsWQe6LW2pPOqaOXGQpn-msMGKDtsIklF_wJ_iB2-N1Djz0xguOuySScdwRPIaIR6DnchGhAJi8yKftLrLYVWO0WOFLVlSZV=s2000");
  const [aboutBadgeNumber, setAboutBadgeNumber] = useState(config.aboutBadgeNumber || "NO. 1");
  const [aboutBadgeText, setAboutBadgeText] = useState(config.aboutBadgeText || "LOUNGE IN NERUL");
  const [aboutTitle, setAboutTitle] = useState(config.aboutTitle || "");
  const [aboutText, setAboutText] = useState(config.aboutText || "Pro Gamers Cafe offers one of the best gaming experiences in Navi Mumbai. Whether you're a casual gamer or a competitive esports player, enjoy premium gaming hardware, ultra-fast internet, comfortable seating, and an affordable hourly pricing model.");
  
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [aboutFileName, setAboutFileName] = useState<string | null>(null);

  const aboutFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAboutFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("Image file size should be less than 10MB.");
      return;
    }

    setAboutFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setAboutImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (config.heroTitle !== undefined) setHeroTitle(config.heroTitle);
    if (config.heroSubtitle !== undefined) setHeroSubtitle(config.heroSubtitle);
    if (config.phone !== undefined) setPhone(config.phone);
    if (config.email !== undefined) setEmail(config.email);
    if (config.address !== undefined) setAddress(config.address);
    if (config.businessHours !== undefined) setBusinessHours(config.businessHours);
    if (config.aboutImage !== undefined) setAboutImage(config.aboutImage);
    if (config.aboutBadgeNumber !== undefined) setAboutBadgeNumber(config.aboutBadgeNumber);
    if (config.aboutBadgeText !== undefined) setAboutBadgeText(config.aboutBadgeText);
    if (config.aboutTitle !== undefined) setAboutTitle(config.aboutTitle);
    if (config.aboutText !== undefined) setAboutText(config.aboutText);
  }, [config]);

  const handleSaveCMS = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      const docRef = doc(db, "config", "settings");
      await setDoc(docRef, {
        heroTitle,
        heroSubtitle,
        phone,
        email,
        address,
        businessHours,
        aboutImage,
        aboutBadgeNumber,
        aboutBadgeText,
        aboutTitle,
        aboutText
      }, { merge: true });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "config/settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Globe className="w-4 h-4 text-red-500" /> Website Live CMS & Contact Info
            </h3>
            <p className="text-xs text-zinc-400">
              Edit hero headings, cafe interior photo, "NO. 1 LOUNGE IN NERUL" badge, address, and business hours live on the website.
            </p>
          </div>

          {savedSuccess && (
            <div className="px-3 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" /> Live Content Updated!
            </div>
          )}
        </div>

        <form onSubmit={handleSaveCMS} className="space-y-6 text-xs">
          
          {/* Cafe Interior & "NO.1 LOUNGE IN NERUL" Badge CMS Section */}
          <div className="p-5 rounded-lg bg-[#171717] border border-red-500/30 space-y-4 shadow-[0_0_20px_rgba(220,38,38,0.08)]">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded bg-red-600/20 border border-red-500/30">
                  <ImageIcon className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase text-white block">Pro Gamers Cafe Interior & Badge Banner</span>
                  <span className="text-[10px] text-zinc-400">Edit the featured interior photo and overlay badge above the About Us section</span>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 uppercase font-bold">
                Featured Section
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column - Controls */}
              <div className="lg:col-span-7 space-y-4">
                {/* Interior Photo Source: File Upload or Link */}
                <div className="space-y-2 bg-[#111111] p-3 rounded border border-white/10">
                  <div className="flex items-center justify-between">
                    <label className="block text-[10px] text-zinc-300 font-bold uppercase">
                      Cafe Interior Photo (File Upload or URL)
                    </label>
                    <span className="text-[10px] text-red-400 font-mono">Upload Photo / URL Link</span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="file"
                      ref={aboutFileInputRef}
                      accept="image/*"
                      onChange={handleAboutFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => aboutFileInputRef.current?.click()}
                      className="px-3.5 py-2 rounded bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5 text-red-400" />
                      <span>{aboutFileName ? "Change File" : "Upload Photo File"}</span>
                    </button>

                    <input
                      type="text"
                      value={aboutImage}
                      onChange={(e) => {
                        setAboutImage(e.target.value);
                        setAboutFileName(null);
                      }}
                      placeholder="Or paste image URL (https://...)"
                      className="w-full bg-[#171717] border border-white/10 rounded px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-red-500 transition-colors"
                    />
                  </div>

                  {aboutFileName && (
                    <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-mono mt-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>Loaded local file: {aboutFileName}</span>
                    </div>
                  )}

                  <p className="text-[10px] text-zinc-500">
                    Choose a photo file directly from your computer or paste any direct web image link.
                  </p>
                </div>

                {/* Preset quick picks */}
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Quick Interior Photo Presets</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setAboutImage("https://lh3.googleusercontent.com/gps-cs-s/APNQkAFl4ynRdneroHC6yFCm-ATtL5q4Na1URfOLNDlXHG_idIU1LsWQe6LW2pPOqaOXGQpn-msMGKDtsIklF_wJ_iB2-N1Djz0xguOuySScdwRPIaIR6DnchGhAJi8yKftLrLYVWO0WOFLVlSZV=s2000")}
                      className="px-2.5 py-1 bg-[#111111] hover:bg-white/10 border border-white/10 rounded text-[10px] text-zinc-300 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>Original Google Photos</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAboutImage("https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1200")}
                      className="px-2.5 py-1 bg-[#111111] hover:bg-white/10 border border-white/10 rounded text-[10px] text-zinc-300 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>RGB Arena Setup</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAboutImage("https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=1200")}
                      className="px-2.5 py-1 bg-[#111111] hover:bg-white/10 border border-white/10 rounded text-[10px] text-zinc-300 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>Console & Couch Lounge</span>
                    </button>
                  </div>
                </div>

                {/* Badge Options */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                  <div>
                    <label className="block text-[10px] text-zinc-300 font-bold uppercase mb-1">
                      Badge Main Title
                    </label>
                    <input
                      type="text"
                      value={aboutBadgeNumber}
                      onChange={(e) => setAboutBadgeNumber(e.target.value)}
                      placeholder="NO. 1"
                      className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-300 font-bold uppercase mb-1">
                      Badge Subtitle
                    </label>
                    <input
                      type="text"
                      value={aboutBadgeText}
                      onChange={(e) => setAboutBadgeText(e.target.value)}
                      placeholder="LOUNGE IN NERUL"
                      className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-white uppercase font-bold"
                    />
                  </div>
                </div>

                {/* About Story Text */}
                <div className="pt-2 border-t border-white/10">
                  <label className="block text-[10px] text-zinc-300 font-bold uppercase mb-1">
                    About Us Description Story
                  </label>
                  <textarea
                    rows={3}
                    value={aboutText}
                    onChange={(e) => setAboutText(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded p-2.5 text-white leading-relaxed"
                  />
                </div>
              </div>

              {/* Right Column - Live Card Preview */}
              <div className="lg:col-span-5 flex flex-col justify-between bg-[#111111] p-3 rounded border border-white/10">
                <div>
                  <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold mb-2 block flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-red-400" /> Live Visual Preview
                  </span>
                  
                  <div className="relative rounded overflow-hidden border border-white/10 bg-black aspect-video flex items-center justify-center">
                    <img
                      src={aboutImage}
                      alt="Cafe Interior Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).setAttribute("src", "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1200");
                      }}
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Badge Preview */}
                    <div className="absolute bottom-3 right-3 bg-red-600 text-white font-black px-4 py-2.5 rounded-sm shadow-2xl border border-red-500 flex flex-col items-center italic tracking-tighter">
                      <span className="text-xl leading-none">{aboutBadgeNumber || "NO. 1"}</span>
                      <span className="text-[8px] tracking-widest uppercase mt-0.5">{aboutBadgeText || "LOUNGE IN NERUL"}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 p-2 bg-[#171717] rounded border border-white/5 text-[10px] text-zinc-400">
                  <p className="font-semibold text-zinc-200 mb-1">Preview Info:</p>
                  <p className="line-clamp-2 italic">{aboutText}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Section Banner CMS */}
          <div className="p-4 rounded-lg bg-[#171717] border border-white/10 space-y-3">
            <span className="text-[10px] font-mono uppercase text-red-400 font-bold block">Hero Banner Text</span>
            
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase mb-1">Main Headline</label>
              <input
                type="text"
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 uppercase mb-1">Sub-headline Description</label>
              <textarea
                rows={2}
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                className="w-full bg-[#111111] border border-white/10 rounded p-2.5 text-white"
              />
            </div>
          </div>

          {/* Contact Details CMS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="p-4 rounded-lg bg-[#171717] border border-white/10 space-y-3">
              <span className="text-[10px] font-mono uppercase text-blue-400 font-bold block flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" /> Phone & Email
              </span>

              <div>
                <label className="block text-[10px] text-zinc-400 uppercase mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-400 uppercase mb-1">Support Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#171717] border border-white/10 space-y-3">
              <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Address & Hours
              </span>

              <div>
                <label className="block text-[10px] text-zinc-400 uppercase mb-1">Cafe Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-400 uppercase mb-1">Business Operating Hours</label>
                <input
                  type="text"
                  value={businessHours}
                  onChange={(e) => setBusinessHours(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-white"
                />
              </div>
            </div>

          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded transition-all shadow-[0_0_15px_rgba(220,38,38,0.3)] cursor-pointer flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Publish Changes Live</span>
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}

