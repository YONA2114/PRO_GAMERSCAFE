import React, { useState } from "react";
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Printer, 
  QrCode, 
  FileSpreadsheet, 
  Copy, 
  Trash2, 
  Eye, 
  Edit3, 
  RefreshCw,
  DollarSign,
  User,
  Phone,
  Calendar,
  Gamepad2,
  Monitor,
  X,
  Share2,
  MessageSquare,
  Check,
  RotateCcw
} from "lucide-react";
import { Booking } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { doc, updateDoc, deleteDoc, addDoc, collection, query, where, getDocs } from "firebase/firestore";

interface BookingManagerProps {
  bookings: Booking[];
}

const DEFAULT_TIME_SLOTS = [
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 01:00 PM",
  "01:00 PM - 02:00 PM",
  "02:00 PM - 03:00 PM",
  "03:00 PM - 04:00 PM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
  "06:00 PM - 07:00 PM",
  "07:00 PM - 08:00 PM",
  "08:00 PM - 09:00 PM",
  "09:00 PM - 10:00 PM"
];

export default function BookingManager({ bookings }: BookingManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  // States for interactive modal actions
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [copiedInvoice, setCopiedInvoice] = useState(false);
  const [showEnlargedQr, setShowEnlargedQr] = useState(false);

  // New Booking Form state for manual walk-in creation
  const [newBooking, setNewBooking] = useState<Partial<Booking>>({
    name: "",
    mobile: "",
    email: "",
    platform: "PC",
    players: 1,
    date: new Date().toISOString().split('T')[0],
    timeSlot: "04:00 PM - 05:00 PM",
    hours: 1,
    totalAmount: 40,
    status: "approved",
    paymentStatus: "Paid",
    paymentMethod: "Cash"
  });

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch = 
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.mobile.includes(searchTerm) ||
      b.bookingId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    const matchesPlatform = platformFilter === "all" || b.platform === platformFilter;

    return matchesSearch && matchesStatus && matchesPlatform;
  });

  const handleOpenEditModal = (b: Booking) => {
    setEditingBooking({ ...b });
    setIsEditModalOpen(true);
  };

  const handleSaveEditedBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;

    try {
      const payload = {
        name: editingBooking.name || "Gamer",
        mobile: editingBooking.mobile || "",
        email: editingBooking.email || "",
        platform: editingBooking.platform || "PC",
        players: Number(editingBooking.players) || 1,
        date: editingBooking.date || new Date().toISOString().split('T')[0],
        timeSlot: editingBooking.timeSlot || "04:00 PM - 05:00 PM",
        hours: Number(editingBooking.hours) || 1,
        totalAmount: Number(editingBooking.totalAmount) || 0,
        status: editingBooking.status || "approved",
        paymentStatus: editingBooking.paymentStatus || "Paid",
        paymentMethod: editingBooking.paymentMethod || "Cash"
      };

      // 1. Direct update if ID exists
      if (editingBooking.id) {
        try {
          const docRef = doc(db, "bookings", editingBooking.id);
          await updateDoc(docRef, payload);
        } catch (err) {
          console.warn("Direct update by ID failed, falling back to query search:", err);
        }
      }

      // 2. Query update by bookingId
      if (editingBooking.bookingId) {
        const q = query(collection(db, "bookings"), where("bookingId", "==", editingBooking.bookingId));
        const snap = await getDocs(q);
        const updatePromises: Promise<void>[] = [];
        snap.forEach((docSnap) => {
          updatePromises.push(updateDoc(docSnap.ref, payload));
        });
        await Promise.all(updatePromises);
      }

      // Update selectedBooking if active
      if (selectedBooking && (selectedBooking.id === editingBooking.id || selectedBooking.bookingId === editingBooking.bookingId)) {
        setSelectedBooking({ ...selectedBooking, ...payload });
      }

      setIsEditModalOpen(false);
      setEditingBooking(null);
      alert(`Reservation #${editingBooking.bookingId} updated successfully!`);
    } catch (error) {
      console.error("Failed to save edited reservation:", error);
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${editingBooking.id || editingBooking.bookingId}`);
    }
  };

  const handleUpdateStatus = async (targetId: string, newStatus: Booking["status"]) => {
    if (!targetId) return;
    try {
      if (targetId) {
        const docRef = doc(db, "bookings", targetId);
        await updateDoc(docRef, { status: newStatus });
      }
    } catch (err) {
      console.warn("Direct update error, attempting query fallback:", err);
    }

    try {
      const q = query(collection(db, "bookings"), where("bookingId", "==", targetId));
      const snap = await getDocs(q);
      const updatePromises: Promise<void>[] = [];
      snap.forEach((docSnap) => {
        updatePromises.push(updateDoc(docSnap.ref, { status: newStatus }));
      });
      await Promise.all(updatePromises);
    } catch (err2) {
      console.error("Failed to update status by bookingId query:", err2);
    }

    if (selectedBooking && (selectedBooking.id === targetId || selectedBooking.bookingId === targetId)) {
      setSelectedBooking({ ...selectedBooking, status: newStatus });
    }
  };

  const handleDeleteBooking = async (b: Booking) => {
    const targetId = b.id || b.bookingId;
    if (!targetId) return;

    if (!window.confirm(`Are you sure you want to permanently delete reservation #${b.bookingId}?`)) return;

    try {
      // 1. Delete direct document if ID is available
      if (b.id) {
        try {
          await deleteDoc(doc(db, "bookings", b.id));
        } catch (err) {
          console.warn("Direct delete by b.id failed:", err);
        }
      }

      // 2. Query by bookingId field to delete matching documents
      if (b.bookingId) {
        const q = query(collection(db, "bookings"), where("bookingId", "==", b.bookingId));
        const snap = await getDocs(q);
        const deletePromises: Promise<void>[] = [];
        snap.forEach((docSnap) => {
          deletePromises.push(deleteDoc(docSnap.ref));
        });
        await Promise.all(deletePromises);
      }

      setDeleteConfirmId(null);
      if (selectedBooking?.id === b.id || selectedBooking?.bookingId === b.bookingId) {
        setSelectedBooking(null);
        setIsInvoiceOpen(false);
      }
    } catch (error) {
      console.error("Delete booking error:", error);
      handleFirestoreError(error, OperationType.DELETE, `bookings/${targetId}`);
    }
  };

  const handleShareWhatsApp = (b: Booking) => {
    const text = `🎮 *PRO GAMERS CAFE - INVOICE RECEIPT*\n` +
      `----------------------------------------\n` +
      `*Booking ID:* ${b.bookingId}\n` +
      `*Gamer Name:* ${b.name}\n` +
      `*Platform:* ${b.platform} Zone\n` +
      `*Date:* ${b.date}\n` +
      `*Time Slot:* ${b.timeSlot}\n` +
      `*Duration:* ${b.hours} Hour(s)\n` +
      `*Total Paid:* ₹${b.totalAmount}\n` +
      `*Status:* ${b.status.toUpperCase()}\n` +
      `----------------------------------------\n` +
      `Thank you for gaming with Pro Gamers Cafe! 🔥`;
    
    const cleanMobile = b.mobile.replace(/\D/g, "");
    const formattedMobile = cleanMobile.length === 10 ? `91${cleanMobile}` : cleanMobile;
    window.open(`https://wa.me/${formattedMobile}?text=${encodeURIComponent(text)}`, "_blank");
  };

  const handleCopySummary = (b: Booking) => {
    const text = `Pro Gamers Cafe Invoice #${b.bookingId}\nName: ${b.name}\nMobile: ${b.mobile}\nPlatform: ${b.platform}\nDate: ${b.date} (${b.timeSlot})\nAmount: ₹${b.totalAmount}\nStatus: ${b.status}`;
    navigator.clipboard.writeText(text);
    setCopiedInvoice(true);
    setTimeout(() => setCopiedInvoice(false), 2500);
  };

  const handleDuplicateBooking = async (b: Booking) => {
    try {
      const dupeId = "PGC-" + Math.floor(100000 + Math.random() * 900000);
      const newDoc = {
        ...b,
        bookingId: dupeId,
        status: "approved" as const,
        createdAt: new Date()
      };
      delete newDoc.id;
      await addDoc(collection(db, "bookings"), newDoc);
      alert(`Booking duplicated successfully with ID: ${dupeId}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "bookings");
    }
  };

  const handleCreateWalkin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const bookingId = "PGC-" + Math.floor(100000 + Math.random() * 900000);
      const payload = {
        bookingId,
        name: newBooking.name || "Walk-in Gamer",
        mobile: newBooking.mobile || "9999999999",
        email: newBooking.email || "",
        platform: newBooking.platform || "PC",
        players: Number(newBooking.players) || 1,
        date: newBooking.date || new Date().toISOString().split('T')[0],
        timeSlot: newBooking.timeSlot || "04:00 PM - 05:00 PM",
        hours: Number(newBooking.hours) || 1,
        totalAmount: Number(newBooking.totalAmount) || 40,
        status: newBooking.status || "approved",
        paymentStatus: newBooking.paymentStatus || "Paid",
        paymentMethod: newBooking.paymentMethod || "Cash",
        createdAt: new Date()
      };

      await addDoc(collection(db, "bookings"), payload);
      setIsAddModalOpen(false);
      setNewBooking({
        name: "",
        mobile: "",
        email: "",
        platform: "PC",
        players: 1,
        date: new Date().toISOString().split('T')[0],
        timeSlot: "04:00 PM - 05:00 PM",
        hours: 1,
        totalAmount: 40,
        status: "approved",
        paymentStatus: "Paid",
        paymentMethod: "Cash"
      });
      alert(`New reservation #${bookingId} added successfully!`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "bookings");
    }
  };

  const exportToCSV = () => {
    const headers = ["Booking ID", "Customer Name", "Mobile", "Platform", "Players", "Date", "Time Slot", "Hours", "Amount", "Status"];
    const rows = filteredBookings.map(b => [
      b.bookingId,
      `"${b.name}"`,
      b.mobile,
      b.platform,
      b.players,
      b.date,
      `"${b.timeSlot}"`,
      b.hours,
      b.totalAmount,
      b.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `PGC_Bookings_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetAllBookings = async () => {
    if (!window.confirm("Are you sure you want to RESET all bookings data? This will clear total revenue, total reservations, average ticket, today's bookings, and live activity feed.")) return;
    try {
      const snap = await getDocs(collection(db, "bookings"));
      const deletePromises = snap.docs.map((d) => deleteDoc(doc(db, "bookings", d.id)));
      await Promise.all(deletePromises);
      alert("All bookings data has been reset!");
    } catch (error) {
      console.error("Error resetting bookings:", error);
      alert("Failed to reset bookings.");
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Search Controls */}
      <div className="p-4 rounded-xl bg-[#111111] border border-white/10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Name, Mobile, or Booking ID..."
            className="w-full bg-[#1A1A1A] border border-white/10 rounded-lg py-2 pl-9 pr-4 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
          />
        </div>

        {/* Filters & Export */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#1A1A1A] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-red-500"
          >
            <option value="all">All Statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>

          {/* Platform Filter */}
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="bg-[#1A1A1A] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-red-500"
          >
            <option value="all">All Platforms</option>
            <option value="PC">Gaming PC</option>
            <option value="PS5">PlayStation 5</option>
          </select>

          {/* Export CSV */}
          <button
            onClick={exportToCSV}
            className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          {/* Reset All Bookings */}
          <button
            onClick={handleResetAllBookings}
            className="px-3 py-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 border border-red-600/40 text-xs font-semibold text-red-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Reset total revenue, reservations, average ticket, today's bookings, and live activity feed"
          >
            <RotateCcw className="w-4 h-4 text-red-500" />
            <span>Reset All Bookings</span>
          </button>

          {/* Add Reservation / Walk-in Booking */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Reservation</span>
          </button>
        </div>

      </div>

      {/* Bookings Table */}
      <div className="rounded-xl bg-[#111111] border border-white/10 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-[#171717] border-b border-white/10 text-[10px] uppercase tracking-wider text-zinc-400 font-mono">
              <tr>
                <th className="py-3.5 px-4">Booking ID</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Platform</th>
                <th className="py-3.5 px-4">Date & Slot</th>
                <th className="py-3.5 px-4">Players / Duration</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {filteredBookings.map((b) => (
                <tr key={b.id || b.bookingId} className="hover:bg-white/[0.02] transition-colors">
                  
                  {/* ID */}
                  <td className="py-3 px-4 font-mono text-white font-bold">
                    #{b.bookingId}
                  </td>

                  {/* Customer */}
                  <td className="py-3 px-4">
                    <div className="font-bold text-white">{b.name}</div>
                    <div className="text-[11px] text-zinc-500 font-mono">{b.mobile}</div>
                  </td>

                  {/* Platform */}
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      b.platform === "PC" ? "bg-blue-600/20 text-blue-400 border border-blue-500/30" : "bg-red-600/20 text-red-500 border border-red-500/30"
                    }`}>
                      {b.platform === "PC" ? <Monitor className="w-3 h-3" /> : <Gamepad2 className="w-3 h-3" />}
                      {b.platform}
                    </span>
                  </td>

                  {/* Date & Slot */}
                  <td className="py-3 px-4">
                    <div className="text-white font-medium">{b.date}</div>
                    <div className="text-[11px] text-zinc-400">{b.timeSlot}</div>
                  </td>

                  {/* Players / Duration */}
                  <td className="py-3 px-4">
                    <div className="text-white">{b.players} {b.players === 1 ? 'Player' : 'Players'}</div>
                    <div className="text-[11px] text-zinc-500">{b.hours} {b.hours === 1 ? 'Hour' : 'Hours'}</div>
                  </td>

                  {/* Amount */}
                  <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                    ₹{b.totalAmount}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                      b.status === "approved" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" :
                      b.status === "completed" ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" :
                      b.status === "cancelled" ? "bg-red-500/20 text-red-400 border border-red-500/30" :
                      b.status === "refunded" ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" :
                      "bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse"
                    }`}>
                      {b.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      
                      {/* View Invoice */}
                      <button
                        onClick={() => {
                          setSelectedBooking(b);
                          setIsInvoiceOpen(true);
                        }}
                        title="View Receipt & Invoice"
                        className="p-1.5 rounded hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Edit Reservation */}
                      <button
                        onClick={() => handleOpenEditModal(b)}
                        title="Edit Reservation Details"
                        className="p-1.5 rounded bg-white/5 hover:bg-white/15 text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {/* Approve / Complete Quick Toggle */}
                      {b.status === "pending" && (
                        <button
                          onClick={() => handleUpdateStatus(b.id || b.bookingId, "approved")}
                          title="Approve Reservation"
                          className="p-1.5 rounded bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white transition-colors cursor-pointer"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}

                      {b.status === "approved" && (
                        <button
                          onClick={() => handleUpdateStatus(b.id || b.bookingId, "completed")}
                          title="Mark Session Completed"
                          className="p-1.5 rounded bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white transition-colors cursor-pointer"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}

                      {/* Duplicate */}
                      <button
                        onClick={() => handleDuplicateBooking(b)}
                        title="Duplicate Booking"
                        className="p-1.5 rounded hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDeleteBooking(b)}
                        title="Remove Reservation"
                        className="p-1.5 rounded bg-red-950/30 hover:bg-red-900/60 text-red-400 hover:text-red-200 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500 text-xs">
                    No matching reservations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice & Printable Receipt Modal */}
      {isInvoiceOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#0F0F0F] border border-red-600/30 rounded-xl p-6 shadow-2xl relative">
            <button
              onClick={() => setIsInvoiceOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Invoice Printable View */}
            <div id="printable-receipt" className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <div className="bg-red-600 px-2.5 py-1 font-black text-lg italic text-white">PGC</div>
                  <div>
                    <h2 className="text-sm font-bold text-white uppercase tracking-wider">PRO GAMERS CAFE</h2>
                    <p className="text-[10px] text-zinc-400">Esports Gaming Lounge & Arena</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-red-500 uppercase block font-bold">Official Invoice</span>
                  <span className="text-xs font-mono text-white font-bold">#{selectedBooking.bookingId}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block">Customer Details</span>
                  <span className="font-bold text-white block">{selectedBooking.name}</span>
                  <span className="text-zinc-400 font-mono block">{selectedBooking.mobile}</span>
                  {selectedBooking.email && <span className="text-zinc-400 font-mono block">{selectedBooking.email}</span>}
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase block">Booking Specs</span>
                  <span className="font-bold text-white block">{selectedBooking.platform} Zone</span>
                  <span className="text-zinc-400 block">{selectedBooking.date}</span>
                  <span className="text-zinc-400 block">{selectedBooking.timeSlot}</span>
                </div>
              </div>

              <div className="bg-white/5 rounded p-3 text-xs space-y-2">
                <div className="flex justify-between text-zinc-300">
                  <span>Platform Rate ({selectedBooking.platform})</span>
                  <span>₹{selectedBooking.platform === "PC" ? 40 : 60} / hr</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Duration & Players</span>
                  <span>{selectedBooking.hours} hrs × {selectedBooking.players} player(s)</span>
                </div>
                <div className="flex justify-between text-zinc-300 pt-2 border-t border-white/10 font-bold text-white text-sm">
                  <span>Total Amount Paid</span>
                  <span className="text-emerald-400 font-mono">₹{selectedBooking.totalAmount}</span>
                </div>
              </div>

              {/* Status Update & Edit & Delete Buttons */}
              <div className="pt-2 flex flex-wrap gap-2 text-xs no-print">
                <button
                  onClick={() => {
                    setIsInvoiceOpen(false);
                    handleOpenEditModal(selectedBooking);
                  }}
                  className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-700 text-white font-bold transition-all shadow flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Reservation</span>
                </button>

                <button
                  onClick={() => handleUpdateStatus(selectedBooking.id || selectedBooking.bookingId, "approved")}
                  className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow cursor-pointer"
                >
                  Mark Approved
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedBooking.id || selectedBooking.bookingId, "completed")}
                  className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow cursor-pointer"
                >
                  Mark Completed
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedBooking.id || selectedBooking.bookingId, "cancelled")}
                  className="px-3 py-1.5 rounded bg-amber-950 hover:bg-amber-900 border border-amber-600 text-amber-300 font-bold transition-all shadow cursor-pointer"
                >
                  Cancel Booking
                </button>

                <button
                  onClick={() => handleDeleteBooking(selectedBooking)}
                  className="px-3 py-1.5 rounded bg-red-600/30 hover:bg-red-600 text-red-300 hover:text-white font-bold flex items-center gap-1 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Record</span>
                </button>
              </div>

              {/* Bottom Actions Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                
                {/* QR Code & Scan / Share Area */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowEnlargedQr(!showEnlargedQr)}
                    title="Click to view QR Code"
                    className="flex items-center gap-2 p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded transition-all cursor-pointer no-print"
                  >
                    <QrCode className="w-6 h-6 text-white" />
                    <span className="text-[10px] font-mono text-zinc-400 hover:text-white hidden sm:inline">
                      {showEnlargedQr ? "Close QR" : "Show QR"}
                    </span>
                  </button>

                  <button
                    onClick={() => handleShareWhatsApp(selectedBooking)}
                    title="Send WhatsApp Invoice"
                    className="px-2.5 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-400 hover:text-white text-xs font-bold rounded flex items-center gap-1.5 transition-all no-print cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    onClick={() => handleCopySummary(selectedBooking)}
                    title="Copy Invoice Text"
                    className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs font-bold rounded flex items-center gap-1.5 transition-all no-print cursor-pointer"
                  >
                    {copiedInvoice ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedInvoice ? "Copied!" : "Copy"}</span>
                  </button>
                </div>

                {/* Print Receipt Button */}
                <button
                  onClick={handlePrintReceipt}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded shadow-lg flex items-center gap-1.5 transition-all cursor-pointer no-print ml-auto"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Receipt</span>
                </button>
              </div>

              {/* Enlarged QR Code Preview */}
              {showEnlargedQr && (
                <div className="p-4 bg-zinc-950 border border-white/20 rounded-lg text-center space-y-2 mt-3 no-print">
                  <div className="inline-block p-3 bg-white rounded-lg">
                    <QrCode className="w-32 h-32 text-black" />
                  </div>
                  <p className="text-[10px] font-mono text-zinc-400">
                    Verify Booking ID: <span className="text-white font-bold">#{selectedBooking.bookingId}</span> at Arena Entry
                  </p>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* EDIT RESERVATION MODAL */}
      {isEditModalOpen && editingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0F0F0F] border border-amber-500/40 rounded-xl p-6 shadow-2xl relative">
            <button
              onClick={() => {
                setIsEditModalOpen(false);
                setEditingBooking(null);
              }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-amber-400" /> Edit Reservation (#{editingBooking.bookingId})
            </h3>

            <form onSubmit={handleSaveEditedBooking} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] text-zinc-400 uppercase mb-1">Customer Name</label>
                <input
                  type="text"
                  required
                  value={editingBooking.name}
                  onChange={(e) => setEditingBooking({ ...editingBooking, name: e.target.value })}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={editingBooking.mobile}
                    onChange={(e) => setEditingBooking({ ...editingBooking, mobile: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Platform</label>
                  <select
                    value={editingBooking.platform}
                    onChange={(e) => setEditingBooking({ ...editingBooking, platform: e.target.value as "PC" | "PS5" })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white font-bold"
                  >
                    <option value="PC">Gaming PC (240Hz)</option>
                    <option value="PS5">PlayStation 5 (4K)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-zinc-400 uppercase mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  value={editingBooking.email || ""}
                  onChange={(e) => setEditingBooking({ ...editingBooking, email: e.target.value })}
                  placeholder="gamer@gmail.com"
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Players</label>
                  <input
                    type="number"
                    min={1}
                    value={editingBooking.players}
                    onChange={(e) => setEditingBooking({ ...editingBooking, players: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Hours</label>
                  <input
                    type="number"
                    min={1}
                    value={editingBooking.hours}
                    onChange={(e) => setEditingBooking({ ...editingBooking, hours: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Total Amount (₹)</label>
                  <input
                    type="number"
                    value={editingBooking.totalAmount}
                    onChange={(e) => setEditingBooking({ ...editingBooking, totalAmount: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-emerald-400 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={editingBooking.date}
                    onChange={(e) => setEditingBooking({ ...editingBooking, date: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Time Slot</label>
                  <select
                    value={editingBooking.timeSlot}
                    onChange={(e) => setEditingBooking({ ...editingBooking, timeSlot: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                  >
                    {DEFAULT_TIME_SLOTS.map(slot => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                    {!DEFAULT_TIME_SLOTS.includes(editingBooking.timeSlot) && (
                      <option value={editingBooking.timeSlot}>{editingBooking.timeSlot}</option>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Reservation Status</label>
                  <select
                    value={editingBooking.status}
                    onChange={(e) => setEditingBooking({ ...editingBooking, status: e.target.value as Booking["status"] })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white font-bold"
                  >
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Payment Method</label>
                  <select
                    value={editingBooking.paymentMethod || "Cash"}
                    onChange={(e) => setEditingBooking({ ...editingBooking, paymentMethod: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI / GPay</option>
                    <option value="Card">Credit / Debit Card</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="submit"
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 rounded uppercase tracking-wider shadow transition-all cursor-pointer"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingBooking(null);
                  }}
                  className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold rounded cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Walk-in / Reservation Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0F0F0F] border border-red-600/30 rounded-xl p-6 shadow-2xl relative">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-red-500" /> Add New Reservation / Walk-In
            </h3>

            <form onSubmit={handleCreateWalkin} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] text-zinc-400 uppercase mb-1">Customer Name</label>
                <input
                  type="text"
                  required
                  value={newBooking.name}
                  onChange={(e) => setNewBooking({ ...newBooking, name: e.target.value })}
                  placeholder="Gamer Name"
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Mobile</label>
                  <input
                    type="text"
                    required
                    value={newBooking.mobile}
                    onChange={(e) => setNewBooking({ ...newBooking, mobile: e.target.value })}
                    placeholder="9876543210"
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Platform</label>
                  <select
                    value={newBooking.platform}
                    onChange={(e) => setNewBooking({ ...newBooking, platform: e.target.value as "PC" | "PS5" })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                  >
                    <option value="PC">Gaming PC (₹40/hr)</option>
                    <option value="PS5">PlayStation 5 (₹60/hr)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Players</label>
                  <input
                    type="number"
                    min={1}
                    value={newBooking.players}
                    onChange={(e) => setNewBooking({ ...newBooking, players: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Hours</label>
                  <input
                    type="number"
                    min={1}
                    value={newBooking.hours}
                    onChange={(e) => setNewBooking({ ...newBooking, hours: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Total (₹)</label>
                  <input
                    type="number"
                    value={newBooking.totalAmount}
                    onChange={(e) => setNewBooking({ ...newBooking, totalAmount: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Date</label>
                  <input
                    type="date"
                    value={newBooking.date}
                    onChange={(e) => setNewBooking({ ...newBooking, date: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase mb-1">Time Slot</label>
                  <select
                    value={newBooking.timeSlot}
                    onChange={(e) => setNewBooking({ ...newBooking, timeSlot: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded px-3 py-2 text-white"
                  >
                    {DEFAULT_TIME_SLOTS.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-3 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded uppercase tracking-wider shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-all cursor-pointer"
              >
                Create Reservation
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
