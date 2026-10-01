import React, { useState } from "react";
import { MessageSquare, Mail, Phone, Calendar, CheckCircle2, Archive, Trash2, Send, Eye, X, RotateCcw } from "lucide-react";
import { ContactMessage } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { doc, updateDoc, deleteDoc, collection, getDocs } from "firebase/firestore";

interface ContactMessagesProps {
  messages: ContactMessage[];
}

export default function ContactMessages({ messages }: ContactMessagesProps) {
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = messages.filter(m => statusFilter === "all" || m.status === statusFilter);

  const handleUpdateStatus = async (msgId: string, newStatus: ContactMessage["status"]) => {
    try {
      await updateDoc(doc(db, "messages", msgId), { status: newStatus });
      if (selectedMessage && selectedMessage.id === msgId) {
        setSelectedMessage({ ...selectedMessage, status: newStatus });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `messages/${msgId}`);
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!window.confirm("Delete this inquiry message permanently?")) return;
    try {
      await deleteDoc(doc(db, "messages", msgId));
      if (selectedMessage?.id === msgId) setSelectedMessage(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `messages/${msgId}`);
    }
  };

  const handleResetInquiries = async () => {
    if (!window.confirm("Are you sure you want to RESET all customer inquiries? This will clear all messages in the inbox.")) return;
    try {
      const snap = await getDocs(collection(db, "messages"));
      const deletePromises = snap.docs.map((d) => deleteDoc(doc(db, "messages", d.id)));
      await Promise.all(deletePromises);
      setSelectedMessage(null);
      alert("All customer inquiries have been reset!");
    } catch (error) {
      console.error("Error resetting inquiries:", error);
      alert("Failed to reset customer inquiries.");
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMessage) return;
    window.open(`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}&body=${encodeURIComponent(replyText)}`);
    if (selectedMessage.id) handleUpdateStatus(selectedMessage.id, "replied");
    setReplyText("");
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Filter */}
      <div className="p-4 rounded-xl bg-[#111111] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-red-500" /> Customer Inquiries Inbox ({messages.length})
          </h3>
          <p className="text-xs text-zinc-400">
            Messages submitted via the contact form on the website
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetInquiries}
            className="px-3 py-1.5 rounded bg-red-950/40 hover:bg-red-900/60 border border-red-600/40 text-xs font-semibold text-red-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Reset customer inquiries inbox"
          >
            <RotateCcw className="w-3.5 h-3.5 text-red-500" />
            <span>Reset Inquiries</span>
          </button>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#171717] border border-white/10 rounded px-3 py-1.5 text-xs text-zinc-300"
          >
            <option value="all">All Messages</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
          </select>
        </div>
      </div>

      {/* Messages Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Message List */}
        <div className="lg:col-span-1 rounded-xl bg-[#111111] border border-white/10 divide-y divide-white/5 overflow-hidden max-h-[600px] overflow-y-auto">
          {filtered.map((msg) => (
            <div
              key={msg.id || msg.email + msg.date}
              onClick={() => {
                setSelectedMessage(msg);
                if (msg.status === "unread" && msg.id) handleUpdateStatus(msg.id, "read");
              }}
              className={`p-4 cursor-pointer transition-colors text-xs space-y-1 ${
                selectedMessage?.id === msg.id ? "bg-red-950/30 border-l-2 border-red-500" : "hover:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white truncate max-w-[150px]">{msg.name}</span>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                  msg.status === "unread" ? "bg-red-600 text-white" : "bg-zinc-800 text-zinc-400"
                }`}>
                  {msg.status}
                </span>
              </div>

              <div className="text-zinc-300 font-medium truncate">{msg.subject}</div>
              <div className="text-[10px] text-zinc-500 line-clamp-1">{msg.message}</div>
              <div className="text-[9px] text-zinc-600 font-mono text-right">{msg.date}</div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="p-8 text-center text-xs text-zinc-500">
              No messages found.
            </div>
          )}
        </div>

        {/* Message Reader Detail View */}
        <div className="lg:col-span-2 rounded-xl bg-[#111111] border border-white/10 p-6 space-y-6">
          {selectedMessage ? (
            <div className="space-y-6">
              
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-base font-bold text-white">{selectedMessage.subject}</h2>
                  <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                    <span className="text-white font-medium">{selectedMessage.name}</span>
                    <span>•</span>
                    <span className="font-mono">{selectedMessage.email}</span>
                    <span>•</span>
                    <span className="font-mono">{selectedMessage.phone}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => selectedMessage.id && handleDeleteMessage(selectedMessage.id)}
                    className="p-2 rounded bg-red-950/40 hover:bg-red-900 text-red-300"
                    title="Delete Message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#171717] border border-white/10 text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap">
                {selectedMessage.message}
              </div>

              {/* Reply Form */}
              <form onSubmit={handleSendReply} className="space-y-3">
                <label className="block text-xs font-bold text-white uppercase">Quick Reply Email</label>
                <textarea
                  rows={4}
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your official response here..."
                  className="w-full bg-[#171717] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-red-500"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded flex items-center gap-2 shadow-[0_0_15px_rgba(220,38,38,0.3)]"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Reply via Mail</span>
                  </button>
                </div>
              </form>

            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center text-zinc-500 text-xs">
              <Mail className="w-8 h-8 mb-2 opacity-40 text-red-500" />
              <span>Select an inquiry from the inbox to read and respond.</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
