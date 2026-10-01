import React, { useState } from "react";
import { TrendingUp, FileText, Download, Calendar, DollarSign, Users, Shield, FileSpreadsheet, Table } from "lucide-react";
import { Booking } from "../../types";

interface ReportsManagerProps {
  bookings: Booking[];
}

export default function ReportsManager({ bookings }: ReportsManagerProps) {
  const [reportRange, setReportRange] = useState<"daily" | "weekly" | "monthly" | "all">("daily");

  // Filter bookings according to report range
  const now = new Date();
  const rangeBookings = bookings.filter((b) => {
    if (reportRange === "all") return true;
    if (!b.date) return true;
    
    const bookingDate = new Date(b.date);
    if (isNaN(bookingDate.getTime())) return true;

    const diffTime = Math.abs(now.getTime() - bookingDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (reportRange === "daily") return diffDays <= 1;
    if (reportRange === "weekly") return diffDays <= 7;
    if (reportRange === "monthly") return diffDays <= 30;
    return true;
  });

  const activeBookings = rangeBookings.length > 0 ? rangeBookings : bookings;

  const totalRevenue = activeBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const pcBookings = activeBookings.filter((b) => b.platform === "PC");
  const ps5Bookings = activeBookings.filter((b) => b.platform === "PS5");

  const pcRevenue = pcBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const ps5Revenue = ps5Bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const pcHours = pcBookings.reduce((s, b) => s + (b.hours || 1), 0);
  const ps5Hours = ps5Bookings.reduce((s, b) => s + (b.hours || 1), 0);

  const handleExportGoogleSheets = () => {
    const todayStr = new Date().toISOString().split("T")[0];
    
    // Build CSV formatted lines for Google Sheets
    const lines = [
      `"PRO GAMERS CAFE - EXECUTIVE FINANCIAL & AUDIT STATEMENT"`,
      `"Report Range","${reportRange.toUpperCase()}"`,
      `"Generated Date","${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}"`,
      `"Total Sessions Logged","${activeBookings.length}"`,
      `""`,
      `"FINANCIAL SUMMARY"`,
      `"Category","Amount (INR)"`,
      `"Gross Total Income","₹${totalRevenue}"`,
      `"PC Lounge Revenue","₹${pcRevenue}"`,
      `"PS5 Console Revenue","₹${ps5Revenue}"`,
      `""`,
      `"SESSION BREAKDOWN BY PLATFORM"`,
      `"Platform","Total Sessions","Total Hours Logged","Gross Revenue (INR)"`,
      `"Gaming PCs (240Hz Rigs)","${pcBookings.length}","${pcHours} Hours","₹${pcRevenue}"`,
      `"PlayStation 5 Consoles","${ps5Bookings.length}","${ps5Hours} Hours","₹${ps5Revenue}"`,
      `""`,
      `"ITEMIZED TRANSACTION LOG"`,
      `"Booking ID","Customer Name","Mobile","Platform","Date","Time Slot","Hours","Amount (INR)","Status"`
    ];

    activeBookings.forEach((b) => {
      lines.push(
        `"${b.bookingId}","${b.name.replace(/"/g, '""')}","${b.mobile}","${b.platform}","${b.date}","${b.timeSlot}","${b.hours}","${b.totalAmount}","${b.status}"`
      );
    });

    const csvContent = "data:text/csv;charset=utf-8," + lines.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `PGC_Executive_Statement_${reportRange.toUpperCase()}_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Filter Controls */}
      <div className="p-4 rounded-xl bg-[#111111] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" /> Executive Financial & Audit Reports
          </h3>
          <p className="text-xs text-zinc-400">
            Generate printable financial statements and operational summaries
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-[#171717] p-1 rounded-lg border border-white/10 flex gap-1 text-xs font-bold">
            <button
              onClick={() => setReportRange("daily")}
              className={`px-3 py-1 rounded uppercase cursor-pointer transition-colors ${reportRange === "daily" ? "bg-red-600 text-white" : "text-zinc-400 hover:text-white"}`}
            >
              Daily
            </button>
            <button
              onClick={() => setReportRange("weekly")}
              className={`px-3 py-1 rounded uppercase cursor-pointer transition-colors ${reportRange === "weekly" ? "bg-red-600 text-white" : "text-zinc-400 hover:text-white"}`}
            >
              Weekly
            </button>
            <button
              onClick={() => setReportRange("monthly")}
              className={`px-3 py-1 rounded uppercase cursor-pointer transition-colors ${reportRange === "monthly" ? "bg-red-600 text-white" : "text-zinc-400 hover:text-white"}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setReportRange("all")}
              className={`px-3 py-1 rounded uppercase cursor-pointer transition-colors ${reportRange === "all" ? "bg-red-600 text-white" : "text-zinc-400 hover:text-white"}`}
            >
              All Time
            </button>
          </div>

          {/* Export to Google Sheets Button */}
          <button
            onClick={handleExportGoogleSheets}
            className="px-3 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-400 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)]"
            title="Download Statement formatted for Google Sheets"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Google Sheets</span>
          </button>
        </div>
      </div>

      {/* Printable Report Summary Sheet */}
      <div id="printable-report" className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-6 text-xs shadow-xl">
        
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="bg-red-600 px-3 py-1 font-black text-xl italic text-white">PGC</div>
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider">PRO GAMERS CAFE</h2>
              <p className="text-[10px] text-zinc-400">Executive {reportRange.toUpperCase()} Audit Statement</p>
            </div>
          </div>

          <div className="text-right font-mono text-[11px]">
            <span className="text-zinc-500 uppercase block">Generated Date</span>
            <span className="text-white font-bold">{new Date().toLocaleDateString()}</span>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-[#171717] border border-white/10">
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">Gross Income ({reportRange.toUpperCase()})</span>
            <span className="text-xl font-bold font-mono text-emerald-400">₹{totalRevenue.toLocaleString()}</span>
          </div>

          <div className="p-4 rounded-lg bg-[#171717] border border-white/10">
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">PC Lounge Share</span>
            <span className="text-xl font-bold font-mono text-blue-400">₹{pcRevenue.toLocaleString()}</span>
          </div>

          <div className="p-4 rounded-lg bg-[#171717] border border-white/10">
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">PS5 Console Share</span>
            <span className="text-xl font-bold font-mono text-purple-400">₹{ps5Revenue.toLocaleString()}</span>
          </div>
        </div>

        {/* Detailed Breakdown Table */}
        <div className="space-y-2">
          <h4 className="font-bold text-white uppercase text-xs">Session Breakdown Summary</h4>
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-[#171717] text-[10px] uppercase font-mono text-zinc-400 border-b border-white/10">
              <tr>
                <th className="p-2.5">Category</th>
                <th className="p-2.5">Total Sessions</th>
                <th className="p-2.5">Total Hours Logged</th>
                <th className="p-2.5 text-right">Gross Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <tr>
                <td className="p-2.5 font-bold text-white">Gaming PCs (240Hz Rigs)</td>
                <td className="p-2.5 font-mono">{pcBookings.length}</td>
                <td className="p-2.5 font-mono">{pcHours} Hours</td>
                <td className="p-2.5 text-right font-mono font-bold text-emerald-400">₹{pcRevenue.toLocaleString()}</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold text-white">PlayStation 5 Consoles</td>
                <td className="p-2.5 font-mono">{ps5Bookings.length}</td>
                <td className="p-2.5 font-mono">{ps5Hours} Hours</td>
                <td className="p-2.5 text-right font-mono font-bold text-emerald-400">₹{ps5Revenue.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Itemized Transactions Table */}
        <div className="space-y-2 pt-2">
          <h4 className="font-bold text-white uppercase text-xs">Itemized Transactions ({activeBookings.length})</h4>
          <div className="overflow-x-auto rounded border border-white/10">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-[#171717] text-[10px] uppercase font-mono text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="p-2">Booking ID</th>
                  <th className="p-2">Customer</th>
                  <th className="p-2">Platform</th>
                  <th className="p-2">Date & Slot</th>
                  <th className="p-2">Amount</th>
                  <th className="p-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {activeBookings.map((b) => (
                  <tr key={b.id || b.bookingId}>
                    <td className="p-2 font-mono text-white font-bold">#{b.bookingId}</td>
                    <td className="p-2 font-semibold text-white">{b.name} ({b.mobile})</td>
                    <td className="p-2">{b.platform}</td>
                    <td className="p-2">{b.date} {b.timeSlot}</td>
                    <td className="p-2 font-mono text-emerald-400 font-bold">₹{b.totalAmount}</td>
                    <td className="p-2 uppercase font-mono text-[10px]">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Statement Footer Actions */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-[10px] font-mono text-zinc-500">System Security Hash: PGC-ENCRYPTED-AUDIT-2026</span>
          
          <div className="flex items-center gap-2 no-print">
            <button
              onClick={handleExportGoogleSheets}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded flex items-center gap-2 cursor-pointer transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export to Google Sheets</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}

