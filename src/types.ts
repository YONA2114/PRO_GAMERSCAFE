export interface Booking {
  id?: string;
  bookingId: string;
  name: string;
  mobile: string;
  email?: string;
  platform: "PC" | "PS5";
  players: number;
  date: string;
  timeSlot: string;
  hours: number;
  totalAmount: number;
  status: "pending" | "approved" | "completed" | "cancelled" | "refunded";
  paymentStatus?: "Paid" | "Pending" | "Refunded";
  paymentMethod?: "Cash" | "UPI" | "Card" | "Online";
  notes?: string;
  createdAt?: any;
}

export interface CafeConfig {
  pcPrice: number;
  ps5Price: number;
  totalPCs: number;
  totalPS5s: number;
  availableSlots: string[];
  happyHourDiscount?: number; // e.g. 15 for 15% off
  weekendMultiplier?: number; // e.g. 1.2
  maintenanceMode?: boolean;
  holidayMode?: boolean;
  tournamentMode?: boolean;
  heroTitle?: string;
  heroSubtitle?: string;
  aboutTitle?: string;
  aboutText?: string;
  aboutImage?: string;
  aboutBadgeNumber?: string;
  aboutBadgeText?: string;
  phone?: string;
  email?: string;
  address?: string;
  businessHours?: string;
  currency?: string;
  timezone?: string;
}

export interface Game {
  id?: string;
  name: string;
  genre: string;
  image: string;
  platform?: "PC" | "PS5" | "Both";
  installedOn?: number; // number of systems
}

export interface GalleryItem {
  id?: string;
  url: string;
  category: string;
  title: string;
  description?: string;
}

export interface Review {
  id?: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  avatar: string;
  status?: "approved" | "pending";
  verified?: boolean;
}

export interface FAQItem {
  id?: string;
  question: string;
  answer: string;
  category?: string;
  order?: number;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  date: string;
  status: "unread" | "read" | "replied" | "archived";
  createdAt?: any;
}

export interface NewsletterSubscriber {
  id?: string;
  email: string;
  subscribedAt: string;
  status: "active" | "unsubscribed";
}

export interface Coupon {
  id?: string;
  code: string;
  discountPercent: number;
  active: boolean;
  expiryDate?: string;
  useCount?: number;
}

export interface HardwareUnit {
  id?: string;
  unitNumber: number;
  type: "PC" | "PS5";
  name: string;
  specifications: {
    cpu?: string;
    gpu?: string;
    ram?: string;
    monitor?: string;
    controllers?: number;
    tvSize?: string;
  };
  installedGames: string[];
  status: "available" | "in_use" | "maintenance";
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: "Super Admin" | "Manager" | "Staff";
  lastLogin?: string;
}

export interface AuditLog {
  id?: string;
  adminEmail: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: "booking" | "message" | "system" | "payment";
  read: boolean;
}

