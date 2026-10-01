import React, { useState, useEffect } from "react";
import { Monitor, Gamepad2, Settings } from "lucide-react";
import { CafeConfig } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { doc, setDoc } from "firebase/firestore";

interface HardwareManagerProps {
  totalPCs: number;
  totalPS5s: number;
}

export default function HardwareManager({ totalPCs, totalPS5s }: HardwareManagerProps) {
  const [pcCount, setPcCount] = useState(totalPCs || 7);
  const [ps5Count, setPs5Count] = useState(totalPS5s || 2);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (totalPCs) setPcCount(totalPCs);
    if (totalPS5s) setPs5Count(totalPS5s);
  }, [totalPCs, totalPS5s]);

  const handleSaveStationCounts = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const docRef = doc(db, "config", "settings");
      await setDoc(docRef, {
        totalPCs: Number(pcCount),
        totalPS5s: Number(ps5Count)
      }, { merge: true });
      alert("Hardware station counts updated successfully!");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "config/settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Station Capacity & Specifications */}
      <div className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Settings className="w-4 h-4 text-red-500" /> Gaming Rig & PS5 Station Configuration
            </h3>
            <p className="text-xs text-zinc-400">
              Update available Gaming PC rig count, PS5 consoles, and hardware capacities
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveStationCounts} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* PC Rig Config */}
          <div className="p-4 rounded-xl bg-[#171717] border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase flex items-center gap-2">
                <Monitor className="w-4 h-4 text-blue-400" /> Gaming PC Arena (Gaming Rigs)
              </span>
              <span className="text-[10px] font-mono text-zinc-400">240Hz Esports Rigs</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] text-zinc-400 uppercase mb-1">Total Active PC Stations</label>
                <input
                  type="number"
                  min={1}
                  value={pcCount}
                  onChange={(e) => setPcCount(Number(e.target.value))}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-white font-mono font-bold"
                />
              </div>

              <div className="bg-white/5 p-3 rounded text-[11px] space-y-1 text-zinc-300">
                <div className="flex justify-between">
                  <span className="text-zinc-500">CPU Spec:</span>
                  <span className="text-white font-semibold">Intel Core i7 13700K</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">GPU Spec:</span>
                  <span className="text-white font-semibold">NVIDIA RTX 4060 Ti / RTX 4070</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Display:</span>
                  <span className="text-white font-semibold">BenQ ZOWIE 240Hz Gaming Monitors</span>
                </div>
              </div>
            </div>
          </div>

          {/* PS5 Console Config */}
          <div className="p-4 rounded-xl bg-[#171717] border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 text-purple-400" /> PlayStation 5 Lounge (PS5 Option)
              </span>
              <span className="text-[10px] font-mono text-zinc-400">4K HDR OLED Consoles</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] text-zinc-400 uppercase mb-1">Total Active PS5 Consoles</label>
                <input
                  type="number"
                  min={1}
                  value={ps5Count}
                  onChange={(e) => setPs5Count(Number(e.target.value))}
                  className="w-full bg-[#111111] border border-white/10 rounded px-3 py-2 text-white font-mono font-bold"
                />
              </div>

              <div className="bg-white/5 p-3 rounded text-[11px] space-y-1 text-zinc-300">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Console Model:</span>
                  <span className="text-white font-semibold">PS5 Disc Edition (1TB SSD)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Display:</span>
                  <span className="text-white font-semibold">65" 4K OLED 120Hz Displays</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Controllers:</span>
                  <span className="text-white font-semibold">4x DualSense Haptic Pads</span>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded transition-all shadow-[0_0_15px_rgba(220,38,38,0.3)] cursor-pointer"
            >
              {saving ? "Updating..." : "Update Hardware Capacities"}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
