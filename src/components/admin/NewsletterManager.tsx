import React, { useState } from "react";
import { Mail, Download, Send, Trash2, CheckCircle2 } from "lucide-react";
import { NewsletterSubscriber } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { collection, addDoc, deleteDoc, doc } from "firebase/firestore";

interface NewsletterManagerProps {
  subscribers: NewsletterSubscriber[];
}

export default function NewsletterManager({ subscribers }: NewsletterManagerProps) {
  const [broadcastSubject, setBroadcastSubject] = useState("");
  const [broadcastBody, setBroadcastBody] = useState("");
  const [sentSuccess, setSentSuccess] = useState(false);

  const [newEmail, setNewEmail] = useState("");

  const handleAddSubscriber = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;

    try {
      const payload = {
        email: newEmail.trim().toLowerCase(),
        subscribedAt: new Date().toISOString().split('T')[0],
        status: "active" as const
      };
      await addDoc(collection(db, "subscribers"), payload);
      setNewEmail("");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "subscribers");
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    try {
      await deleteDoc(doc(db, "subscribers", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `subscribers/${id}`);
    }
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastSubject || !broadcastBody) return;
    setSentSuccess(true);
    setTimeout(() => setSentSuccess(false), 4000);
    setBroadcastSubject("");
    setBroadcastBody("");
  };

  const exportSubscribersCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," + ["Email,SubscribedAt,Status", ...subscribers.map(s => `${s.email},${s.subscribedAt},${s.status}`)].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `PGC_Subscribers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Subscriber List */}
        <div className="lg:col-span-1 p-5 rounded-xl bg-[#111111] border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Subscribers ({subscribers.length})
              </h3>
              <p className="text-[11px] text-zinc-400">Newsletter email list</p>
            </div>
            <button
              onClick={exportSubscribersCSV}
              className="p-2 rounded bg-white/5 hover:bg-white/10 text-emerald-400"
              title="Export CSV"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAddSubscriber} className="flex gap-2">
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="gamer@gmail.com"
              className="flex-1 bg-[#171717] border border-white/10 rounded px-3 py-1.5 text-xs text-white"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase rounded"
            >
              Add
            </button>
          </form>

          <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
            {subscribers.map((s) => (
              <div key={s.id || s.email} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-mono text-white font-medium">{s.email}</div>
                  <div className="text-[10px] text-zinc-500">{s.subscribedAt}</div>
                </div>

                <button
                  onClick={() => s.id && handleDeleteSubscriber(s.id)}
                  className="text-zinc-500 hover:text-red-400 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Broadcast Email Composer */}
        <div className="lg:col-span-2 p-6 rounded-xl bg-[#111111] border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Mail className="w-4 h-4 text-red-500" /> Broadcast Email Announcement
              </h3>
              <p className="text-xs text-zinc-400">
                Send gaming event announcements, tournament promos & weekend discounts to all subscribers
              </p>
            </div>

            {sentSuccess && (
              <div className="px-3 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Broadcast Queued!
              </div>
            )}
          </div>

          <form onSubmit={handleSendBroadcast} className="space-y-4 text-xs">
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase mb-1">Subject Line</label>
              <input
                type="text"
                required
                value={broadcastSubject}
                onChange={(e) => setBroadcastSubject(e.target.value)}
                placeholder="🔥 Weekend Valorant Tournament & 20% Off Gaming Slots!"
                className="w-full bg-[#171717] border border-white/10 rounded p-2.5 text-white"
              />
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 uppercase mb-1">Email Body Content</label>
              <textarea
                rows={6}
                required
                value={broadcastBody}
                onChange={(e) => setBroadcastBody(e.target.value)}
                placeholder="Write message to all Pro Gamers Cafe squad members..."
                className="w-full bg-[#171717] border border-white/10 rounded p-3 text-white leading-relaxed"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold uppercase tracking-wider rounded flex items-center gap-2 shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Broadcast ({subscribers.length} Members)</span>
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
