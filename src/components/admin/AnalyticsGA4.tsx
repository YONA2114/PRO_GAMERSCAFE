import React from "react";
import { BarChart3, TrendingUp, Users, Globe, Eye, Zap, ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function AnalyticsGA4() {
  const realtimeActiveUsers = 14;
  const topChannels = [
    { name: "Google Maps / Search", percentage: 48, visits: "1,240" },
    { name: "Direct / Bookmark", percentage: 28, visits: "720" },
    { name: "Instagram & Esports Ads", percentage: 16, visits: "410" },
    { name: "Referrals & WhatsApp", percentage: 8, visits: "210" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Realtime Active Banner */}
      <div className="p-5 rounded-xl bg-gradient-to-r from-red-950/40 via-[#111111] to-[#111111] border border-red-600/30 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500">
              <Users className="w-6 h-6 animate-pulse" />
            </div>
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-black animate-ping" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-white italic">{realtimeActiveUsers}</span>
              <span className="text-xs font-mono uppercase text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                ACTIVE RIGHT NOW
              </span>
            </div>
            <p className="text-xs text-zinc-400">
              Google Analytics 4 live stream tracking website visitors on booking pages
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-4 text-xs font-mono">
          <div className="text-right">
            <span className="text-[10px] text-zinc-500 uppercase block">Bounce Rate</span>
            <span className="font-bold text-white">24.2% (-3.1%)</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-zinc-500 uppercase block">Avg Session</span>
            <span className="font-bold text-white">4m 12s</span>
          </div>
        </div>
      </div>

      {/* Traffic & Conversion Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Acquisition Channels */}
        <div className="p-5 rounded-xl bg-[#111111] border border-white/10 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-400" /> Traffic Sources & Acquisition
          </h3>

          <div className="space-y-3 text-xs">
            {topChannels.map((c) => (
              <div key={c.name} className="space-y-1">
                <div className="flex justify-between text-zinc-300 font-mono">
                  <span>{c.name}</span>
                  <span className="text-white font-bold">{c.visits} ({c.percentage}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    style={{ width: `${c.percentage}%` }}
                    className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Funnel Conversion */}
        <div className="p-5 rounded-xl bg-[#111111] border border-white/10 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" /> Booking Conversion Funnel
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded bg-white/5 flex justify-between items-center">
              <div>
                <span className="font-bold text-white block">1. Website Visitors</span>
                <span className="text-[10px] text-zinc-400">Total sessions logged</span>
              </div>
              <span className="text-base font-bold text-white font-mono">2,580</span>
            </div>

            <div className="p-3 rounded bg-white/5 flex justify-between items-center">
              <div>
                <span className="font-bold text-white block">2. Clicked "Book Now"</span>
                <span className="text-[10px] text-zinc-400">Opened booking modal</span>
              </div>
              <span className="text-base font-bold text-cyan-400 font-mono">620 (24%)</span>
            </div>

            <div className="p-3 rounded bg-red-950/20 border border-red-500/30 flex justify-between items-center">
              <div>
                <span className="font-bold text-white block">3. Completed Booking</span>
                <span className="text-[10px] text-zinc-400">Confirmed & Reserved</span>
              </div>
              <span className="text-base font-bold text-emerald-400 font-mono">184 (29.6% CR)</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
