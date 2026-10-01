import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Calendar, 
  Clock, 
  DollarSign, 
  Monitor, 
  Image as ImageIcon, 
  Star, 
  MessageSquare, 
  HelpCircle, 
  Globe, 
  Mail, 
  BarChart3, 
  Zap, 
  FileText, 
  Shield, 
  Sliders, 
  LogOut, 
  X, 
  Bell, 
  Search, 
  ChevronRight, 
  UserCheck, 
  Sparkles,
  ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Booking, CafeConfig, Game, GalleryItem, Review, FAQItem, ContactMessage, NewsletterSubscriber, AuditLog } from "../../types";

import DashboardOverview from "./DashboardOverview";
import BookingManager from "./BookingManager";
import SlotManager from "./SlotManager";
import PricingManager from "./PricingManager";
import HardwareManager from "./HardwareManager";
import GalleryManager from "./GalleryManager";
import ReviewsManager from "./ReviewsManager";
import ContactMessages from "./ContactMessages";
import FaqManager from "./FaqManager";
import WebsiteContentManager from "./WebsiteContentManager";
import NewsletterManager from "./NewsletterManager";
import AnalyticsGA4 from "./AnalyticsGA4";
import IntegrationsManager from "./IntegrationsManager";
import ReportsManager from "./ReportsManager";
import BackupAuditLogs from "./BackupAuditLogs";
import SystemSettings from "./SystemSettings";

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  adminEmail: string;
  config: CafeConfig;
  bookings: Booking[];
  games: Game[];
  gallery: GalleryItem[];
  reviews: Review[];
  messages: ContactMessage[];
  faqs: FAQItem[];
  subscribers: NewsletterSubscriber[];
}

