import React, { useState } from 'react';
import { Database, Download, Upload, RefreshCcw, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const BackupManagement: React.FC = () => {
  const { createBackup, restoreBackup, resetToDefaultData } = useApp();

  const [feedback, setFeedback] = useState<{ text: string; success: boolean } | null>(null);
  const [jsonInput, setJsonInput] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleDownloadBackup = () => {
    const backupStr = createBackup();
    const blob = new Blob([backupStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SmartInventory_Backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedback({ text: 'Full JSON backup downloaded to your computer.', success: true });
  };

  const handleRestoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jsonInput.trim()) return;

    if (confirm('Are you sure you want to restore this backup? Current records will be replaced.')) {
      const result = restoreBackup(jsonInput);
      setFeedback({ text: result.message, success: result.success });
      if (result.success) setJsonInput('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      setJsonInput(content);
    };
    reader.readAsText(file);
  };

  const handleResetConfirm = () => {
    resetToDefaultData();
    setConfirmResetOpen(false);
    setFeedback({ text: 'System has been restored to factory initial demo state with 32 products.', success: true });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md w-fit mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Restricted Area</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">System Backup & Snapshot Recovery</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Safeguard inventory data, export JSON snapshots, and restore historical states
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-center gap-2.5 font-medium border ${
            feedback.success
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {feedback.success ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Section 1: Export Snapshot */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
              <Download className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Create System Backup</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Export an instant snapshot of your entire database including products, stocks, customer orders, transactions, users, and suppliers into a portable JSON file.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              onClick={handleDownloadBackup}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download Database Snapshot (JSON)</span>
            </button>
          </div>
        </div>

        {/* Section 2: Reset to Factory Demo */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <RefreshCcw className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Reset to Initial Demo State</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Restore the original 32 demo products, sample purchase orders, stock transactions, notifications, and demo accounts for a clean university presentation.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              onClick={() => setConfirmResetOpen(true)}
              className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <RefreshCcw className="w-4 h-4" />
              <span>Factory Reset to Demo State</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section 3: Restore Snapshot from File or Text */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <Upload className="w-4 h-4 text-indigo-600" />
          <span>Restore Backup Snapshot</span>
        </h3>
        <p className="text-xs text-slate-500">
          Upload a previously exported JSON backup file or paste its contents below to restore the application state.
        </p>

        <form onSubmit={handleRestoreSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Backup File (*.json)
            </label>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Or Paste Backup JSON Raw Text:
            </label>
            <textarea
              rows={4}
              value={jsonInput}
              onChange={e => setJsonInput(e.target.value)}
              placeholder="Paste JSON string here..."
              className="w-full font-mono text-[11px] p-3 rounded-xl border border-slate-300 focus:outline-hidden focus:border-indigo-600"
            />
          </div>

          <button
            type="submit"
            disabled={!jsonInput.trim()}
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white font-bold text-xs shadow-md transition-all"
          >
            Apply & Restore Snapshot
          </button>
        </form>
      </div>

      {/* Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="font-bold text-base text-slate-900">Confirm Factory Demo Reset?</h3>
              <p className="text-xs text-slate-500 mt-1">
                This will reset products, orders, customers, and stock logs back to the clean initial demo dataset.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setConfirmResetOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleResetConfirm}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 shadow-md"
              >
                Yes, Reset All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
