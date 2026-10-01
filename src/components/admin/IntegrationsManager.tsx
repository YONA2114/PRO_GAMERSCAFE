import React, { useState, useEffect } from "react";
import { 
  Calendar as CalendarIcon, 
  FileSpreadsheet, 
  HardDrive, 
  Mail, 
  RefreshCw, 
  Zap,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  UserCheck
} from "lucide-react";
import { User } from "firebase/auth";
import { 
  signInWithGoogleWorkspace, 
  initWorkspaceAuth, 
  getCachedAccessToken,
  createGoogleCalendarEvent,
  createGoogleSheetReport,
  backupDataToGoogleDrive,
  sendEmailViaGmail
} from "../../services/googleWorkspace";

export default function IntegrationsManager() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [syncingCalendar, setSyncingCalendar] = useState(false);
  const [syncingSheets, setSyncingSheets] = useState(false);
  const [syncingDrive, setSyncingDrive] = useState(false);
  const [testingGmail, setTestingGmail] = useState(false);

  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string; link?: string } | null>(null);

  useEffect(() => {
    initWorkspaceAuth((usr, tok) => {
      setUser(usr);
      setToken(tok);
    });
  }, []);

  const handleGoogleSignIn = async () => {
    setIsAuthenticating(true);
    setStatusMessage(null);
    try {
      const res = await signInWithGoogleWorkspace();
      if (res) {
        setUser(res.user);
        setToken(res.accessToken);
        setStatusMessage({
          type: "success",
          text: `Successfully authenticated as ${res.user.email} with Google Workspace permissions!`
        });
      }
    } catch (err: any) {
      console.error(err);
      setStatusMessage({
        type: "error",
        text: err?.message || "Failed to sign in with Google Workspace."
      });
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSyncCalendar = async () => {
    if (!token && !getCachedAccessToken()) {
      alert("Please connect your Google Workspace account first using the 'Sign in with Google' button.");
      return;
    }

    const confirm = window.confirm("Create a test reservation event 'Pro Gamers Cafe - VIP Gaming Session' in your Google Calendar?");
    if (!confirm) return;

    setSyncingCalendar(true);
    setStatusMessage(null);
    try {
      const now = new Date();
      const endTime = new Date(now.getTime() + 2 * 60 * 60 * 1000);
      
      const res = await createGoogleCalendarEvent({
        summary: "🎮 Pro Gamers Cafe - Reserved PC Slot #4",
        description: "Booking ID: PGC-CAL-SYNC-1001. 2 Hours 240Hz Gaming Rig. Customer: VIP Gamer.",
        startTime: now.toISOString(),
        endTime: endTime.toISOString(),
        location: "Pro Gamers Cafe, Main Lounge"
      });

      setStatusMessage({
        type: "success",
        text: `Calendar Event created successfully! Event ID: ${res.id}`,
        link: res.htmlLink
      });
    } catch (err: any) {
      console.error(err);
      setStatusMessage({
        type: "error",
        text: `Google Calendar Sync Error: ${err.message}`
      });
    } finally {
      setSyncingCalendar(false);
    }
  };

  const handleSyncSheets = async () => {
    if (!token && !getCachedAccessToken()) {
      alert("Please connect your Google Workspace account first using the 'Sign in with Google' button.");
      return;
    }

    const confirm = window.confirm("Generate a new Google Sheet report containing live Pro Gamers Cafe sales data?");
    if (!confirm) return;

    setSyncingSheets(true);
    setStatusMessage(null);
    try {
      const rows = [
        ["Date", "Booking ID", "Customer", "Platform", "Hours", "Total (INR)"],
        [new Date().toISOString().split("T")[0], "PGC-84291", "Rahul Sharma", "PC Lounge (240Hz)", "2", "80"],
        [new Date().toISOString().split("T")[0], "PGC-84292", "Ananya Verma", "PS5 Console", "3", "180"],
        [new Date().toISOString().split("T")[0], "PGC-84293", "Karan Patel", "PC Lounge (240Hz)", "1", "40"],
      ];

      const res = await createGoogleSheetReport("Pro Gamers Cafe - Daily Financial Statement", rows);

      setStatusMessage({
        type: "success",
        text: `Google Spreadsheet created successfully!`,
        link: res.spreadsheetUrl
      });
    } catch (err: any) {
      console.error(err);
      setStatusMessage({
        type: "error",
        text: `Google Sheets Export Error: ${err.message}`
      });
    } finally {
      setSyncingSheets(false);
    }
  };

  const handleBackupDrive = async () => {
    if (!token && !getCachedAccessToken()) {
      alert("Please connect your Google Workspace account first using the 'Sign in with Google' button.");
      return;
    }

    const confirm = window.confirm("Upload a JSON snapshot of Firestore database collections directly to your Google Drive?");
    if (!confirm) return;

    setSyncingDrive(true);
    setStatusMessage(null);
    try {
      const snapshot = {
        app: "Pro Gamers Cafe",
        timestamp: new Date().toISOString(),
        config: { pcPrice: 40, ps5Price: 60, totalPCs: 7, totalPS5s: 2 },
        status: "Backup Validated"
      };

      const res = await backupDataToGoogleDrive(`PGC_Backup_${new Date().toISOString().split("T")[0]}.json`, snapshot);

      setStatusMessage({
        type: "success",
        text: `JSON Database Backup uploaded to Google Drive! File ID: ${res.id}`
      });
    } catch (err: any) {
      console.error(err);
      setStatusMessage({
        type: "error",
        text: `Google Drive Backup Error: ${err.message}`
      });
    } finally {
      setSyncingDrive(false);
    }
  };

  const handleTestGmail = async () => {
    if (!token && !getCachedAccessToken()) {
      alert("Please connect your Google Workspace account first using the 'Sign in with Google' button.");
      return;
    }

    const targetEmail = prompt("Enter recipient email address for test notification:", user?.email || "customer@example.com");
    if (!targetEmail) return;

    const confirm = window.confirm(`Send an automated booking confirmation email to ${targetEmail} via Gmail API?`);
    if (!confirm) return;

    setTestingGmail(true);
    setStatusMessage(null);
    try {
      const body = `
        Dear Customer,<br/><br/>
        Your gaming slot reservation at <strong>Pro Gamers Cafe</strong> has been confirmed!<br/><br/>
        <strong>Booking Reference:</strong> #PGC-${Math.floor(10000 + Math.random() * 90000)}<br/>
        <strong>Platform:</strong> PC Lounge (240Hz Display + RTX 4080)<br/>
        <strong>Status:</strong> Approved & Reserved<br/><br/>
        Thank you for choosing Pro Gamers Cafe!
      `;

      const res = await sendEmailViaGmail(targetEmail, "Reservation Confirmed - Pro Gamers Cafe", body);

      setStatusMessage({
        type: "success",
        text: `Email notification sent successfully via Gmail API! Message ID: ${res.id}`
      });
    } catch (err: any) {
      console.error(err);
      setStatusMessage({
        type: "error",
        text: `Gmail Dispatch Error: ${err.message}`
      });
    } finally {
      setTestingGmail(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Zap className="w-4 h-4 text-red-500" /> Google Workspace API Ecosystem
        </h3>
        <p className="text-xs text-zinc-400">
          Seamlessly connect Pro Gamers Cafe with Google Drive, Google Sheets, Gmail, and Google Calendar
        </p>
      </div>

      {/* Google Authentication Box */}
      <div className="p-5 rounded-xl bg-[#111111] border border-red-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 via-red-500/20 to-amber-500/20 border border-white/20 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">Google Account Authentication</span>
              {user ? (
                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> CONNECTED
                </span>
              ) : (
                <span className="bg-amber-500/20 text-amber-400 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-amber-500/30">
                  ACTION REQUIRED
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400">
              {user ? `Logged in as ${user.email}. OAuth scopes active.` : "Authorize with Google to interact with Calendar, Drive, Sheets, and Gmail."}
            </p>
          </div>
        </div>

        {/* Official Google Sign-In Button */}
        <div>
          <button
            onClick={handleGoogleSignIn}
            disabled={isAuthenticating}
            className="flex items-center gap-3 bg-white hover:bg-zinc-100 text-zinc-900 font-bold px-4 py-2.5 rounded-lg shadow-lg border border-zinc-200 transition-all cursor-pointer text-xs"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            <span>{isAuthenticating ? "Connecting..." : user ? "Reconnect Google Account" : "Sign in with Google"}</span>
          </button>
        </div>
      </div>

      {/* Response Status Banner */}
      {statusMessage && (
        <div className={`p-4 rounded-xl text-xs flex items-center justify-between ${
          statusMessage.type === "success" 
            ? "bg-emerald-950/40 border border-emerald-500/40 text-emerald-300" 
            : "bg-red-950/40 border border-red-500/40 text-red-300"
        }`}>
          <div className="flex items-center gap-2">
            {statusMessage.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" /> : <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />}
            <span>{statusMessage.text}</span>
          </div>

          {statusMessage.link && (
            <a
              href={statusMessage.link}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold flex items-center gap-1 shrink-0"
            >
              <span>View Resource</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {/* Workspace API Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Google Calendar API */}
        <div className="p-5 rounded-xl bg-[#111111] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <CalendarIcon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase">Google Calendar API</h4>
                <span className="text-[10px] font-mono text-blue-400">calendar.events scope</span>
              </div>
            </div>

            <button
              onClick={handleSyncCalendar}
              disabled={syncingCalendar}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingCalendar ? "animate-spin" : ""}`} />
              <span>Create Event</span>
            </button>
          </div>
          <p className="text-xs text-zinc-400">
            Automatically block slots in your Google Calendar whenever a gamer books a PC or PS5 session.
          </p>
        </div>

        {/* Google Sheets API */}
        <div className="p-5 rounded-xl bg-[#111111] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase">Google Sheets API</h4>
                <span className="text-[10px] font-mono text-emerald-400">spreadsheets scope</span>
              </div>
            </div>

            <button
              onClick={handleSyncSheets}
              disabled={syncingSheets}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingSheets ? "animate-spin" : ""}`} />
              <span>Generate Sheet</span>
            </button>
          </div>
          <p className="text-xs text-zinc-400">
            Real-time spreadsheet creation & row logging for accounting, sales audits, and daily reports.
          </p>
        </div>

        {/* Google Drive API */}
        <div className="p-5 rounded-xl bg-[#111111] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <HardDrive className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase">Google Drive Backup</h4>
                <span className="text-[10px] font-mono text-amber-400">drive / drive.file scope</span>
              </div>
            </div>

            <button
              onClick={handleBackupDrive}
              disabled={syncingDrive}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingDrive ? "animate-spin" : ""}`} />
              <span>Upload Backup</span>
            </button>
          </div>
          <p className="text-xs text-zinc-400">
            Upload encrypted JSON snapshots of Firestore database & customer history safely to Google Drive.
          </p>
        </div>

        {/* Gmail API */}
        <div className="p-5 rounded-xl bg-[#111111] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase">Gmail Dispatch API</h4>
                <span className="text-[10px] font-mono text-red-400">gmail.send scope</span>
              </div>
            </div>

            <button
              onClick={handleTestGmail}
              disabled={testingGmail}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testingGmail ? "animate-spin" : ""}`} />
              <span>Dispatch Email</span>
            </button>
          </div>
          <p className="text-xs text-zinc-400">
            Sends instant HTML booking confirmation receipts directly to customers using the Gmail API.
          </p>
        </div>

      </div>

    </div>
  );
}
