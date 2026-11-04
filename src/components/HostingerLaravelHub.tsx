import React, { useState } from 'react';
import { 
  Server, 
  Database, 
  Download, 
  Copy, 
  Check, 
  ExternalLink, 
  FileCode, 
  BookOpen, 
  ShieldCheck, 
  Terminal, 
  RefreshCw,
  FolderArchive,
  Layers,
  Banknote,
  CheckCircle2
} from 'lucide-react';
import { InstallmentFile, CashFile } from '../types';
import { 
  generateMySQLDump, 
  getLaravelCodeFiles, 
  downloadMySQLDump, 
  downloadLaravelHostingerZip 
} from '../services/laravelGenerator';
import { resetToInitialData } from '../services/storageService';

interface HostingerLaravelHubProps {
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  onResetData: () => void;
  onImportData: (data: { installmentFiles: InstallmentFile[]; cashFiles: CashFile[] }) => void;
}

export const HostingerLaravelHub: React.FC<HostingerLaravelHubProps> = ({
  installmentFiles,
  cashFiles,
  onResetData,
  onImportData,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedFileKey, setSelectedFileKey] = useState<string>('database/pakestate_database_hostinger.sql');
  const [isExportingZip, setIsExportingZip] = useState<boolean>(false);

  const mysqlDump = generateMySQLDump(installmentFiles, cashFiles);
  const laravelFiles = getLaravelCodeFiles(installmentFiles, cashFiles);

  const allFiles: Record<string, string> = {
    'database/pakestate_database_hostinger.sql': mysqlDump,
    ...laravelFiles,
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadZip = async () => {
    try {
      setIsExportingZip(true);
      await downloadLaravelHostingerZip(installmentFiles, cashFiles);
    } catch (err) {
      console.error('Failed to create zip:', err);
      alert('Error creating zip file. You can download the MySQL dump directly.');
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleExportJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      app: 'PakEstate File Management System',
      version: '1.0.0',
      installmentFiles,
      cashFiles,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pakestate_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.installmentFiles && json.cashFiles) {
          onImportData({
            installmentFiles: json.installmentFiles,
            cashFiles: json.cashFiles,
          });
          alert('Backup restored successfully!');
        } else {
          alert('Invalid backup file format.');
        }
      } catch (err) {
        alert('Could not parse JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800/40 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Hostinger cPanel / hPanel Deployment Center
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Laravel 11+ &amp; MySQL 8.0
            </span>
          </div>

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Laravel Codebase &amp; MySQL Generator for Hostinger
              </h2>
              <p className="text-sm text-indigo-200 leading-relaxed">
                As requested, this hub provides the <strong>complete Laravel application package</strong> tailored specifically for Hostinger Shared, Cloud, and VPS hosting. Contains all database migrations, Eloquent models, controllers, API routes, MySQL SQL dumps, and step-by-step hPanel deployment instructions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <button
                onClick={handleDownloadZip}
                disabled={isExportingZip}
                className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-950/50 transition"
              >
                <FolderArchive className="w-4 h-4" />
                {isExportingZip ? 'Creating ZIP...' : 'Download Full Laravel ZIP'}
              </button>

              <button
                onClick={() => downloadMySQLDump(installmentFiles, cashFiles)}
                className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/40 transition"
              >
                <Database className="w-4 h-4" />
                Download MySQL (.SQL)
              </button>
            </div>
          </div>
        </div>

        {/* Glow */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
      </div>

      {/* Hostinger 5-Step Deployment Guide Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">
              Hostinger Step-by-Step Deployment Guide
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            Standard Hostinger hPanel Workflow
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          {/* Step 1 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
              1
            </div>
            <h4 className="font-bold text-slate-900">Create Database</h4>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              In Hostinger hPanel, go to <strong>Databases &gt; Management</strong>. Create a database (e.g. <code className="bg-slate-200 px-1 rounded">u123_pakestate</code>) and assign a user with password.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
              2
            </div>
            <h4 className="font-bold text-slate-900">Import SQL Dump</h4>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Open <strong>phpMyAdmin</strong> next to the database, click <strong>Import</strong> tab, and upload the downloaded <code className="bg-slate-200 px-1 rounded">.sql</code> file.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
              3
            </div>
            <h4 className="font-bold text-slate-900">Upload Laravel</h4>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Extract the Laravel ZIP and upload files to your domain root via <strong>Hostinger File Manager</strong> or FTP.
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
              4
            </div>
            <h4 className="font-bold text-slate-900">Configure .env</h4>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Rename <code className="bg-slate-200 px-1 rounded">.env.hostinger.example</code> to <code className="bg-slate-200 px-1 rounded">.env</code> and fill in your DB credentials: <code className="bg-slate-200 px-1 rounded">DB_HOST=127.0.0.1</code>.
            </p>
          </div>

          {/* Step 5 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
              5
            </div>
            <h4 className="font-bold text-slate-900">Live &amp; Secure</h4>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Hostinger's included <code className="bg-slate-200 px-1 rounded">.htaccess</code> routes requests securely to <code className="bg-slate-200 px-1 rounded">public_html</code> without exposing your root files!
            </p>
          </div>
        </div>
      </div>

      {/* Code Inspector: Browse & Copy Laravel Files */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                In-Browser Laravel Code Inspector
              </h3>
              <p className="text-xs text-slate-500">
                View and copy source code for migrations, models, controllers, and database schema
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopy(allFiles[selectedFileKey], selectedFileKey)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition"
            >
              {copiedKey === selectedFileKey ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy File Content
                </>
              )}
            </button>
          </div>
        </div>

        {/* File Tabs & Code Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4">
          {/* File Selector Sidebar */}
          <div className="p-3 bg-slate-900 border-r border-slate-800 text-xs space-y-1 max-h-[500px] overflow-y-auto">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-1 block">
              MySQL Database
            </span>
            <button
              onClick={() => setSelectedFileKey('database/pakestate_database_hostinger.sql')}
              className={`w-full text-left px-2.5 py-1.5 rounded-md font-mono text-[11px] truncate transition ${
                selectedFileKey === 'database/pakestate_database_hostinger.sql'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              🗄️ pakestate_database.sql
            </button>

            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 pt-3 py-1 block">
              Laravel Migrations
            </span>
            {[
              'database/migrations/2026_01_01_000001_create_installment_files_table.php',
              'database/migrations/2026_01_01_000002_create_cash_files_table.php',
              'database/migrations/2026_01_01_000003_create_installments_table.php',
              'database/migrations/2026_01_01_000004_create_file_transfers_table.php',
            ].map((key) => {
              const label = key.split('/').pop()?.replace('.php', '') || key;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedFileKey(key)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-md font-mono text-[11px] truncate transition ${
                    selectedFileKey === key
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                  title={key}
                >
                  📄 {label.slice(21)}
                </button>
              );
            })}

            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 pt-3 py-1 block">
              Eloquent Models
            </span>
            {[
              'app/Models/InstallmentFile.php',
              'app/Models/CashFile.php',
              'app/Models/Installment.php',
              'app/Models/FileTransfer.php',
            ].map((key) => (
              <button
                key={key}
                onClick={() => setSelectedFileKey(key)}
                className={`w-full text-left px-2.5 py-1.5 rounded-md font-mono text-[11px] truncate transition ${
                  selectedFileKey === key
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                🧠 {key.split('/').pop()}
              </button>
            ))}

            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 pt-3 py-1 block">
              Controllers &amp; Routes
            </span>
            {[
              'app/Http/Controllers/InstallmentFileController.php',
              'app/Http/Controllers/CashFileController.php',
              'routes/api.php',
            ].map((key) => (
              <button
                key={key}
                onClick={() => setSelectedFileKey(key)}
                className={`w-full text-left px-2.5 py-1.5 rounded-md font-mono text-[11px] truncate transition ${
                  selectedFileKey === key
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                ⚙️ {key.split('/').pop()}
              </button>
            ))}

            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 pt-3 py-1 block">
              Hostinger Server Config
            </span>
            {[
              '.env.hostinger.example',
              'public_html/.htaccess',
              'HOSTINGER_DEPLOYMENT_GUIDE.md',
            ].map((key) => (
              <button
                key={key}
                onClick={() => setSelectedFileKey(key)}
                className={`w-full text-left px-2.5 py-1.5 rounded-md font-mono text-[11px] truncate transition ${
                  selectedFileKey === key
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                🔧 {key.split('/').pop()}
              </button>
            ))}
          </div>

          {/* Code Viewer Panel */}
          <div className="lg:col-span-3 bg-slate-950 p-4 text-slate-200 overflow-x-auto max-h-[500px] overflow-y-auto font-mono text-xs leading-relaxed">
            <div className="pb-2 mb-2 border-b border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>{selectedFileKey}</span>
              <span>{allFiles[selectedFileKey]?.split('\n').length || 0} lines</span>
            </div>
            <pre className="text-emerald-400/90 whitespace-pre">
              {allFiles[selectedFileKey] || '// File not found'}
            </pre>
          </div>
        </div>
      </div>

      {/* Database Backup & Restore Tool */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center justify-between">
          <span>Active Data Backup &amp; Synchronization</span>
          <span className="text-xs text-slate-400 font-normal">Indexed / Local Storage</span>
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" />
            Backup Current Data (JSON)
          </button>

          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer transition">
            <RefreshCw className="w-3.5 h-3.5" />
            Restore from Backup
            <input
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
            />
          </label>

          <button
            onClick={() => {
              if (confirm('Reset all files back to initial Wapda/Mapco/Govt and Khanewal/Mattital/Bosan sample files?')) {
                onResetData();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg hover:bg-red-50 text-red-600 text-xs font-semibold transition ml-auto"
          >
            Reset to Sample Dataset
          </button>
        </div>
      </div>
    </div>
  );
};
