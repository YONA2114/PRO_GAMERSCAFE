import React, { useState, useEffect } from "react";
import { DollarSign, Tag, Percent, Calendar, Plus, Trash2, CheckCircle2, Sparkles, RefreshCw } from "lucide-react";
import { CafeConfig, Coupon } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { doc, setDoc, updateDoc, collection, addDoc, deleteDoc, onSnapshot } from "firebase/firestore";

interface PricingManagerProps {
  config: CafeConfig;
}

export default function PricingManager({ config }: PricingManagerProps) {
  const [pcPrice, setPcPrice] = useState(config.pcPrice || 40);
  const [ps5Price, setPs5Price] = useState(config.ps5Price || 60);
  const [happyHourDiscount, setHappyHourDiscount] = useState(config.happyHourDiscount || 15);
  const [weekendMultiplier, setWeekendMultiplier] = useState(config.weekendMultiplier || 1.2);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (config.pcPrice !== undefined) setPcPrice(config.pcPrice);
    if (config.ps5Price !== undefined) setPs5Price(config.ps5Price);
    if (config.happyHourDiscount !== undefined) setHappyHourDiscount(config.happyHourDiscount);
    if (config.weekendMultiplier !== undefined) setWeekendMultiplier(config.weekendMultiplier);
  }, [config.pcPrice, config.ps5Price, config.happyHourDiscount, config.weekendMultiplier]);

  // Coupon state
  const [coupons, setCoupons] = useState<Coupon[]>([
    { id: "c1", code: "PROGAMER20", discountPercent: 20, active: true, useCount: 42 },
    { id: "c2", code: "HAPPYHOUR15", discountPercent: 15, active: true, useCount: 19 },
    { id: "c3", code: "SQUAD50", discountPercent: 25, active: false, useCount: 8 }
  ]);
  const [newCode, setNewCode] = useState("");
  const [newDiscount, setNewDiscount] = useState(15);

  const handleSavePrices = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      const docRef = doc(db, "config", "settings");
      await setDoc(docRef, {
        pcPrice: Number(pcPrice),
        ps5Price: Number(ps5Price),
        happyHourDiscount: Number(happyHourDiscount),
        weekendMultiplier: Number(weekendMultiplier)
      }, { merge: true });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "config/settings");
    } finally {
      setSaving(false);
    }
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    const item: Coupon = {
      id: "c_" + Date.now(),
      code: newCode.trim().toUpperCase(),
      discountPercent: Number(newDiscount),
      active: true,
      useCount: 0
    };
    setCoupons([...coupons, item]);
    setNewCode("");
  };

  const handleToggleCoupon = (id: string) => {
    setCoupons(coupons.map(c => c.id === id ? { ...c, active: !c.active } : c));
  };

  const handleDeleteCoupon = (id: string) => {
    setCoupons(coupons.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-6">
      
      {/* Real-time Pricing Controls */}
      <div className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" /> Live Station Pricing
            </h3>
            <p className="text-xs text-zinc-400">
              Modifying these values will immediately update rates displayed on the website booking calculator.
            </p>
          </div>

          {savedSuccess && (
            <div className="px-3 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Updated Live!
            </div>
          )}
        </div>

        <form onSubmit={handleSavePrices} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Gaming PC Rate */}
            <div className="p-4 rounded-lg bg-[#171717] border border-white/10">
              <label className="text-[10px] font-mono uppercase text-zinc-400 block mb-1">
                Gaming PC (₹ / Hour)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-zinc-400 font-mono text-sm">₹</span>
                <input
                  type="number"
                  min={1}
                  value={pcPrice}
                  onChange={(e) => setPcPrice(Number(e.target.value))}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 pl-7 text-sm text-white font-mono font-bold focus:outline-none focus:border-red-500"
                />
              </div>
              <span className="text-[10px] text-zinc-500 mt-1 block">Default: ₹40/hr</span>
            </div>

            {/* PS5 Rate */}
            <div className="p-4 rounded-lg bg-[#171717] border border-white/10">
              <label className="text-[10px] font-mono uppercase text-zinc-400 block mb-1">
                PS5 Console (₹ / Hour)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-zinc-400 font-mono text-sm">₹</span>
                <input
                  type="number"
                  min={1}
                  value={ps5Price}
                  onChange={(e) => setPs5Price(Number(e.target.value))}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 pl-7 text-sm text-white font-mono font-bold focus:outline-none focus:border-red-500"
                />
              </div>
              <span className="text-[10px] text-zinc-500 mt-1 block">Default: ₹60/hr</span>
            </div>

            {/* Happy Hour Discount % */}
            <div className="p-4 rounded-lg bg-[#171717] border border-white/10">
              <label className="text-[10px] font-mono uppercase text-zinc-400 block mb-1">
                Happy Hour Discount (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={happyHourDiscount}
                  onChange={(e) => setHappyHourDiscount(Number(e.target.value))}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 pr-7 text-sm text-white font-mono font-bold focus:outline-none focus:border-red-500"
                />
                <Percent className="w-3.5 h-3.5 absolute right-3 top-3 text-zinc-400" />
              </div>
              <span className="text-[10px] text-zinc-500 mt-1 block">Applies 12 PM - 3 PM</span>
            </div>

            {/* Weekend Surge Multiplier */}
            <div className="p-4 rounded-lg bg-[#171717] border border-white/10">
              <label className="text-[10px] font-mono uppercase text-zinc-400 block mb-1">
                Weekend Rate Multiplier
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  min={1}
                  max={3}
                  value={weekendMultiplier}
                  onChange={(e) => setWeekendMultiplier(Number(e.target.value))}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 pr-7 text-sm text-white font-mono font-bold focus:outline-none focus:border-red-500"
                />
                <span className="absolute right-3 top-2.5 text-xs text-zinc-400 font-mono">x</span>
              </div>
              <span className="text-[10px] text-zinc-500 mt-1 block">Sat/Sun multiplier</span>
            </div>

          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-all cursor-pointer flex items-center gap-2"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full" />
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>Update & Publish Pricing Live</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Coupons & Promo Codes */}
      <div className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-6">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Tag className="w-4 h-4 text-purple-400" /> Promo & Coupon Codes Manager
          </h3>
          <p className="text-xs text-zinc-400">
            Create coupon codes customers can use during checkout
          </p>
        </div>

        {/* Create Coupon Form */}
        <form onSubmit={handleAddCoupon} className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            placeholder="PROMO CODE (e.g. GAMER25)"
            className="w-full sm:flex-1 bg-[#171717] border border-white/10 rounded px-3 py-2 text-xs text-white uppercase font-mono placeholder-zinc-500 focus:outline-none focus:border-red-500"
          />

          <div className="w-full sm:w-32 relative">
            <input
              type="number"
              min={1}
              max={100}
              value={newDiscount}
              onChange={(e) => setNewDiscount(Number(e.target.value))}
              className="w-full bg-[#171717] border border-white/10 rounded px-3 py-2 pr-7 text-xs text-white font-mono font-bold focus:outline-none focus:border-red-500"
            />
            <Percent className="w-3.5 h-3.5 absolute right-3 top-2.5 text-zinc-400" />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-1.5 shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Promo Code</span>
          </button>
        </form>

        {/* Coupons List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {coupons.map((c) => (
            <div
              key={c.id}
              className={`p-4 rounded-lg border text-xs flex items-center justify-between transition-all ${
                c.active ? "bg-[#171717] border-purple-500/30" : "bg-white/5 border-white/10 opacity-60"
              }`}
            >
              <div>
                <div className="font-mono font-bold text-white text-sm tracking-wider">
                  {c.code}
                </div>
                <div className="text-[11px] text-purple-400 font-bold mt-0.5">
                  {c.discountPercent}% OFF ({c.useCount || 0} uses)
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => c.id && handleToggleCoupon(c.id)}
                  className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                    c.active ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-700 text-zinc-300"
                  }`}
                >
                  {c.active ? "ACTIVE" : "PAUSED"}
                </button>

                <button
                  onClick={() => c.id && handleDeleteCoupon(c.id)}
                  className="text-zinc-500 hover:text-red-400 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
