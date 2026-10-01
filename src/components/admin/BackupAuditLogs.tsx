import React, { useState } from "react";
import { Shield, Download, RefreshCw, FileCode, Clock, Lock } from "lucide-react";
import { AuditLog } from "../../types";

interface BackupAuditLogsProps {
  logs: AuditLog[];
  onTriggerBackup: () => void;
}

export default function BackupAuditLogs({ logs, onTriggerBackup }: BackupAuditLogsProps) {
  const [downloading, setDownloading] = useState(false);

  const handleExportJSON = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      onTriggerBackup();
    }, 1000);
  };

  return (
    <div className="space-y-6">
      
      {/* Backup Card */}
      <div className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileCode className="w-4 h-4 text-emerald-400" /> Database Backup & Snapshot JSON
            </h3>
            <p className="text-xs text-zinc-400">
              Download complete raw JSON snapshot of all Firestore collections
            </p>
          </div>

          <button
            onClick={handleExportJSON}
            disabled={downloading}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? "Generating..." : "Download JSON Snapshot"}</span>
          </button>
        </div>
      </div>

      {/* Security Audit Logs */}
      <div className="p-6 rounded-xl bg-[#111111] border border-white/10 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Shield className="w-4 h-4 text-red-500" /> Administrative Audit & Security Logs
          </h3>
          <p className="text-xs text-zinc-400">
            Audit history of all administrative actions, logins, and pricing modifications
          </p>
        </div>

        <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto text-xs font-mono">
          {logs.map((log, idx) => (
            <div key={idx} className="py-2.5 flex items-center justify-between text-zinc-300">
              <div className="flex items-center gap-3">
                <span className="text-red-400 font-bold">[{log.adminEmail}]</span>
                <span className="text-white font-semibold">{log.action}:</span>
                <span className="text-zinc-400">{log.details}</span>
              </div>
              <span className="text-[10px] text-zinc-600">{log.timestamp}</span>
            </div>
          ))}

          {logs.length === 0 && (
            <div className="py-8 text-center text-zinc-500 text-xs">
              No audit log entries recorded yet.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
