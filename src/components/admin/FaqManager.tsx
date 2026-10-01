import React, { useState } from "react";
import { HelpCircle, Plus, Trash2, Edit2, CheckCircle } from "lucide-react";
import { FAQItem } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { collection, addDoc, deleteDoc } from "firebase/firestore";

interface FaqManagerProps {
  faqs: FAQItem[];
}

export default function FaqManager({ faqs }: FaqManagerProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("General");
  const [saving, setSaving] = useState(false);

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;

    setSaving(true);
    try {
      const payload = {
        question: question.trim(),
        answer: answer.trim(),
        category,
        order: faqs.length + 1
      };

      await addDoc(collection(db, "faq"), payload);
      setQuestion("");
      setAnswer("");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "faq");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFaq = async (faqId: string) => {
    if (!window.confirm("Delete this FAQ item?")) return;
    try {
      await deleteDoc(doc(db, "faq", faqId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `faq/${faqId}`);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Create FAQ */}
      <div className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-cyan-400" /> Website Frequently Asked Questions ({faqs.length})
          </h3>
          <p className="text-xs text-zinc-400">
            FAQs managed here display in real-time on the main website FAQ accordion.
          </p>
        </div>

        <form onSubmit={handleAddFaq} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Question (e.g. Can I bring my own gaming mouse?)"
              className="sm:col-span-2 bg-[#171717] border border-white/10 rounded px-3 py-2 text-white placeholder-zinc-500"
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-[#171717] border border-white/10 rounded px-3 py-2 text-white"
            >
              <option value="General">General Questions</option>
              <option value="Booking & Pricing">Booking & Pricing</option>
              <option value="Hardware Specs">Hardware Specs</option>
              <option value="Food & Lounge">Food & Lounge</option>
            </select>
          </div>

          <textarea
            rows={2}
            required
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Detailed Answer..."
            className="w-full bg-[#171717] border border-white/10 rounded p-3 text-white placeholder-zinc-500"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold uppercase tracking-wider rounded flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add FAQ</span>
            </button>
          </div>
        </form>
      </div>

      {/* FAQ Accordion List */}
      <div className="space-y-3">
        {faqs.map((f) => (
          <div
            key={f.id || f.question}
            className="p-4 rounded-xl bg-[#111111] border border-white/10 text-xs flex items-start justify-between gap-4"
          >
            <div className="space-y-1">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                {f.category || "General"}
              </span>
              <h4 className="font-bold text-white text-sm pt-1">{f.question}</h4>
              <p className="text-zinc-400">{f.answer}</p>
            </div>

            <button
              onClick={() => f.id && handleDeleteFaq(f.id)}
              className="text-zinc-500 hover:text-red-400 p-1 shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}
import { doc } from "firebase/firestore";
