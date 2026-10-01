import React, { useState, useMemo, useEffect } from "react";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Lock, 
  ShieldAlert, 
  Sparkles, 
  Plus, 
  Trash2, 
  Monitor,
  Gamepad2,
  Users,
  Activity,
  ArrowUpDown,
  Filter,
  CheckCircle2,
  AlertCircle,
  Eye
} from "lucide-react";
import { CafeConfig, Booking } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { doc, setDoc } from "firebase/firestore";

interface SlotManagerProps {
  config: CafeConfig;
  bookings: Booking[];
}

// Helper function to parse 12h/24h time strings to total minutes from midnight for chronological sorting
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

export default function SlotManager({ config, bookings }: SlotManagerProps) {
  const [slots, setSlots] = useState<string[]>(config.availableSlots || []);
  const [newSlotTime, setNewSlotTime] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);

  const [holidayMode, setHolidayMode] = useState(!!config.holidayMode);
  const [maintenanceMode, setMaintenanceMode] = useState(!!config.maintenanceMode);
  const [tournamentMode, setTournamentMode] = useState(!!config.tournamentMode);

  // Sorting and Filtering Controls
  const [sortBy, setSortBy] = useState<"time" | "occupancy_desc" | "occupancy_asc">("time");
  const [filterMode, setFilterMode] = useState<"all" | "available" | "busy" | "full">("all");
  const [activeSlotDetails, setActiveSlotDetails] = useState<string | null>(null);

  const totalPCs = config.totalPCs || 7;
  const totalPS5s = config.totalPS5s || 2;
  const stationCapacityPerSlot = totalPCs + totalPS5s;

  const handleToggleSlot = async (slotToToggle: string) => {
    let updatedSlots;
    if (slots.includes(slotToToggle)) {
      updatedSlots = slots.filter(s => s !== slotToToggle);
    } else {
      updatedSlots = [...slots, slotToToggle];
    }
    setSlots(updatedSlots);
    await saveSlotsToFirestore(updatedSlots);
  };

  const handleAddCustomSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotTime.trim()) return;
    if (slots.includes(newSlotTime.trim())) return;

    const updated = [...slots, newSlotTime.trim()];
    setSlots(updated);
    setNewSlotTime("");
    await saveSlotsToFirestore(updated);
  };

  const handleRemoveSlot = async (slotToRemove: string) => {
    const updated = slots.filter(s => s !== slotToRemove);
    setSlots(updated);
    await saveSlotsToFirestore(updated);
  };

  useEffect(() => {
    if (config.availableSlots) setSlots(config.availableSlots);
    setHolidayMode(!!config.holidayMode);
    setMaintenanceMode(!!config.maintenanceMode);
    setTournamentMode(!!config.tournamentMode);
  }, [config.availableSlots, config.holidayMode, config.maintenanceMode, config.tournamentMode]);

  const saveSlotsToFirestore = async (updatedSlots: string[]) => {
    setSaving(true);
    try {
      const docRef = doc(db, "config", "settings");
      await setDoc(docRef, { availableSlots: updatedSlots }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "config/settings");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMode = async (modeKey: "holidayMode" | "maintenanceMode" | "tournamentMode", currentValue: boolean) => {
    const newValue = !currentValue;
    if (modeKey === "holidayMode") setHolidayMode(newValue);
    if (modeKey === "maintenanceMode") setMaintenanceMode(newValue);
    if (modeKey === "tournamentMode") setTournamentMode(newValue);

    try {
      const docRef = doc(db, "config", "settings");
      await setDoc(docRef, { [modeKey]: newValue }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "config/settings");
    }
  };

  // Filter valid active day bookings
  const dayBookings = useMemo(() => {
    return bookings.filter(b => b.date === selectedDate && b.status !== "cancelled");
  }, [bookings, selectedDate]);

  // Compute metrics for each slot
  const slotMetrics = useMemo(() => {
    return slots.map(s => {
      const slotBookings = dayBookings.filter(b => b.timeSlot === s);
      const pcBooked = slotBookings
        .filter(b => b.platform === "PC")
        .reduce((sum, b) => sum + (Number(b.players) || 1), 0);
      const ps5Booked = slotBookings
        .filter(b => b.platform === "PS5")
        .reduce((sum, b) => sum + (Number(b.players) || 1), 0);
      const totalBooked = pcBooked + ps5Booked;
      const occupancyPct = Math.min(100, Math.round((totalBooked / stationCapacityPerSlot) * 100));

      return {
        slot: s,
        timeMinutes: parseStartTimeToMinutes(s),
        pcBooked,
        ps5Booked,
        totalBooked,
        occupancyPct,
        bookings: slotBookings
      };
    });
  }, [slots, dayBookings, stationCapacityPerSlot]);

  // Total daily metrics across all active slots
  const overallDayMetrics = useMemo(() => {
    const totalPossibleSeats = slots.length * stationCapacityPerSlot;
    const totalBookedSeats = slotMetrics.reduce((acc, m) => acc + m.totalBooked, 0);
    const totalPcBooked = slotMetrics.reduce((acc, m) => acc + m.pcBooked, 0);
    const totalPs5Booked = slotMetrics.reduce((acc, m) => acc + m.ps5Booked, 0);
    const avgOccupancy = totalPossibleSeats > 0 ? Math.round((totalBookedSeats / totalPossibleSeats) * 100) : 0;

    // Find peak slot
    const sortedByOccupancy = [...slotMetrics].sort((a, b) => b.totalBooked - a.totalBooked);
    const peakSlot = sortedByOccupancy[0] && sortedByOccupancy[0].totalBooked > 0 ? sortedByOccupancy[0] : null;

    return {
      totalPossibleSeats,
      totalBookedSeats,
      totalPcBooked,
      totalPs5Booked,
      avgOccupancy,
      peakSlot
    };
  }, [slotMetrics, slots.length, stationCapacityPerSlot]);

  // Processed, sorted and filtered slot list
  const processedSlots = useMemo(() => {
    let result = [...slotMetrics];

    // Filter
    if (filterMode === "available") {
      result = result.filter(m => m.occupancyPct < 50);
    } else if (filterMode === "busy") {
      result = result.filter(m => m.occupancyPct >= 50 && m.occupancyPct < 100);
    } else if (filterMode === "full") {
      result = result.filter(m => m.occupancyPct >= 100);
    }

    // Sort
    if (sortBy === "time") {
      result.sort((a, b) => a.timeMinutes - b.timeMinutes);
    } else if (sortBy === "occupancy_desc") {
      result.sort((a, b) => b.occupancyPct - a.occupancyPct || a.timeMinutes - b.timeMinutes);
    } else if (sortBy === "occupancy_asc") {
      result.sort((a, b) => a.occupancyPct - b.occupancyPct || a.timeMinutes - b.timeMinutes);
    }

    return result;
  }, [slotMetrics, filterMode, sortBy]);

  return (
    <div className="space-y-6">
      
      {/* Operating Modes Banners */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Maintenance Mode */}
        <div className={`p-4 rounded-xl border transition-all flex items-center justify-between ${
          maintenanceMode ? "bg-amber-950/40 border-amber-500/50" : "bg-[#111111] border-white/10"
        }`}>
          <div className="flex items-center gap-3">
            <ShieldAlert className={`w-6 h-6 ${maintenanceMode ? "text-amber-400 animate-pulse" : "text-zinc-500"}`} />
            <div>
              <h4 className="text-xs font-bold text-white uppercase">Maintenance Mode</h4>
              <p className="text-[10px] text-zinc-400">Temporarily pause public bookings</p>
            </div>
          </div>
          <button
            onClick={() => handleToggleMode("maintenanceMode", maintenanceMode)}
            className={`px-3 py-1.5 rounded text-xs font-bold uppercase transition-all cursor-pointer ${
              maintenanceMode ? "bg-amber-500 text-black shadow-[0_0_10px_rgba(245,158,11,0.5)]" : "bg-white/10 text-zinc-300 hover:text-white"
            }`}
          >
            {maintenanceMode ? "ACTIVE" : "OFF"}
          </button>
        </div>

        {/* Holiday Mode */}
        <div className={`p-4 rounded-xl border transition-all flex items-center justify-between ${
          holidayMode ? "bg-red-950/40 border-red-500/50" : "bg-[#111111] border-white/10"
        }`}>
          <div className="flex items-center gap-3">
            <Lock className={`w-6 h-6 ${holidayMode ? "text-red-500" : "text-zinc-500"}`} />
            <div>
              <h4 className="text-xs font-bold text-white uppercase">Holiday Mode</h4>
              <p className="text-[10px] text-zinc-400">Mark lounge closed for today</p>
            </div>
          </div>
          <button
            onClick={() => handleToggleMode("holidayMode", holidayMode)}
            className={`px-3 py-1.5 rounded text-xs font-bold uppercase transition-all cursor-pointer ${
              holidayMode ? "bg-red-600 text-white shadow-[0_0_10px_rgba(220,38,38,0.5)]" : "bg-white/10 text-zinc-300 hover:text-white"
            }`}
          >
            {holidayMode ? "ACTIVE" : "OFF"}
          </button>
        </div>

        {/* Tournament Mode */}
        <div className={`p-4 rounded-xl border transition-all flex items-center justify-between ${
          tournamentMode ? "bg-purple-950/40 border-purple-500/50" : "bg-[#111111] border-white/10"
        }`}>
          <div className="flex items-center gap-3">
            <Sparkles className={`w-6 h-6 ${tournamentMode ? "text-purple-400 animate-bounce" : "text-zinc-500"}`} />
            <div>
              <h4 className="text-xs font-bold text-white uppercase">Tournament Mode</h4>
              <p className="text-[10px] text-zinc-400">Reserve arena for esports matches</p>
            </div>
          </div>
          <button
            onClick={() => handleToggleMode("tournamentMode", tournamentMode)}
            className={`px-3 py-1.5 rounded text-xs font-bold uppercase transition-all cursor-pointer ${
              tournamentMode ? "bg-purple-600 text-white shadow-[0_0_10px_rgba(147,51,234,0.5)]" : "bg-white/10 text-zinc-300 hover:text-white"
            }`}
          >
            {tournamentMode ? "ACTIVE" : "OFF"}
          </button>
        </div>

      </div>

      {/* Date Capacity & Occupancy Summary Dashboard */}
      <div className="p-5 rounded-xl bg-[#111111] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-red-500" /> Daily Capacity Overview
            </h3>
            <p className="text-xs text-zinc-400">
              Live seat utilization for {selectedDate} ({stationCapacityPerSlot} Stations per Slot: {totalPCs} PCs, {totalPS5s} PS5s)
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[#1A1A1A] p-2 rounded-lg border border-white/10">
            <CalendarIcon className="w-4 h-4 text-zinc-400" />
            <label className="text-xs font-mono text-zinc-400">Select Date:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-black border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {/* Capacity Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
          <div className="p-3 bg-[#161616] border border-white/10 rounded-lg">
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">Total Occupancy</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-black text-white">{overallDayMetrics.totalBookedSeats}</span>
              <span className="text-xs text-zinc-400">/ {overallDayMetrics.totalPossibleSeats} Seats</span>
            </div>
            <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${
                  overallDayMetrics.avgOccupancy >= 80 ? "bg-red-500" : overallDayMetrics.avgOccupancy >= 50 ? "bg-amber-500" : "bg-emerald-500"
                }`} 
                style={{ width: `${overallDayMetrics.avgOccupancy}%` }}
              />
            </div>
          </div>

          <div className="p-3 bg-[#161616] border border-white/10 rounded-lg">
            <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
              <Monitor className="w-3 h-3 text-blue-400" /> PC Utilization
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-black text-blue-400">{overallDayMetrics.totalPcBooked}</span>
              <span className="text-xs text-zinc-400">Gamer Seats</span>
            </div>
            <p className="text-[10px] text-zinc-500 mt-1">Cap: {totalPCs} PCs / slot</p>
          </div>

          <div className="p-3 bg-[#161616] border border-white/10 rounded-lg">
            <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
              <Gamepad2 className="w-3 h-3 text-purple-400" /> PS5 Utilization
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-black text-purple-400">{overallDayMetrics.totalPs5Booked}</span>
              <span className="text-xs text-zinc-400">Console Seats</span>
            </div>
            <p className="text-[10px] text-zinc-500 mt-1">Cap: {totalPS5s} PS5s / slot</p>
          </div>

          <div className="p-3 bg-[#161616] border border-white/10 rounded-lg">
            <span className="text-[10px] font-mono text-zinc-400 uppercase flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" /> Peak Demand Slot
            </span>
            {overallDayMetrics.peakSlot ? (
              <div className="mt-1">
                <span className="text-xs font-black text-amber-400 truncate block">{overallDayMetrics.peakSlot.slot}</span>
                <span className="text-[10px] text-zinc-400 font-mono">{overallDayMetrics.peakSlot.totalBooked} / {stationCapacityPerSlot} seats booked ({overallDayMetrics.peakSlot.occupancyPct}%)</span>
              </div>
            ) : (
              <span className="text-xs text-zinc-500 block mt-2">No bookings yet today</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Slot Grid Header & Rearrange Controls */}
      <div className="p-5 rounded-xl bg-[#111111] border border-white/10 space-y-5">
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-500" /> Rearranged Time Slots & Capacity Metrics
            </h3>
            <p className="text-xs text-zinc-400">
              Sorted chronologically with real-time station load and capacity breakdown
            </p>
          </div>

          {/* Sort & Filter Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-[#171717] px-2.5 py-1.5 rounded border border-white/10 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-zinc-400 text-[10px] font-mono uppercase">Sort:</span>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-transparent text-white focus:outline-none cursor-pointer text-xs"
              >
                <option value="time" className="bg-zinc-900">Chronological (Time AM &rarr; PM)</option>
                <option value="occupancy_desc" className="bg-zinc-900">Highest Occupancy % First</option>
                <option value="occupancy_asc" className="bg-zinc-900">Lowest Occupancy % First</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-[#171717] px-2.5 py-1.5 rounded border border-white/10 text-xs">
              <Filter className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-zinc-400 text-[10px] font-mono uppercase">Filter:</span>
              <select
                value={filterMode}
                onChange={(e: any) => setFilterMode(e.target.value)}
                className="bg-transparent text-white focus:outline-none cursor-pointer text-xs"
              >
                <option value="all" className="bg-zinc-900">All Slots ({slots.length})</option>
                <option value="available" className="bg-zinc-900">Available (&lt; 50% Booked)</option>
                <option value="busy" className="bg-zinc-900">High Demand (&ge; 50% Booked)</option>
                <option value="full" className="bg-zinc-900">Fully Booked (100%)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Sync Indicator */}
        <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
          <span>Active Public Time Slots ({processedSlots.length} Displayed):</span>
          {saving && <span className="text-red-400 animate-pulse font-bold">Syncing changes to website...</span>}
        </div>

        {/* Visual Slots Grid Rearranged chronologically and by metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {processedSlots.map((item, index) => {
            const { slot, pcBooked, ps5Booked, totalBooked, occupancyPct, bookings: slotBookings } = item;
            const isFull = occupancyPct >= 100;
            const isHighDemand = occupancyPct >= 50 && occupancyPct < 100;
            const isShowingDetails = activeSlotDetails === slot;

            return (
              <div
                key={slot}
                className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 transition-all relative group ${
                  isFull 
                    ? "bg-red-950/30 border-red-500/60 shadow-[0_0_15px_rgba(220,38,38,0.15)]" 
                    : isHighDemand 
                    ? "bg-amber-950/20 border-amber-500/40" 
                    : "bg-[#161616] border-white/10 hover:border-red-500/40"
                }`}
              >
                {/* Header: Slot Time & Remove Button */}
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono text-zinc-300">
                      #{index + 1}
                    </span>
                    <span className="font-black text-white font-mono text-xs truncate" title={slot}>
                      {slot}
                    </span>
                  </div>

                  <button
                    onClick={() => handleRemoveSlot(slot)}
                    title="Delete Slot"
                    className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400 transition-opacity p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Occupancy Progress Bar & Percentage Tag */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-zinc-400">Occupancy:</span>
                    <span className={`font-black ${
                      isFull ? "text-red-400" : isHighDemand ? "text-amber-400" : "text-emerald-400"
                    }`}>
                      {totalBooked} / {stationCapacityPerSlot} ({occupancyPct}%)
                    </span>
                  </div>

                  <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden border border-white/5">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isFull 
                          ? "bg-red-500" 
                          : isHighDemand 
                          ? "bg-amber-500" 
                          : totalBooked > 0 
                          ? "bg-emerald-500" 
                          : "bg-zinc-700"
                      }`}
                      style={{ width: `${occupancyPct}%` }}
                    />
                  </div>
                </div>

                {/* Hardware Zone Capacity Breakdown */}
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-black/40 p-2 rounded-lg border border-white/5">
                  <div className="flex items-center gap-1.5">
                    <Monitor className="w-3 h-3 text-blue-400 shrink-0" />
                    <span className="text-zinc-400">PC:</span>
                    <span className="text-white font-bold">{pcBooked} / {totalPCs}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Gamepad2 className="w-3 h-3 text-purple-400 shrink-0" />
                    <span className="text-zinc-400">PS5:</span>
                    <span className="text-white font-bold">{ps5Booked} / {totalPS5s}</span>
                  </div>
                </div>

                {/* Expand Gamer Bookings / Action Buttons */}
                <div className="flex items-center justify-between pt-1 text-[10px] border-t border-white/5">
                  {slotBookings.length > 0 ? (
                    <button
                      onClick={() => setActiveSlotDetails(isShowingDetails ? null : slot)}
                      className="text-red-400 hover:text-red-300 flex items-center gap-1 font-bold cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>{slotBookings.length} Gamer(s) Booked</span>
                    </button>
                  ) : (
                    <span className="text-emerald-400 font-mono flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Available
                    </span>
                  )}

                  <button
                    onClick={() => handleToggleSlot(slot)}
                    className="text-zinc-400 hover:text-white underline font-mono cursor-pointer"
                  >
                    Block Slot
                  </button>
                </div>

                {/* Expanded Gamer List Dropdown */}
                {isShowingDetails && slotBookings.length > 0 && (
                  <div className="mt-2 p-2.5 bg-black/80 rounded-lg border border-red-500/30 text-[10px] space-y-2 animate-fadeIn">
                    <div className="font-mono text-zinc-400 font-bold uppercase border-b border-white/10 pb-1 flex justify-between">
                      <span>Booked Gamers</span>
                      <button onClick={() => setActiveSlotDetails(null)} className="text-zinc-500 hover:text-white">✕</button>
                    </div>
                    {slotBookings.map((b) => (
                      <div key={b.id || b.bookingId} className="flex justify-between items-center text-zinc-300">
                        <div>
                          <span className="text-white font-bold block">{b.name}</span>
                          <span className="text-[9px] text-zinc-400 font-mono">#{b.bookingId} • {b.mobile}</span>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          b.platform === "PC" ? "bg-blue-900/50 text-blue-300" : "bg-purple-900/50 text-purple-300"
                        }`}>
                          {b.platform} ({b.players || 1}P)
                        </span>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            );
          })}
        </div>

        {/* Add New Custom Slot Form */}
        <form onSubmit={handleAddCustomSlot} className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full">
            <input
              type="text"
              value={newSlotTime}
              onChange={(e) => setNewSlotTime(e.target.value)}
              placeholder="e.g. 11:00 PM - 12:00 AM (Midnight Slot)"
              className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
            />
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Slot</span>
          </button>
        </form>

      </div>

    </div>
  );
}

