import React from "react";
import { Sliders, Database, ShieldCheck, Key, Globe, DollarSign } from "lucide-react";

export default function SystemSettings() {
  return (
    <div className="space-y-6 text-xs">
      
      <div className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-6">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-red-500" /> Enterprise System & Environment Config
          </h3>
          <p className="text-xs text-zinc-400">
            System health, database instance parameters, and platform architecture
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-4 rounded-lg bg-[#171717] border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold uppercase">
              <Database className="w-4 h-4 text-cyan-400" /> Firestore Database Instance
            </div>
            <div className="text-[11px] text-zinc-400 font-mono space-y-1">
              <div>Database ID: <span className="text-white font-bold">ai-studio-67e3c7be-bfb4-42b1-adb6-ac04d829d314</span></div>
              <div>Project ID: <span className="text-white">aistudio-applet-67e3c7be</span></div>
              <div>Database Type: <span className="text-emerald-400 font-bold">Firestore Enterprise Edition</span></div>
              <div>Security Rules: <span className="text-emerald-400 font-bold">Deployed & Active</span></div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#171717] border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold uppercase">
              <Globe className="w-4 h-4 text-purple-400" /> Localization & Currency
            </div>
            <div className="text-[11px] text-zinc-400 font-mono space-y-1">
              <div>Default Currency: <span className="text-white font-bold">INR (₹)</span></div>
              <div>Timezone: <span className="text-white">Asia/Kolkata (IST - UTC+5:30)</span></div>
              <div>Language: <span className="text-white">English (US / India)</span></div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
