import { GoogleAuthProvider, signInWithPopup, User, onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

const googleProvider = new GoogleAuthProvider();
googleProvider.addScope("https://www.googleapis.com/auth/calendar");
googleProvider.addScope("https://www.googleapis.com/auth/calendar.events");
googleProvider.addScope("https://www.googleapis.com/auth/spreadsheets");
googleProvider.addScope("https://www.googleapis.com/auth/drive");
googleProvider.addScope("https://www.googleapis.com/auth/drive.file");
googleProvider.addScope("https://www.googleapis.com/auth/gmail.send");

let cachedAccessToken: string | null = null;
let isSigningIn = false;

// Initialize auth state listener
export const initWorkspaceAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user && cachedAccessToken) {
      if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
    } else {
      if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    }
  });
};

export const signInWithGoogleWorkspace = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Failed to retrieve Google OAuth access token from Firebase Auth.");
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error("Google Workspace Auth Error:", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getCachedAccessToken = (): string | null => {
  return cachedAccessToken;
};

// ==========================================
// 1. GOOGLE CALENDAR INTEGRATION
// ==========================================
export interface CalendarEventPayload {
  summary: string;
  description: string;
  startTime: string; // ISO String or YYYY-MM-DDTHH:mm:ss
  endTime: string;
  location?: string;
}

export async function createGoogleCalendarEvent(event: CalendarEventPayload, token?: string) {
  const accessToken = token || cachedAccessToken;
  if (!accessToken) {
    throw new Error("Google Workspace authentication required. Please sign in with Google first.");
  }

  const response = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      summary: event.summary,
      location: event.location || "Pro Gamers Cafe, Main Lounge",
      description: event.description,
      start: {
        dateTime: new Date(event.startTime).toISOString(),
        timeZone: "Asia/Kolkata",
      },
      end: {
        dateTime: new Date(event.endTime).toISOString(),
        timeZone: "Asia/Kolkata",
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: "popup", minutes: 30 },
          { method: "email", minutes: 60 },
        ],
      },
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Google Calendar API error (${response.status})`);
  }

  return await response.json();
}

// ==========================================
// 2. GOOGLE SHEETS INTEGRATION
// ==========================================
export async function createGoogleSheetReport(title: string, rows: string[][], token?: string) {
  const accessToken = token || cachedAccessToken;
  if (!accessToken) {
    throw new Error("Google Workspace authentication required. Please sign in with Google first.");
  }

  // 1. Create a new Spreadsheet
  const createRes = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      properties: {
        title: title,
      },
    }),
  });

  if (!createRes.ok) {
    const errData = await createRes.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Google Sheets API creation error (${createRes.status})`);
  }

  const sheetData = await createRes.json();
  const spreadsheetId = sheetData.spreadsheetId;
  const spreadsheetUrl = sheetData.spreadsheetUrl;

  // 2. Populate values
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=USER_ENTERED`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        values: rows,
      }),
    }
  );

  if (!appendRes.ok) {
    const errData = await appendRes.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Google Sheets API append error (${appendRes.status})`);
  }

  return { spreadsheetId, spreadsheetUrl };
}

// ==========================================
// 3. GOOGLE DRIVE BACKUP INTEGRATION
// ==========================================
export async function backupDataToGoogleDrive(filename: string, jsonData: object, token?: string) {
  const accessToken = token || cachedAccessToken;
  if (!accessToken) {
    throw new Error("Google Workspace authentication required. Please sign in with Google first.");
  }

  const metadata = {
    name: filename,
    mimeType: "application/json",
    description: "Pro Gamers Cafe Firestore Snapshot Backup",
  };

  const fileContent = JSON.stringify(jsonData, null, 2);

  const form = new FormData();
  form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
  form.append("file", new Blob([fileContent], { type: "application/json" }));

  const response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: form,
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Google Drive Upload error (${response.status})`);
  }

  return await response.json();
}

// ==========================================
// 4. GMAIL NOTIFICATION INTEGRATION
// ==========================================
export async function sendEmailViaGmail(toEmail: string, subject: string, messageBody: string, token?: string) {
  const accessToken = token || cachedAccessToken;
  if (!accessToken) {
    throw new Error("Google Workspace authentication required. Please sign in with Google first.");
  }

  // Construct raw MIME email string
  const emailLines = [
    `To: ${toEmail}`,
    `Subject: ${subject}`,
    "Content-Type: text/html; charset=utf-8",
    "MIME-Version: 1.0",
    "",
    `<div style="font-family: Arial, sans-serif; padding: 20px; background-color: #0f0f0f; color: #ffffff; border-radius: 10px; border: 1px solid #dc2626;">
      <div style="font-size: 20px; font-weight: bold; color: #dc2626; margin-bottom: 15px;">PRO GAMERS CAFE</div>
      <div style="font-size: 14px; line-height: 1.6;">${messageBody.replace(/\n/g, "<br/>")}</div>
      <hr style="border: 0; border-top: 1px solid #333; margin: 20px 0;"/>
      <div style="font-size: 11px; color: #888888;">This is an automated notification from Pro Gamers Cafe Workspace System.</div>
    </div>`,
  ];

  const rawEmail = emailLines.join("\r\n");

  // Base64URL encoding
  const encodedEmail = btoa(unescape(encodeURIComponent(rawEmail)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const response = await fetch("https://www.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      raw: encodedEmail,
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `Gmail API error (${response.status})`);
  }

  return await response.json();
}
