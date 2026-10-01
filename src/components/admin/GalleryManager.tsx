import React, { useState, useRef } from "react";
import { Image as ImageIcon, Plus, Trash2, Edit3, Upload, Link as LinkIcon, Check, X, AlertCircle, Save } from "lucide-react";
import { GalleryItem } from "../../types";
import { db, handleFirestoreError, OperationType } from "../../firebase";
import { collection, addDoc, deleteDoc, doc, updateDoc, getDocs } from "firebase/firestore";

interface GalleryManagerProps {
  gallery: GalleryItem[];
}

export default function GalleryManager({ gallery }: GalleryManagerProps) {
  // New photo form state
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Gaming PCs");
  const [newUrl, setNewUrl] = useState("");
  const [inputMode, setInputMode] = useState<"upload" | "url">("upload");
  const [saving, setSaving] = useState(false);
  const [previewName, setPreviewName] = useState<string | null>(null);

  // Edit photo modal state
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("Gaming PCs");
  const [editUrl, setEditUrl] = useState("");
  const [editInputMode, setEditInputMode] = useState<"upload" | "url">("url");
  const [editPreviewName, setEditPreviewName] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete photo modal state
  const [deletingItem, setDeletingItem] = useState<GalleryItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Status notification
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const editFileInputRef = useRef<HTMLInputElement | null>(null);

  const categories = ["Gaming PCs", "PS5 Zone", "Lounge", "Events & Tournaments", "Snack Bar"];

  const showNotification = (type: "success" | "error", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEditMode = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showNotification("error", "Image file size should be less than 10MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        if (isEditMode) {
          setEditPreviewName(file.name);
          setEditUrl(event.target.result as string);
        } else {
          setPreviewName(file.name);
          setNewUrl(event.target.result as string);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim()) {
      showNotification("error", "Please upload a photo file or enter an image URL link first.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: newTitle.trim() || "Pro Gamers Lounge",
        category: newCategory,
        url: newUrl.trim()
      };

      await addDoc(collection(db, "gallery"), payload);
      setNewTitle("");
      setNewUrl("");
      setPreviewName(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      showNotification("success", "New photo added to website gallery!");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "gallery");
      showNotification("error", "Failed to add photo. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (item: GalleryItem) => {
    setEditingItem(item);
    setEditTitle(item.title || "");
    setEditCategory(item.category || "Gaming PCs");
    setEditUrl(item.url || "");
    setEditInputMode("url");
    setEditPreviewName(null);
  };

  const handleUpdatePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.id) return;
    if (!editUrl.trim()) {
      showNotification("error", "Please provide an image file or URL.");
      return;
    }

    setIsUpdating(true);
    try {
      const docRef = doc(db, "gallery", editingItem.id);
      await updateDoc(docRef, {
        title: editTitle.trim() || "Pro Gamers Setup",
        category: editCategory,
        url: editUrl.trim()
      });

      showNotification("success", "Gallery photo updated successfully!");
      setEditingItem(null);
    } catch (error) {
      console.error("Error updating gallery photo:", error);
      handleFirestoreError(error, OperationType.UPDATE, `gallery/${editingItem.id}`);
      showNotification("error", "Failed to update photo.");
    } finally {
      setIsUpdating(false);
    }
  };

  const requestDeletePhoto = (item: GalleryItem) => {
    setDeletingItem(item);
  };

  const executeDeletePhoto = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    const item = deletingItem;

    try {
      if (item.id) {
        await deleteDoc(doc(db, "gallery", item.id));
      }

      // Clean up any duplicates matching url or title
      const snap = await getDocs(collection(db, "gallery"));
      for (const d of snap.docs) {
        const data = d.data();
        if (data.title === item.title || data.url === item.url) {
          await deleteDoc(doc(db, "gallery", d.id));
        }
      }

      if (editingItem?.id === item.id || editingItem?.url === item.url) {
        setEditingItem(null);
      }
      setDeletingItem(null);
      showNotification("success", `Deleted photo "${item.title}".`);
    } catch (error) {
      console.error("Error removing gallery photo:", error);
      handleFirestoreError(error, OperationType.DELETE, `gallery/${item.id || 'photo'}`);
      showNotification("error", "Failed to delete photo. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Notification Toast */}
      {statusMsg && (
        <div className={`p-4 rounded-xl flex items-center gap-3 border text-xs font-bold ${
          statusMsg.type === "success" 
            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
            : "bg-red-500/10 border-red-500/30 text-red-400"
        }`}>
          {statusMsg.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Upload/Add Photo Card */}
      <div className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-purple-400" /> Lounge Gallery Manager ({gallery.length} Photos)
            </h3>
            <p className="text-xs text-zinc-400">
              Upload local photos or paste image links to publish directly to the website gallery.
            </p>
          </div>

          {/* Upload Mode Selector */}
          <div className="flex items-center bg-[#171717] p-1 rounded border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => setInputMode("upload")}
              className={`px-3 py-1.5 rounded font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                inputMode === "upload"
                  ? "bg-purple-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Upload className="w-3.5 h-3.5" /> Upload File
            </button>
            <button
              type="button"
              onClick={() => setInputMode("url")}
              className={`px-3 py-1.5 rounded font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                inputMode === "url"
                  ? "bg-purple-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" /> Image URL Link
            </button>
          </div>
        </div>

        <form onSubmit={handleAddPhoto} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                Photo Title / Caption
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. High-Spec PC Lounge 1"
                className="w-full bg-[#171717] border border-white/10 rounded px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-[#171717] border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-purple-500"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* File Upload OR URL Link Option */}
          {inputMode === "upload" ? (
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                Upload Photo File (JPG, PNG, WEBP)
              </label>
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, false)}
                  className="hidden"
                  id="gallery-file-input"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-auto px-4 py-3 rounded bg-[#1f1a2e] hover:bg-[#2a223f] border border-purple-500/40 text-purple-300 font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-purple-400" />
                  <span>{previewName ? "Change Selected File" : "Choose Photo File from Device"}</span>
                </button>

                {previewName && (
                  <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 rounded text-emerald-400 font-mono text-[11px] truncate">
                    <Check className="w-4 h-4 shrink-0" />
                    <span className="truncate">{previewName}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                Image Web Link URL
              </label>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://images.unsplash.com/... or direct image link"
                className="w-full bg-[#171717] border border-white/10 rounded px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>
          )}

          {/* Photo Preview Thumbnail if URL/File exists */}
          {newUrl && (
            <div className="p-3 bg-[#171717] rounded-lg border border-white/10 flex items-center gap-4">
              <div className="w-20 h-16 rounded overflow-hidden bg-black border border-white/10 shrink-0">
                <img src={newUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Image Ready to Publish
                </span>
                <p className="text-[11px] text-zinc-400">
                  Click 'Publish Photo' below to make this image live on the website gallery.
                </p>
              </div>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving || !newUrl}
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(147,51,234,0.3)] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? "Publishing..." : "Publish Photo to Gallery"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Gallery Grid */}
      {gallery.length === 0 ? (
        <div className="p-12 text-center bg-[#111111] rounded-xl border border-white/10 text-zinc-500 space-y-2">
          <ImageIcon className="w-8 h-8 mx-auto text-zinc-600" />
          <p className="text-sm font-bold text-zinc-400">No photos in gallery</p>
          <p className="text-xs">Upload a new photo file or link above to add images.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {gallery.map((item) => (
            <div
              key={item.id || item.url}
              className="group relative rounded-xl bg-[#111111] border border-white/10 overflow-hidden text-xs flex flex-col justify-between hover:border-purple-500/40 transition-all shadow-lg"
            >
              <div className="h-44 relative overflow-hidden bg-zinc-900">
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-black/80 text-purple-400 border border-purple-500/30 backdrop-blur-sm">
                  {item.category}
                </span>

                {/* Edit & Delete Action Buttons */}
                <div className="absolute top-2 right-2 flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-1.5 rounded bg-black/80 hover:bg-purple-600 text-white transition-colors cursor-pointer"
                    title="Edit Photo details or image"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => requestDeletePhoto(item)}
                    className="p-1.5 rounded bg-black/80 hover:bg-red-600 text-white transition-colors cursor-pointer"
                    title="Delete Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-3 flex items-center justify-between gap-2 border-t border-white/5">
                <div className="font-bold text-white truncate">{item.title}</div>
                <button
                  onClick={() => openEditModal(item)}
                  className="text-[10px] text-purple-400 hover:text-purple-300 font-bold uppercase tracking-wider shrink-0 cursor-pointer"
                >
                  Edit / Change
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Photo Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#111111] border border-purple-500/30 rounded-2xl p-6 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Edit Gallery Photo
                </h3>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1 rounded text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePhoto} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                  Photo Title / Caption
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-[#171717] border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                  Category
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full bg-[#171717] border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Edit Image Source */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[10px] text-zinc-400 uppercase font-bold">
                    Photo Source
                  </label>
                  <div className="flex items-center gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setEditInputMode("upload")}
                      className={`font-bold ${editInputMode === "upload" ? "text-purple-400" : "text-zinc-500"}`}
                    >
                      Upload File
                    </button>
                    <span className="text-zinc-600">|</span>
                    <button
                      type="button"
                      onClick={() => setEditInputMode("url")}
                      className={`font-bold ${editInputMode === "url" ? "text-purple-400" : "text-zinc-500"}`}
                    >
                      URL Link
                    </button>
                  </div>
                </div>

                {editInputMode === "upload" ? (
                  <div className="space-y-2">
                    <input
                      type="file"
                      ref={editFileInputRef}
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, true)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => editFileInputRef.current?.click()}
                      className="w-full py-2.5 rounded bg-[#1f1a2e] hover:bg-[#2a223f] border border-purple-500/40 text-purple-300 font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-purple-400" />
                      <span>{editPreviewName ? "Change Uploaded File" : "Choose New Photo File"}</span>
                    </button>
                    {editPreviewName && (
                      <p className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                        <Check className="w-3 h-3" /> {editPreviewName}
                      </p>
                    )}
                  </div>
                ) : (
                  <input
                    type="url"
                    value={editUrl}
                    onChange={(e) => setEditUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-[#171717] border border-white/10 rounded px-3 py-2 text-white font-mono focus:outline-none focus:border-purple-500"
                  />
                )}
              </div>

              {/* Image Preview */}
              {editUrl && (
                <div className="h-32 rounded-lg overflow-hidden border border-white/10 bg-black relative">
                  <img src={editUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => requestDeletePhoto(editingItem)}
                  className="px-4 py-2 bg-red-600/20 hover:bg-red-600 border border-red-500/40 text-red-300 hover:text-white font-bold rounded flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Photo</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="px-4 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdating}
                    className="px-5 py-2 rounded bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(147,51,234,0.3)]"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isUpdating ? "Saving..." : "Save Changes"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Photo Confirmation Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#111111] border border-red-500/40 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3 text-red-500">
              <div className="p-2.5 rounded-full bg-red-500/10 border border-red-500/20">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider">
                  Delete Gallery Photo?
                </h3>
                <p className="text-xs text-zinc-400">
                  This action will permanently remove the photo from the website.
                </p>
              </div>
            </div>

            {deletingItem.url && (
              <div className="h-32 rounded-lg overflow-hidden border border-white/10 bg-black relative">
                <img src={deletingItem.url} alt={deletingItem.title} className="w-full h-full object-cover" />
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-black/80 text-white">
                  {deletingItem.title}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingItem(null)}
                className="px-4 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={executeDeletePhoto}
                className="px-5 py-2 rounded bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(220,38,38,0.4)]"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isDeleting ? "Deleting..." : "Yes, Delete Photo"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

