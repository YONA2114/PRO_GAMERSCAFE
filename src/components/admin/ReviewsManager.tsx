import React, { useState } from "react";
import { Star, CheckCircle, XCircle, Plus, Trash2, ShieldCheck, User } from "lucide-react";
import { Review } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { collection, addDoc, deleteDoc, doc, updateDoc } from "firebase/firestore";

interface ReviewsManagerProps {
  reviews: Review[];
}

export default function ReviewsManager({ reviews }: ReviewsManagerProps) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        rating: Number(rating),
        comment: comment.trim(),
        date: "Just now",
        avatar: `https://i.pravatar.cc/150?u=${encodeURIComponent(name)}`,
        status: "approved" as const,
        verified: true
      };

      await addDoc(collection(db, "reviews"), payload);
      setName("");
      setComment("");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "reviews");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleApprove = async (reviewId: string, currentStatus?: string) => {
    const nextStatus = currentStatus === "approved" ? "pending" : "approved";
    try {
      await updateDoc(doc(db, "reviews", reviewId), { status: nextStatus });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reviews/${reviewId}`);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!window.confirm("Delete this review permanently?")) return;
    try {
      await deleteDoc(doc(db, "reviews", reviewId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Create Testimonial Form */}
      <div className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> Customer Testimonials & Google Reviews ({reviews.length})
          </h3>
          <p className="text-xs text-zinc-400">
            Approved reviews display on the homepage testimonials section
          </p>
        </div>

        <form onSubmit={handleAddReview} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Gamer / Customer Name"
            className="bg-[#171717] border border-white/10 rounded px-3 py-2 text-white placeholder-zinc-500"
          />

          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="bg-[#171717] border border-white/10 rounded px-3 py-2 text-white"
          >
            <option value={5}>5 Stars ★★★★★</option>
            <option value={4}>4 Stars ★★★★☆</option>
            <option value={3}>3 Stars ★★★☆☆</option>
          </select>

          <input
            type="text"
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Review feedback comment..."
            className="bg-[#171717] border border-white/10 rounded px-3 py-2 text-white placeholder-zinc-500"
          />

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold uppercase tracking-wider rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Review</span>
          </button>
        </form>
      </div>

      {/* Reviews List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reviews.map((r) => (
          <div
            key={r.id || r.name}
            className="p-4 rounded-xl bg-[#111111] border border-white/10 text-xs flex flex-col justify-between gap-3 shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={r.avatar || "https://i.pravatar.cc/150"}
                  alt={r.name}
                  className="w-9 h-9 rounded-full object-cover border border-white/10"
                />
                <div>
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <span>{r.name}</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                  </div>
                  <div className="flex items-center text-amber-400 gap-0.5 mt-0.5">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400" />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => r.id && handleToggleApprove(r.id, r.status)}
                  className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                    r.status === "approved" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                  }`}
                >
                  {r.status === "approved" ? "Approved" : "Pending"}
                </button>

                <button
                  onClick={() => r.id && handleDeleteReview(r.id)}
                  className="text-zinc-500 hover:text-red-400 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-zinc-300 italic">"{r.comment}"</p>

            <div className="text-[10px] text-zinc-500 font-mono text-right">
              {r.date}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