export default function AdminDashboard({
  isOpen,
  onClose,
  adminEmail,
  config,
  bookings,
  games,
  gallery,
  reviews,
  messages,
  faqs,
  subscribers
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchCmd, setSearchCmd] = useState("");
  const [isCmdPaletteOpen, setIsCmdPaletteOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Simulated audit logs
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    { adminEmail, action: "Logged In", details: "Super Admin authenticated", timestamp: "Just now" },
    { adminEmail: "admin@progamerscafe.com", action: "Price Update", details: "PC hourly rate set to ₹40", timestamp: "10 mins ago" },
    { adminEmail: "admin@progamerscafe.com", action: "Booking Status", details: "Approved booking #PGC-84291", timestamp: "1 hour ago" }
  ]);

  if (!isOpen) return null;

  const handleTriggerBackup = () => {
    const data = { config, bookings, games, gallery, reviews, messages, faqs, subscribers, auditLogs };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `PGC_Database_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard, badge: null },
    { id: "slots", label: "Slot & Capacity", icon: Clock, badge: null },
    { id: "pricing", label: "Pricing & Promo", icon: DollarSign, badge: null },
    { id: "hardware", label: "Gaming Rigs & PS5", icon: Monitor, badge: null },
    { id: "gallery", label: "Gallery Photos", icon: ImageIcon, badge: null },
    { id: "reviews", label: "Reviews & Ratings", icon: Star, badge: reviews.filter(r => r.status === "pending").length },
    { id: "messages", label: "Inquiries Inbox", icon: MessageSquare, badge: messages.filter(m => m.status === "unread").length },
    { id: "faq", label: "Website FAQs", icon: HelpCircle, badge: null },
    { id: "cms", label: "Website CMS", icon: Globe, badge: null },
    { id: "newsletter", label: "Newsletter", icon: Mail, badge: null },
    { id: "analytics", label: "GA4 Analytics", icon: BarChart3, badge: "Live" },
    { id: "integrations", label: "Google Ecosystem", icon: Zap, badge: null },
    { id: "reports", label: "Executive Reports", icon: FileText, badge: null },
    { id: "audit", label: "Audit & Backup", icon: Shield, badge: null },
    { id: "settings", label: "System Config", icon: Sliders, badge: null },
  ];

  const filteredNavForCmd = navItems.filter(item => 
    item.label.toLowerCase().includes(searchCmd.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0A0A] text-zinc-100 flex flex-col overflow-hidden font-sans">
      
      {/* Header Bar */}
      <header className="h-16 border-b border-white/10 bg-[#0F0F0F] px-4 sm:px-6 flex items-center justify-between shrink-0">
        
        {/* Brand & Back Button */}
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors flex items-center gap-2 text-xs font-bold"
            title="Return to Main Public Website"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Exit Dashboard</span>
          </button>

          <div className="h-5 w-px bg-white/10 hidden sm:block" />

          <div className="flex items-center gap-2">
            <div className="bg-red-600 px-2.5 py-1 font-black text-sm italic tracking-tight text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]">
              PGC
            </div>
            <span className="font-bold tracking-widest text-xs uppercase text-white hidden md:inline">
              Pro Gamers Admin Dashboard
            </span>
          </div>
        </div>

        {/* Command Search Shortcut & Quick Actions */}
        <div className="flex items-center gap-3">
          
          {/* Quick Search Trigger */}
          <button
            onClick={() => setIsCmdPaletteOpen(true)}
            className="hidden md:flex items-center gap-2 bg-[#171717] border border-white/10 hover:border-red-500/40 rounded-lg px-3 py-1.5 text-xs text-zinc-400 hover:text-white transition-all w-64 justify-between"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-zinc-500" />
              <span>Search modules...</span>
            </div>
            <kbd className="bg-white/10 text-[10px] px-1.5 py-0.5 rounded font-mono text-zinc-400">⌘K</kbd>
          </button>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 relative"
            >
              <Bell className="w-4 h-4" />
              {messages.filter(m => m.status === "unread").length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-600 animate-pulse" />
              )}
            </button>

            {/* Notification Dropdown */}
            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#121212] border border-white/10 p-4 shadow-2xl z-50 space-y-3 text-xs">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="font-bold text-white uppercase text-[10px] tracking-wider">System Notifications</span>
                  <span className="text-[10px] text-zinc-500 font-mono">Live Sync</span>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {messages.filter(m => m.status === "unread").slice(0, 3).map(m => (
                    <div key={m.id} className="p-2 rounded bg-red-950/20 border border-red-500/20">
                      <div className="font-bold text-white">{m.name} sent inquiry</div>
                      <div className="text-[10px] text-zinc-400 truncate">{m.subject}</div>
                    </div>
                  ))}

                  {bookings.filter(b => b.status === "pending").slice(0, 3).map(b => (
                    <div key={b.id} className="p-2 rounded bg-amber-950/20 border border-amber-500/20">
                      <div className="font-bold text-amber-400">New Booking Pending</div>
                      <div className="text-[10px] text-zinc-400">{b.name} • #{b.bookingId}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Admin User Badge */}
          <div className="flex items-center gap-2 bg-[#171717] border border-white/10 rounded-lg px-3 py-1.5 text-xs">
            <UserCheck className="w-3.5 h-3.5 text-red-500" />
            <span className="font-mono text-zinc-300 hidden sm:inline">{adminEmail}</span>
          </div>

          {/* Logout */}
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-red-600/20 hover:bg-red-600 border border-red-500/30 text-red-400 hover:text-white transition-all"
            title="Sign Out of Admin Portal"
          >
            <LogOut className="w-4 h-4" />
          </button>

        </div>

      </header>

      {/* Main Dashboard Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar Navigation */}
        <aside className="w-64 border-r border-white/10 bg-[#0F0F0F] p-4 flex flex-col justify-between shrink-0 overflow-y-auto hidden md:flex">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 px-3 pb-2 block">
              Enterprise Modules
            </span>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                    isActive 
                      ? "bg-red-600 text-white font-bold shadow-[0_0_15px_rgba(220,38,38,0.4)]" 
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-zinc-400"}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== null && item.badge !== 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? "bg-white text-red-600" : "bg-red-600/30 text-red-400"
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Database Backup Action */}
          <div className="pt-4 border-t border-white/10">
            <button
              onClick={handleTriggerBackup}
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/10 p-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>Snapshot JSON Backup</span>
            </button>
          </div>
        </aside>

        {/* Mobile Horizontal Module Switcher */}
        <div className="md:hidden border-b border-white/10 bg-[#0F0F0F] p-2 flex overflow-x-auto gap-2 shrink-0">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded text-xs whitespace-nowrap font-bold uppercase transition-all ${
                activeTab === item.id ? "bg-red-600 text-white" : "bg-white/5 text-zinc-400"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <main className="flex-1 bg-[#0A0A0A] p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {activeTab === "overview" && (
            <DashboardOverview 
              bookings={bookings} 
              messages={messages} 
              totalPCs={config.totalPCs || 7} 
              totalPS5s={config.totalPS5s || 2} 
              pcPrice={config.pcPrice || 40} 
              ps5Price={config.ps5Price || 60} 
              onNavigateTab={setActiveTab} 
            />
          )}

          {activeTab === "slots" && <SlotManager config={config} bookings={bookings} />}
          {activeTab === "pricing" && <PricingManager config={config} />}
          {activeTab === "hardware" && <HardwareManager totalPCs={config.totalPCs || 7} totalPS5s={config.totalPS5s || 2} />}
          {activeTab === "gallery" && <GalleryManager gallery={gallery} />}
          {activeTab === "reviews" && <ReviewsManager reviews={reviews} />}
          {activeTab === "messages" && <ContactMessages messages={messages} />}
          {activeTab === "faq" && <FaqManager faqs={faqs} />}
          {activeTab === "cms" && <WebsiteContentManager config={config} />}
          {activeTab === "newsletter" && <NewsletterManager subscribers={subscribers} />}
          {activeTab === "analytics" && <AnalyticsGA4 />}
          {activeTab === "integrations" && <IntegrationsManager />}
          {activeTab === "reports" && <ReportsManager bookings={bookings} />}
          {activeTab === "audit" && <BackupAuditLogs logs={auditLogs} onTriggerBackup={handleTriggerBackup} />}
          {activeTab === "settings" && <SystemSettings />}
        </main>

      </div>

      {/* Command Palette Modal */}
      {isCmdPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#121212] border border-red-600/40 rounded-xl p-4 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 flex-1">
                <Search className="w-4 h-4 text-red-500" />
                <input
                  type="text"
                  autoFocus
                  value={searchCmd}
                  onChange={(e) => setSearchCmd(e.target.value)}
                  placeholder="Jump to module (e.g. Bookings, Pricing)..."
                  className="w-full bg-transparent text-xs text-white focus:outline-none placeholder-zinc-500"
                />
              </div>
              <button onClick={() => setIsCmdPaletteOpen(false)} className="text-zinc-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1 max-h-60 overflow-y-auto">
              {filteredNavForCmd.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsCmdPaletteOpen(false);
                  }}
                  className="w-full p-2.5 rounded hover:bg-white/5 text-xs text-left text-zinc-300 hover:text-white flex items-center justify-between"
                >
                  <span className="font-bold">{item.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
