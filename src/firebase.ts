import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  initializeFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  Timestamp
} from "firebase/firestore";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User
} from "firebase/auth";

// Firebase App Configuration (Injected from firebase-applet-config.json)
const firebaseConfig = {
  apiKey: "AIzaSyBNQGwc_waNNCK009ThlLhAhMnEPZb07DU",
  authDomain: "eastern-dream-j1b2m.firebaseapp.com",
  projectId: "eastern-dream-j1b2m",
  storageBucket: "eastern-dream-j1b2m.firebasestorage.app",
  messagingSenderId: "696647606713",
  appId: "1:696647606713:web:5328bf0de53567a110d668"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with custom database ID from config
export const db = initializeFirestore(app, {}, "ai-studio-67e3c7be-bfb4-42b1-adb6-ac04d829d314");

export const auth = getAuth(app);

// Types
export interface Booking {
  id?: string;
  bookingId: string;
  name: string;
  mobile: string;
  platform: "PC" | "PS5";
  players: number;
  date: string;
  timeSlot: string;
  hours: number;
  totalAmount: number;
  status: "pending" | "approved" | "cancelled";
  createdAt?: any;
}

export interface CafeConfig {
  pcPrice: number;
  ps5Price: number;
  totalPCs: number;
  totalPS5s: number;
  availableSlots: string[];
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
}

export interface Game {
  id?: string;
  name: string;
  genre: string;
  image: string;
}

export interface GalleryItem {
  id?: string;
  url: string;
  category: string;
  title: string;
}

// Default initial data if database is empty
export const DEFAULT_SLOTS = [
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
  "09:00 PM - 10:00 PM",
  "10:00 PM - 11:00 PM"
];

export const DEFAULT_GAMES: Game[] = [
  { name: "Hogwarts Legacy", genre: "Action RPG / Open World", image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop" },
  { name: "Valorant", genre: "Tactical Shooter", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop" },
  { name: "Counter-Strike 2", genre: "Tactical Shooter", image: "https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=600&auto=format&fit=crop" },
  { name: "GTA V", genre: "Action-Adventure", image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=600&auto=format&fit=crop" },
  { name: "Fortnite", genre: "Battle Royale", image: "https://images.unsplash.com/photo-1589241062272-c0a000072dfa?q=80&w=600&auto=format&fit=crop" },
  { name: "PUBG Mobile / PC", genre: "Battle Royale", image: "https://images.unsplash.com/photo-1553481187-be93c21490a9?q=80&w=600&auto=format&fit=crop" },
  { name: "Apex Legends", genre: "Hero Shooter", image: "https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?q=80&w=600&auto=format&fit=crop" },
  { name: "Call of Duty Warzone", genre: "First-Person Shooter", image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=600&auto=format&fit=crop" },
  { name: "EA FC 26", genre: "Sports Simulation", image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop" },
  { name: "Rocket League", genre: "Vehicular Soccer", image: "https://images.unsplash.com/photo-1551103782-8ab07afd45c1?q=80&w=600&auto=format&fit=crop" },
  { name: "Minecraft", genre: "Sandbox", image: "https://images.unsplash.com/photo-1605899435973-ca2d1a8861cf?q=80&w=600&auto=format&fit=crop" }
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  { url: "https://lh3.googleusercontent.com/gps-cs-s/APNQkAFl4ynRdneroHC6yFCm-ATtL5q4Na1URfOLNDlXHG_idIU1LsWQe6LW2pPOqaOXGQpn-msMGKDtsIklF_wJ_iB2-N1Djz0xguOuySScdwRPIaIR6DnchGhAJi8yKftLrLYVWO0WOFLVlSZV=s2000", category: "Gaming PCs", title: "Pro Gamers Cafe Premium Setup" },
  { url: "https://lh3.googleusercontent.com/gps-cs-s/APNQkAGwUbn88EZR-bmmie2zAk65idRfxS_be-bUG105aAhJXzFsh3plLtZ2rWEymH5F4GcaQcexIr51m3B74zdQLILFI5uTM9z4qwAVvCp0f7KOssmDzNXTXaFAXGEZxuI5XPlwsdDtfbZbPyB0=s2000", category: "Gaming PCs", title: "PC Zone Setup" },
  { url: "https://lh3.googleusercontent.com/gps-cs-s/APNQkAEVRZSpjRUyb7ShZYjEv4OdJOmWkubRX3QqMyilxbFjQ6Gvod1wGf5nFAO2Fsoq0UjN01-ikZ-AMWvu_zvIJwYxH9WjEaXQiX1eRG8ecgHrirVKd_irzFcbd80WavtB1WAIpqPDZLIbeq7i=s2000", category: "PlayStation Zone", title: "PS5 Zone Setup" },
  { url: "https://lh3.googleusercontent.com/gps-cs-s/APNQkAGN2RtlD0NhD5YoHRrAozC89xSG-uGaYxMpvve8Psxa9e-cfyQL7qQ0NNT5RV6vvHp5wkOvvv1FpX4d-w8nzXxFoYMEMEKCXFKCgY_TkFF2Kjr2cg2fnjRgYrdgbsBcSYEWVXl_CJhq_SY=s2000", category: "PlayStation Zone", title: "Dual PS5 Console Setups" }
];

// Helper to seed the database if it is empty
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  const errStr = errInfo.error.toLowerCase();
  if (errStr.includes("permission") || errStr.includes("insufficient") || errStr.includes("denied")) {
    console.warn('Firestore Permission Exception (Expected under rules): ', JSON.stringify(errInfo));
  } else {
    console.error('Firestore Error: ', JSON.stringify(errInfo));
  }
}

export async function seedDatabaseIfNeeded() {
  const configDocRef = doc(db, "config", "settings");
  let configDoc;
  try {
    configDoc = await getDoc(configDocRef);
  } catch (error) {
    console.warn("Could not fetch config document (this is expected if the rules are not fully ready):", error);
    return;
  }
  
  if (!configDoc.exists()) {
    console.log("Database config document does not exist. Attempting to seed default data...");
    // Seed default configs
    try {
      await setDoc(configDocRef, {
        pcPrice: 40,
        ps5Price: 60,
        totalPCs: 7,
        totalPS5s: 2,
        availableSlots: DEFAULT_SLOTS
      });
      
      // Seed default games
      const gamesCol = collection(db, "games");
      for (const game of DEFAULT_GAMES) {
        await addDoc(gamesCol, game);
      }

      // Seed default gallery
      const galleryCol = collection(db, "gallery");
      for (const item of DEFAULT_GALLERY) {
        await addDoc(galleryCol, item);
      }
      
      console.log("Database seeded successfully!");
    } catch (error) {
      console.warn("Database seeding failed (this is normal if you are not currently authenticated as an administrator):", error);
    }
  }
}
