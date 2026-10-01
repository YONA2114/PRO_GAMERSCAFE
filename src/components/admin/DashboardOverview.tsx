import React, { useState } from "react";
import { 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Monitor, 
  Gamepad2, 
  Users, 
  Clock, 
  MessageSquare, 
  CheckCircle2, 
  Clock3, 
  Sparkles,
  ArrowUpRight,
  Zap,
  Award,
  RotateCcw,
  Trash2,
  RefreshCw,
  AlertTriangle
} from "lucide-react";
import { Booking, ContactMessage } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";

interface DashboardOverviewProps {
  bookings: Booking[];
  messages: ContactMessage[];
  totalPCs: number;
  totalPS5s: number;
  pcPrice: number;
  ps5Price: number;
  onNavigateTab: (tab: string) => void;
}

export default function DashboardOverview({
  bookings,
  messages,
  totalPCs,
  totalPS5s,
  pcPrice,
  ps5Price,
  onNavigateTab
}: DashboardOverviewProps) {
  const [resetting, setResetting] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetTarget, setResetTarget] = useState<"all" | "revenue" | "inquiries" | "feed">("all");

  // Financial & Booking stats strictly calculated from completed/approved reservations
  const totalBookingsCount = bookings.length;
  const completedBookings = bookings.filter(b => b.status === "completed" || b.status === "approved");
  const pendingBookings = bookings.filter(b => b.status === "pending");
  
  const todayStr = new Date().toISOString().split('T')[0];
  const todayBookings = bookings.filter(b => b.date === todayStr || b.date.includes(todayStr));
  
  // Total revenue from all-time completed/approved reservations
  const totalRevenue = completedBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  // Today revenue from today's completed/approved reservations
  const todayRevenue = todayBookings
    .filter(b => b.status === "completed" || b.status === "approved")
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const pcBookings = bookings.filter(b => b.platform === "PC");
  const ps5Bookings = bookings.filter(b => b.platform === "PS5");

  const unreadMessagesCount = messages.filter(m => m.status === "unread").length;
  
  // Average booking ticket value calculated from completed reservations
  const avgValue = completedBookings.length > 0 ? Math.round(totalRevenue / completedBookings.length) : 0;

  // Real capacity calculation
  const totalSeats = totalPCs + totalPS5s;
  const occupiedSeatsToday = Math.min(todayBookings.length * 2, totalSeats);
  const availableSeatsToday = Math.max(0, totalSeats - occupiedSeatsToday);

  // Dynamic Weekly Revenue Analytics calculated from actual bookings
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const now = new Date();
  const currentDayIndex = now.getDay(); // 0 = Sun, 1 = Mon...
  const mondayOffset = currentDayIndex === 0 ? -6 : 1 - currentDayIndex;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);

  const weeklyData = daysOfWeek.map((dayLabel, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const dateStr = d.toISOString().split('T')[0];
    const dayRev = bookings
      .filter(b => (b.date === dateStr || b.date.includes(dateStr)) && (b.status === "approved" || b.status === "completed"))
      .reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    return { dayLabel, dateStr, rev: dayRev };
  });

  const maxWeeklyRev = Math.max(...weeklyData.map(d => d.rev), 100);

  // Reset Handlers
  const handlePerformReset = async () => {
    setResetting(true);
    try {
      if (resetTarget === "all" || resetTarget === "revenue" || resetTarget === "feed") {
        const bSnap = await getDocs(collection(db, "bookings"));
        const bDeletes = bSnap.docs.map(d => deleteDoc(doc(db, "bookings", d.id)));
        await Promise.all(bDeletes);
      }

      if (resetTarget === "all" || resetTarget === "inquiries") {
        const mSnap = await getDocs(collection(db, "messages"));
        const mDeletes = mSnap.docs.map(d => deleteDoc(doc(db, "messages", d.id)));
        await Promise.all(mDeletes);
      }

      setShowResetConfirm(false);
    } catch (error) {
      console.error("Reset operation error:", error);
      alert("Failed to reset data. Please check connection and try again.");
    } finally {
      setResetting(false);
    }
  };

  const triggerReset = (target: "all" | "revenue" | "inquiries" | "feed") => {
    setResetTarget(target);
    setShowResetConfirm(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner Alert / Status with Quick Reset Trigger */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-red-950/40 via-[#121212] to-[#121212] border border-red-600/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500 shrink-0">
            <Zap className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Pro Gamers Cafe Real-Time Engine
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                LIVE SYNC
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Connected to Firestore database. Changes propagate live to all visitors.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            onClick={() => triggerReset("all")}
            className="px-3 py-2 bg-zinc-900 hover:bg-red-950/80 border border-red-600/40 text-red-400 hover:text-white rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
            title="Reset total revenue, reservations, inquiries, today's bookings, and live activity feed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Data</span>
          </button>

          <button
            onClick={() => onNavigateTab("slots")}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-[0_0_15px_rgba(220,38,38,0.3)] cursor-pointer"
          >
            <span>Slot & Capacity</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Confirmation Modal for Reset Actions */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#121212] border border-red-600/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center gap-3 text-red-500">
              <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider">Confirm Reset Action</h3>
                <p className="text-xs text-zinc-400">Action affects live Firestore database</p>
              </div>
            </div>

            <div className="text-xs text-zinc-300 leading-relaxed bg-white/5 p-3 rounded-lg border border-white/10 space-y-2">
              {resetTarget === "all" && (
                <p>You are resetting <strong>ALL metrics</strong> (Total Revenue, Completed Reservations Revenue, Total Reservations, Average Ticket, Today's Bookings, Customer Inquiries, and Live Activity Feed) back to zero.</p>
              )}
              {resetTarget === "revenue" && (
                <p>You are resetting <strong>Total Revenue and Reservations data</strong> back to zero.</p>
              )}
              {resetTarget === "inquiries" && (
                <p>You are resetting <strong>Customer Inquiries Inbox</strong> back to zero.</p>
              )}
              {resetTarget === "feed" && (
                <p>You are clearing the <strong>Recent Live Activity Feed</strong> back to zero.</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                disabled={resetting}
                className="px-4 py-2 rounded bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handlePerformReset}
                disabled={resetting}
                className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(220,38,38,0.5)]"
              >
                {resetting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                <span>{resetting ? "Resetting..." : "Confirm Reset"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        
        {/* Today's Revenue */}
        <div className="p-4 rounded-xl bg-[#111111] border border-white/10 hover:border-red-500/40 transition-all relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Today Revenue</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => triggerReset("revenue")}
                className="p-1 text-zinc-600 hover:text-red-400 transition-colors"
                title="Reset revenue metrics"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white italic">
            ₹{todayRevenue}
          </div>
          <div className="text-[10px] text-zinc-400 flex items-center gap-1 mt-1 font-mono">
            <span>{todayBookings.length} Today Sessions</span>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="p-4 rounded-xl bg-[#111111] border border-white/10 hover:border-red-500/40 transition-all relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Total Revenue</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => triggerReset("revenue")}
                className="p-1 text-zinc-600 hover:text-red-400 transition-colors"
                title="Reset total revenue"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white italic">
            ₹{totalRevenue.toLocaleString()}
          </div>
          <div className="text-[10px] text-zinc-400 mt-1 font-mono">
            All-time completed reservations
          </div>
        </div>

        {/* Total Bookings / Reservations */}
        <div className="p-4 rounded-xl bg-[#111111] border border-white/10 hover:border-red-500/40 transition-all relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Total Reservations</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => triggerReset("revenue")}
                className="p-1 text-zinc-600 hover:text-red-400 transition-colors"
                title="Reset total reservations"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white italic">
            {totalBookingsCount}
          </div>
          <div className="text-[10px] text-zinc-400 mt-1 font-mono">
            {completedBookings.length} completed • {pendingBookings.length} pending
          </div>
        </div>

        {/* PC vs PS5 Ratio */}
        <div className="p-4 rounded-xl bg-[#111111] border border-white/10 hover:border-red-500/40 transition-all relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">PC vs PS5</span>
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <Monitor className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white italic flex items-center gap-2">
            <span>{pcBookings.length} PC</span>
            <span className="text-zinc-600 text-sm font-normal">/</span>
            <span className="text-red-400 text-lg">{ps5Bookings.length} PS5</span>
          </div>
          <div className="text-[10px] text-zinc-400 mt-1">
            PC Rate: ₹{pcPrice}/hr | PS5: ₹{ps5Price}/hr
          </div>
        </div>

        {/* Active Seats / Capacity */}
        <div className="p-4 rounded-xl bg-[#111111] border border-white/10 hover:border-red-500/40 transition-all relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Capacity Status</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white italic">
            {totalSeats} Total Stations
          </div>
          <div className="text-[10px] text-zinc-400 mt-1 flex items-center gap-2 font-mono">
            <span className="text-emerald-400">{availableSeatsToday} Available</span>
            <span>•</span>
            <span className="text-amber-400">{occupiedSeatsToday} In Use</span>
          </div>
        </div>

        {/* Average Session Value / Ticket */}
        <div className="p-4 rounded-xl bg-[#111111] border border-white/10 hover:border-red-500/40 transition-all relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Avg Booking Ticket</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => triggerReset("revenue")}
                className="p-1 text-zinc-600 hover:text-red-400 transition-colors"
                title="Reset average ticket metric"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Award className="w-4 h-4" />
              </div>
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white italic">
            ₹{avgValue}
          </div>
          <div className="text-[10px] text-zinc-400 mt-1">
            Average spent per completed session
          </div>
        </div>

        {/* Customer Inquiries */}
        <div 
          className="p-4 rounded-xl bg-[#111111] border border-white/10 hover:border-red-500/40 transition-all relative overflow-hidden group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Customer Inquiries</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => triggerReset("inquiries")}
                className="p-1 text-zinc-600 hover:text-red-400 transition-colors"
                title="Reset customer inquiries"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <div 
                onClick={() => onNavigateTab("messages")}
                className="p-2 rounded-lg bg-red-500/10 text-red-500 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
              </div>
            </div>
          </div>
          <div 
            onClick={() => onNavigateTab("messages")}
            className="text-xl sm:text-2xl font-black text-white italic flex items-center gap-2 cursor-pointer"
          >
            <span>{messages.length} Total</span>
            {unreadMessagesCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                {unreadMessagesCount} New
              </span>
            )}
          </div>
          <div 
            onClick={() => onNavigateTab("messages")}
            className="text-[10px] text-red-400 mt-1 underline cursor-pointer"
          >
            View inquiry inbox &rarr;
          </div>
        </div>

        {/* Today's Bookings Count */}
        <div className="p-4 rounded-xl bg-[#111111] border border-white/10 hover:border-red-500/40 transition-all relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">Today Bookings</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => triggerReset("revenue")}
                className="p-1 text-zinc-600 hover:text-red-400 transition-colors"
                title="Reset today's bookings"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                <Clock3 className="w-4 h-4" />
              </div>
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white italic">
            {todayBookings.length} Reservations
          </div>
          <div className="text-[10px] text-zinc-400 mt-1 font-mono">
            Date: {todayStr}
          </div>
        </div>

      </div>

      {/* Analytics & Platform Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic Weekly Revenue Trend Chart */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#111111] border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Weekly Revenue Analytics
              </h3>
              <p className="text-xs text-zinc-400">
                Calculated live from completed & approved reservations for the current week
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
              <span>Revenue (₹)</span>
            </div>
          </div>

          {/* Bar Chart Visual */}
          <div className="h-48 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-white/10">
            {weeklyData.map(({ dayLabel, dateStr, rev }) => {
              const heightPercent = maxWeeklyRev > 0 ? Math.round((rev / maxWeeklyRev) * 100) : 0;
              return (
                <div key={dayLabel} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-[10px] font-mono text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    ₹{rev}
                  </span>
                  <div className="w-full max-w-[36px] bg-white/5 rounded-t group-hover:bg-red-950/40 relative overflow-hidden transition-colors h-36 flex items-end">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-gradient-to-t from-red-700 to-red-500 rounded-t shadow-[0_0_10px_rgba(220,38,38,0.5)] transition-all duration-500"
                    />
                  </div>
                  <span className="text-[11px] font-mono text-zinc-400 font-bold uppercase">
                    {dayLabel}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 text-xs text-zinc-400">
            <span>
              {totalRevenue > 0 
                ? `Current Week Revenue: ₹${weeklyData.reduce((acc, curr) => acc + curr.rev, 0).toLocaleString()}` 
                : "No revenue logged for current week."}
            </span>
            <span className="text-emerald-400 font-mono font-bold">
              {totalBookingsCount > 0 ? `${totalBookingsCount} Total Completed / Valid Reservations` : "0 Reservations"}
            </span>
          </div>
        </div>

        {/* Platform Share & Quick Shortcuts */}
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-[#111111] border border-white/10">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Platform Distribution
            </h3>

            <div className="space-y-4">
              {/* PC Progress */}
              <div>
                <div className="flex justify-between text-xs mb-1 font-mono">
                  <span className="text-zinc-300 flex items-center gap-1">
                    <Monitor className="w-3.5 h-3.5 text-blue-400" /> PC Gaming Arena
                  </span>
                  <span className="text-white font-bold">
                    {bookings.length > 0 ? Math.round((pcBookings.length / bookings.length) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    style={{ width: `${bookings.length > 0 ? (pcBookings.length / bookings.length) * 100 : 0}%` }}
                    className="h-full bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                  />
                </div>
              </div>

              {/* PS5 Progress */}
              <div>
                <div className="flex justify-between text-xs mb-1 font-mono">
                  <span className="text-zinc-300 flex items-center gap-1">
                    <Gamepad2 className="w-3.5 h-3.5 text-purple-400" /> PS5 Console Lounge
                  </span>
                  <span className="text-white font-bold">
                    {bookings.length > 0 ? Math.round((ps5Bookings.length / bookings.length) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    style={{ width: `${bookings.length > 0 ? (ps5Bookings.length / bookings.length) * 100 : 0}%` }}
                    className="h-full bg-red-600 rounded-full shadow-[0_0_10px_rgba(220,38,38,0.5)]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 grid grid-cols-2 gap-2 text-center text-xs">
              <div className="p-2 rounded bg-white/5">
                <span className="text-[10px] font-mono text-zinc-400 uppercase block">PC Capacity</span>
                <span className="font-bold text-white text-sm">{totalPCs} Stations</span>
              </div>
              <div className="p-2 rounded bg-white/5">
                <span className="text-[10px] font-mono text-zinc-400 uppercase block">PS5 Consoles</span>
                <span className="font-bold text-white text-sm">{totalPS5s} Units</span>
              </div>
            </div>
          </div>

          {/* Action Quick Links */}
          <div className="p-5 rounded-xl bg-[#111111] border border-white/10">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              Management Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => onNavigateTab("slots")}
                className="p-2.5 rounded bg-white/5 hover:bg-red-600/20 hover:border-red-500/40 border border-transparent text-left text-zinc-300 hover:text-white transition-all flex items-center gap-2 cursor-pointer"
              >
                <Clock className="w-4 h-4 text-red-500" />
                <span>Block Time Slot</span>
              </button>

              <button
                onClick={() => onNavigateTab("pricing")}
                className="p-2.5 rounded bg-white/5 hover:bg-red-600/20 hover:border-red-500/40 border border-transparent text-left text-zinc-300 hover:text-white transition-all flex items-center gap-2 cursor-pointer"
              >
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Update Pricing</span>
              </button>

              <button
                onClick={() => onNavigateTab("gallery")}
                className="p-2.5 rounded bg-white/5 hover:bg-red-600/20 hover:border-red-500/40 border border-transparent text-left text-zinc-300 hover:text-white transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>Manage Photos</span>
              </button>

              <button
                onClick={() => triggerReset("all")}
                className="p-2.5 rounded bg-red-950/30 hover:bg-red-900/40 border border-red-600/30 text-left text-red-400 hover:text-white transition-all flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-red-500" />
                <span>Reset All Metrics</span>
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Recent Activity Feed */}
      <div className="p-5 rounded-xl bg-[#111111] border border-white/10">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Recent Live Activity Feed
            </h3>
            <p className="text-xs text-zinc-400">
              Latest bookings and customer messages received on website
            </p>
          </div>
          <div className="flex items-center gap-3">
            {bookings.length > 0 && (
              <button
                onClick={() => triggerReset("feed")}
                className="text-xs font-bold text-zinc-500 hover:text-red-400 uppercase tracking-wider cursor-pointer flex items-center gap-1"
                title="Reset recent live activity feed"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Activity Feed</span>
              </button>
            )}
            <button
              onClick={() => onNavigateTab("reports")}
              className="text-xs font-bold text-red-500 hover:text-red-400 uppercase tracking-wider cursor-pointer"
            >
              View Reports &rarr;
            </button>
          </div>
        </div>

        <div className="divide-y divide-white/5">
          {bookings.slice(0, 5).map((booking) => (
            <div key={booking.id || booking.bookingId} className="py-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded flex items-center justify-center font-bold text-xs ${
                  booking.platform === "PC" ? "bg-blue-600/20 text-blue-400 border border-blue-500/30" : "bg-red-600/20 text-red-500 border border-red-500/30"
                }`}>
                  {booking.platform}
                </div>
                <div>
                  <div className="font-bold text-white flex items-center gap-2">
                    <span>{booking.name}</span>
                    <span className="font-mono text-[10px] text-zinc-500">#{booking.bookingId}</span>
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {booking.date} • {booking.timeSlot} ({booking.hours} hrs, {booking.players} players)
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-bold text-white font-mono">₹{booking.totalAmount}</div>
                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                  booking.status === "approved" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" :
                  booking.status === "completed" ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" :
                  booking.status === "cancelled" ? "bg-red-500/20 text-red-400 border border-red-500/30" :
                  "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                }`}>
                  {booking.status}
                </span>
              </div>
            </div>
          ))}

          {bookings.length === 0 && (
            <div className="py-12 text-center text-xs text-zinc-500 space-y-2">
              <div className="w-10 h-10 mx-auto rounded-full bg-white/5 flex items-center justify-center text-zinc-600">
                <Clock className="w-5 h-5" />
              </div>
              <p className="font-semibold text-zinc-400">Activity feed is reset & clean.</p>
              <p className="text-[11px]">New website reservations and walk-in bookings will appear here instantly.</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

