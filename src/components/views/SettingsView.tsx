import React, { useRef, useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Building2, 
  MessageSquare, 
  Server, 
  Database, 
  CheckCircle2, 
  Save, 
  Download, 
  Upload,
  RefreshCw, 
  Send, 
  Key, 
  Globe, 
  AlertCircle,
  FileCode2,
  ShieldAlert,
  FileJson,
  Trash2,
  X
} from 'lucide-react';
import {
  UserSession,
  InstallmentFile,
  CashFile,
  TransferSlotAppointment,
  TransferApplication,
  FileCertificateRecord,
  SMSLog,
} from '../../types';
import { sendSMSNotification, getSMSGatewayConfig, saveSMSGatewayConfig, SMSGatewayConfig } from '../../services/smsService';
import { downloadLaravelHostingerZip, downloadMySQLDump } from '../../services/laravelGenerator';
import {
  createDatabaseBackup,
  validateBackupPayload,
  countScannedDocumentsInBackup,
  ParsedBackupSummary,
} from '../../services/storageService';

interface SettingsViewProps {
  currentUser: UserSession;
  installmentFiles: InstallmentFile[];
  cashFiles: CashFile[];
  appointments: TransferSlotAppointment[];
  transferApplications: TransferApplication[];
  fileCertificates: FileCertificateRecord[];
  smsLogs: SMSLog[];
  onResetData: () => void;
  onImportData: (
    rawBackup: unknown,
    options?: { includeUsers?: boolean }
  ) => { success: boolean; message: string };
  onOpenSMSLogs: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  installmentFiles,
  cashFiles,
  appointments,
  transferApplications,
  fileCertificates,
  smsLogs,
  onResetData,
  onImportData,
  onOpenSMSLogs,
}) => {
  const [activeTab, setActiveTab] = useState<'society' | 'sms' | 'hostinger' | 'database'>('society');

  // Society details state
  const [societyName, setSocietyName] = useState('Wapda Employees Cooperative Housing Society (WECHS) Multan');
  const [phaseName, setPhaseName] = useState('Phase III');
  const [registrationNo, setRegistrationNo] = useState('COOP-MLT/REG/1988/PH3');
  const [officeAddress, setOfficeAddress] = useState('Main Directorate Secretariat, Mattital Road near Bosan Road, Multan');
  const [phoneContact, setPhoneContact] = useState('+92 61 9200145 / +92 300 6358900');
  const [transferDeskHours, setTransferDeskHours] = useState('09:00 AM - 04:00 PM (Monday to Friday)');
  const [savedSocietySuccess, setSavedSocietySuccess] = useState(false);

  // SMS Gateway state
  const [smsConfig, setSmsConfig] = useState<SMSGatewayConfig>(getSMSGatewayConfig());
  const [testMobile, setTestMobile] = useState('+923001234567');
  const [testMessage, setTestMessage] = useState('WECHS Multan Phase III: Test SMS Gateway connection successful.');
  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [savedSmsSuccess, setSavedSmsSuccess] = useState(false);

  // Database & Backup state
  const importFileInputRef = useRef<HTMLInputElement | null>(null);
  const [includeUsersInImport, setIncludeUsersInImport] = useState(true);
  const [pendingImportRaw, setPendingImportRaw] = useState<unknown>(null);
  const [pendingImportFileName, setPendingImportFileName] = useState<string>('');
  const [pendingImportSummary, setPendingImportSummary] = useState<ParsedBackupSummary | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [dbFeedback, setDbFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedHtaccess, setCopiedHtaccess] = useState(false);

  const htaccessContent = `DirectoryIndex index.html default.php index.php

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Redirect HTTP to HTTPS safely behind Hostinger hCDN proxy
  RewriteCond %{HTTPS} !=on
  RewriteCond %{HTTP:X-Forwarded-Proto} !https [NC]
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

  # Serve existing files and assets directly
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]

  # Fallback all other routes to index.html (SPA)
  RewriteRule ^ index.html [L]
</IfModule>
`;

  const handleDownloadHtaccess = () => {
    const blob = new Blob([htaccessContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = '.htaccess';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleCopyHtaccess = () => {
    navigator.clipboard?.writeText(htaccessContent);
    setCopiedHtaccess(true);
    setTimeout(() => setCopiedHtaccess(false), 2000);
  };

  const totalScannedDocs = countScannedDocumentsInBackup(
    installmentFiles,
    cashFiles,
    transferApplications
  );

  const handleExportBackup = () => {
    try {
      const backup = createDatabaseBackup();
      const jsonStr = JSON.stringify(backup, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const dateStamp = new Date().toISOString().split('T')[0];
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `wechs_phase3_backup_${dateStamp}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);

      const scannedCount = countScannedDocumentsInBackup(
        backup.data.installmentFiles,
        backup.data.cashFiles,
        backup.data.transferApplications
      );

      setDbFeedback({
        type: 'success',
        text: `Backup exported: ${backup.data.installmentFiles.length} Installment Files, ${backup.data.cashFiles.length} Cash Files, ${backup.data.appointments.length} Schedules, ${backup.data.transferApplications.length} Transfer Deeds, ${backup.data.fileCertificates.length} Certificates, and ${scannedCount} Scanned Documents.`,
      });
    } catch (err: any) {
      setDbFeedback({
        type: 'error',
        text: err?.message || 'Failed to export backup JSON.',
      });
    }
  };

  const handleSelectBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsedJson = JSON.parse(text);
      const summary = validateBackupPayload(parsedJson);
      if (!summary.valid) {
        setPendingImportRaw(null);
        setPendingImportSummary(null);
        setPendingImportFileName('');
        setDbFeedback({
          type: 'error',
          text: summary.error || 'Selected JSON file is not a valid WECHS backup.',
        });
        return;
      }

      setDbFeedback(null);
      setPendingImportRaw(parsedJson);
      setPendingImportFileName(file.name);
      setPendingImportSummary(summary);
    } catch {
      setPendingImportRaw(null);
      setPendingImportSummary(null);
      setPendingImportFileName('');
      setDbFeedback({
        type: 'error',
        text: 'Could not parse the selected file. Please choose a valid .json backup file.',
      });
    }
  };

  const handleConfirmImportBackup = () => {
    if (!pendingImportRaw) return;
    const result = onImportData(pendingImportRaw, { includeUsers: includeUsersInImport });
    setPendingImportRaw(null);
    setPendingImportSummary(null);
    setPendingImportFileName('');
    setDbFeedback({
      type: result.success ? 'success' : 'error',
      text: result.message,
    });
  };

  const handleConfirmCleanReset = () => {
    onResetData();
    setConfirmingReset(false);
    setPendingImportRaw(null);
    setPendingImportSummary(null);
    setDbFeedback({
      type: 'success',
      text: 'All modules cleanly reset to default WECHS Multan Phase III records (files, schedules, transfer deeds, certificates, SMS logs, and audit logs).',
    });
  };

  const handleSaveSociety = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSocietySuccess(true);
    setTimeout(() => setSavedSocietySuccess(false), 3000);
  };

  const handleSaveSmsConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveSMSGatewayConfig(smsConfig);
    setSavedSmsSuccess(true);
    setTimeout(() => setSavedSmsSuccess(false), 3000);
  };

  const handleSendTestSMS = async () => {
    if (!testMobile) return;
    setTestSending(true);
    setTestResult(null);

    const res = await sendSMSNotification({
      recipientType: 'Buyer',
      recipientName: 'Test Recipient',
      recipientPhone: testMobile,
      message: testMessage,
    });

    setTestSending(false);
    if (res.success) {
      setTestResult('Test SMS dispatched successfully via gateway!');
    } else {
      setTestResult(`SMS Error: ${res.error || 'Failed to dispatch'}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-md">
              <SettingsIcon className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                  System Configuration
                </span>
                <span className="text-xs text-slate-500 font-medium">WECHS Multan Phase III</span>
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                Settings &amp; Infrastructure
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => downloadLaravelHostingerZip(installmentFiles, cashFiles)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-xs transition"
            >
              <Download className="w-4 h-4" />
              <span>Download Hostinger Laravel (.zip)</span>
            </button>
            <button
              onClick={() => downloadMySQLDump(installmentFiles, cashFiles)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
            >
              <Database className="w-4 h-4 text-emerald-600" />
              <span>Download MySQL (.sql)</span>
            </button>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-100 flex-wrap">
          <button
            onClick={() => setActiveTab('society')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'society'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Society Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('sms')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'sms'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>SMS Gateway API</span>
          </button>

          <button
            onClick={() => setActiveTab('hostinger')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'hostinger'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Hostinger &amp; Laravel 11</span>
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'database'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Database &amp; Backup</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Society Profile */}
      {activeTab === 'society' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-extrabold text-slate-900">
              WECHS Multan Phase III Secretariat Particulars
            </h3>
            <p className="text-xs text-slate-500">
              Printed on official transfer deeds, slot slips, and payment receipts
            </p>
          </div>

          {savedSocietySuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Society profile updated successfully!</span>
            </div>
          )}

          <form onSubmit={handleSaveSociety} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Housing Society Name
                </label>
                <input
                  type="text"
                  value={societyName}
                  onChange={(e) => setSocietyName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phase / Sector
                </label>
                <input
                  type="text"
                  value={phaseName}
                  onChange={(e) => setPhaseName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Cooperative Registration Number
                </label>
                <input
                  type="text"
                  value={registrationNo}
                  onChange={(e) => setRegistrationNo(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Helpline / Phone Contacts
                </label>
                <input
                  type="text"
                  value={phoneContact}
                  onChange={(e) => setPhoneContact(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Official Secretariat &amp; Transfer Directorate Address
                </label>
                <input
                  type="text"
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Transfer Officer Counter Operational Hours
                </label>
                <input
                  type="text"
                  value={transferDeskHours}
                  onChange={(e) => setTransferDeskHours(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition"
              >
                <Save className="w-4 h-4" />
                <span>Save Society Profile</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: SMS Gateway API */}
      {activeTab === 'sms' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  SMS Gateway Configuration
                </h3>
                <p className="text-xs text-slate-500">
                  Auto-dispatch booking confirmation SMS to Buyer and Seller mobile numbers
                </p>
              </div>
              <button
                onClick={onOpenSMSLogs}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
              >
                View SMS Dispatch Logs
              </button>
            </div>

            {savedSmsSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>SMS Gateway settings saved successfully!</span>
              </div>
            )}

            <form onSubmit={handleSaveSmsConfig} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Gateway Mode
                  </label>
                  <select
                    value={smsConfig.gatewayProvider}
                    onChange={(e) =>
                      setSmsConfig({ ...smsConfig, gatewayProvider: e.target.value as any })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Simulation">Free Testing Mode (Live Local Simulation)</option>
                    <option value="Twilio">Twilio Cloud SMS API</option>
                    <option value="TextLocal">SMSAlert / TextLocal Pakistan</option>
                    <option value="GenericHTTP">Custom Bulk SMS HTTP Endpoint (Jazz / Telenor / Zong)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Sender ID / Masking
                  </label>
                  <input
                    type="text"
                    value={smsConfig.senderId}
                    onChange={(e) => setSmsConfig({ ...smsConfig, senderId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    placeholder="WECHS-MLT"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    API Endpoint URL
                  </label>
                  <input
                    type="url"
                    value={smsConfig.apiUrl || ''}
                    onChange={(e) => setSmsConfig({ ...smsConfig, apiUrl: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    placeholder="https://api.gateway.pk/v1/sms/send"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    API Key / Secret Token
                  </label>
                  <input
                    type="password"
                    value={smsConfig.apiKey || ''}
                    onChange={(e) => setSmsConfig({ ...smsConfig, apiKey: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    placeholder="Enter production API key provided by your telco / SMS aggregator"
                  />
                </div>

                <div className="md:col-span-2 flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="auto-sms"
                    checked={smsConfig.enabled}
                    onChange={(e) => setSmsConfig({ ...smsConfig, enabled: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <label htmlFor="auto-sms" className="text-xs font-bold text-slate-700 cursor-pointer">
                    Automatically dispatch SMS to both Buyer &amp; Seller upon Transfer Slot booking
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition"
                >
                  <Save className="w-4 h-4" />
                  <span>Save SMS Gateway Config</span>
                </button>
              </div>
            </form>
          </div>

          {/* Test SMS Dispatcher */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Test Live SMS Dispatch
            </h4>
            <p className="text-xs text-slate-500">
              Verify your mobile numbers receiving messages with immediate token response.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Test Mobile Number
                </label>
                <input
                  type="text"
                  value={testMobile}
                  onChange={(e) => setTestMobile(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono text-slate-900"
                  placeholder="+923001234567"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Message Body
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={testMessage}
                    onChange={(e) => setTestMessage(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={handleSendTestSMS}
                    disabled={testSending}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{testSending ? 'Sending...' : 'Send Test'}</span>
                  </button>
                </div>
              </div>
            </div>

            {testResult && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{testResult}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Hostinger & Laravel 11 Deployment Hub */}
      {activeTab === 'hostinger' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-extrabold text-slate-900">
              Hostinger Laravel 11 &amp; MySQL Deployment Package
            </h3>
            <p className="text-xs text-slate-500">
              Generate ready-to-run source code with migrations, models, controllers, and database dump
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <FileCode2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-indigo-950">
                    Complete Laravel 11 Hostinger ZIP
                  </h4>
                  <p className="text-[11px] text-indigo-700">
                    Includes all Phase III Transfer routes, models, migrations &amp; seeders
                  </p>
                </div>
              </div>

              <button
                onClick={() => downloadLaravelHostingerZip(installmentFiles, cashFiles)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs transition"
              >
                <Download className="w-4 h-4" />
                <span>Download Hostinger Laravel Package (.zip)</span>
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-emerald-950">
                    MySQL Database Dump (.sql)
                  </h4>
                  <p className="text-[11px] text-emerald-700">
                    Contains schemas &amp; records for Account 1 &amp; 2, files &amp; appointments
                  </p>
                </div>
              </div>

              <button
                onClick={() => downloadMySQLDump(installmentFiles, cashFiles)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition"
              >
                <Download className="w-4 h-4" />
                <span>Download MySQL Database (.sql)</span>
              </button>
            </div>
          </div>

          {/* Subdomain Connection Card for phase3.wechsmultan.pk */}
          <div className="p-5 rounded-2xl bg-[#e0fbfc]/30 border border-[#98c1d9] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#98c1d9]/50">
              <div className="flex items-center gap-2.5">
                <Globe className="w-5 h-5 text-[#3d5a80]" />
                <div>
                  <h4 className="font-black text-sm text-[#293241]">
                    Hostinger Subdomain Setup: phase3.wechsmultan.pk
                  </h4>
                  <p className="text-[11px] text-[#3d5a80]">
                    Pre-configured URL in build metadata, .htaccess SPA rewrite, and Laravel .env
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[#293241] text-[#e0fbfc] font-mono text-[11px] font-bold self-start sm:self-auto">
                https://phase3.wechsmultan.pk
              </span>
            </div>

            <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-700">
              <li>
                <strong>Link GitHub in AI Studio:</strong> Connect your GitHub repository in Google AI Studio so your updates push directly to <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">main</code>. A pre-configured workflow file (<code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">.github/workflows/deploy-hostinger.yml</code>) is already included.
              </li>
              <li>
                <strong>Add Hostinger FTP Secrets in GitHub:</strong> In your GitHub repo go to <strong>Settings &rarr; Secrets and variables &rarr; Actions</strong> and add:
                <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-1 font-mono text-[11px] bg-white p-2 rounded-lg border border-slate-200">
                  <span>HOSTINGER_FTP_SERVER</span>
                  <span>HOSTINGER_FTP_USERNAME</span>
                  <span>HOSTINGER_FTP_PASSWORD</span>
                  <span>HOSTINGER_FTP_SERVER_DIR (e.g. ./ or /public_html/phase3/)</span>
                </div>
              </li>
              <li>
                <strong>Automatic Live Updates:</strong> Whenever you push changes from AI Studio to GitHub, GitHub Actions automatically builds <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">dist/</code> (including <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">.htaccess</code>) and uploads it straight to <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">https://phase3.wechsmultan.pk</code>.
              </li>
              <li>
                <strong>Enable SSL &amp; Sync Data:</strong> Turn on Free SSL for <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">phase3.wechsmultan.pk</code> in Hostinger hPanel, then use <strong>Settings &rarr; Database &amp; Backup</strong> to export/import your JSON records.
              </li>
            </ol>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleDownloadHtaccess}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3d5a80] hover:bg-[#293241] text-white font-bold text-xs shadow-xs transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Hostinger .htaccess</span>
              </button>
              <button
                type="button"
                onClick={handleCopyHtaccess}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs transition"
              >
                <span>{copiedHtaccess ? 'Copied .htaccess!' : 'Copy .htaccess Rules'}</span>
              </button>
            </div>
          </div>

          {/* Quick Hostinger instructions */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2">
            <div className="font-bold text-slate-900 flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-600" />
              <span>Laravel + MySQL Alternative Instructions (Optional)</span>
            </div>
            <ol className="list-decimal pl-5 space-y-1.5 text-slate-600">
              <li>
                <strong>Create MySQL Database in Hostinger hPanel:</strong> Go to Databases &rarr; Management &rarr; Create new database (e.g., <code className="font-mono text-emerald-800">u123456_wechs</code>) and user.
              </li>
              <li>
                <strong>Import MySQL Dump:</strong> Open phpMyAdmin in Hostinger and import the downloaded <code className="font-mono text-emerald-800">pakestate_database_hostinger.sql</code> file.
              </li>
              <li>
                <strong>Upload Laravel ZIP:</strong> In File Manager, extract the package to your subdomain root for <code className="font-mono text-emerald-800">phase3.wechsmultan.pk</code>, and configure your database credentials in <code className="font-mono text-emerald-800">.env</code> (<code className="font-mono text-emerald-800">APP_URL=https://phase3.wechsmultan.pk</code>).
              </li>
            </ol>
          </div>
        </div>
      )}

      {/* Tab 4: Database & Backup */}
      {activeTab === 'database' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-extrabold text-slate-900">
              Data Management, JSON Backup &amp; Clean Reset
            </h3>
            <p className="text-xs text-slate-500">
              Export all records to a single JSON file from your Dev URL and import it on your Live URL, or cleanly reset all modules
            </p>
          </div>

          {dbFeedback && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-semibold flex items-start justify-between gap-3 ${
                dbFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="flex items-start gap-2">
                {dbFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <span>{dbFeedback.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setDbFeedback(null)}
                className="text-slate-400 hover:text-slate-700 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Live Module Counts */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[11px] text-slate-500 block font-semibold">Installment Files</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {installmentFiles.length}
              </span>
              <span className="text-[10px] text-slate-400">A20, B10, C7, D5</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[11px] text-slate-500 block font-semibold">Cash Files</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {cashFiles.length}
              </span>
              <span className="text-[10px] text-slate-400">Roads &amp; Mozajat</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[11px] text-slate-500 block font-semibold">Schedules</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {appointments.length}
              </span>
              <span className="text-[10px] text-slate-400">Counter Slots</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[11px] text-slate-500 block font-semibold">Transfer Deeds</span>
              <span className="text-2xl font-black text-slate-900 mt-1 block">
                {transferApplications.length}
              </span>
              <span className="text-[10px] text-slate-400">Manager &amp; Officer</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[11px] text-slate-500 block font-semibold">Certificates</span>
              <span className="text-2xl font-black text-emerald-700 mt-1 block">
                {fileCertificates.length}
              </span>
              <span className="text-[10px] text-slate-400">Issued Certs</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <span className="text-[11px] text-slate-500 block font-semibold">Scanned Docs</span>
              <span className="text-2xl font-black text-indigo-700 mt-1 block">
                {totalScannedDocs}
              </span>
              <span className="text-[10px] text-slate-400">{smsLogs.length} SMS Logs</span>
            </div>
          </div>

          {/* Export / Import Backup (.json) */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <FileJson className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900">
                    Sync Data Between URLs (JSON Export / Import)
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Includes all Installment &amp; Cash files, schedules, transfer deeds, scanned documents, certificates, SMS logs, and audit logs.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeUsersInImport}
                  onChange={(e) => setIncludeUsersInImport(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Include user accounts &amp; IP rules on import</span>
              </label>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Backup (.json)</span>
                </button>

                <input
                  ref={importFileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleSelectBackupFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => importFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition"
                >
                  <Upload className="w-4 h-4" />
                  <span>Import Backup (.json)</span>
                </button>
              </div>
            </div>

            {/* Inline Import Preview & Confirmation */}
            {pendingImportSummary?.valid && pendingImportSummary.counts && (
              <div className="p-4 rounded-xl bg-white border border-indigo-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold text-indigo-950">
                      Ready to Restore Backup: <span className="font-mono">{pendingImportFileName}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {pendingImportSummary.exportedAt
                        ? `Exported: ${new Date(pendingImportSummary.exportedAt).toLocaleString()}`
                        : 'Timestamp not recorded'}
                      {pendingImportSummary.sourceOrigin ? ` • Source: ${pendingImportSummary.sourceOrigin}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingImportRaw(null);
                      setPendingImportSummary(null);
                      setPendingImportFileName('');
                    }}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-[11px]">
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block">Installment</span>
                    <strong className="text-slate-900">{pendingImportSummary.counts.installmentFiles}</strong>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block">Cash Files</span>
                    <strong className="text-slate-900">{pendingImportSummary.counts.cashFiles}</strong>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block">Schedules</span>
                    <strong className="text-slate-900">{pendingImportSummary.counts.appointments}</strong>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block">Transfer Deeds</span>
                    <strong className="text-slate-900">{pendingImportSummary.counts.transferApplications}</strong>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block">Certificates</span>
                    <strong className="text-slate-900">{pendingImportSummary.counts.fileCertificates}</strong>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block">Scanned Docs</span>
                    <strong className="text-slate-900">{pendingImportSummary.counts.scannedDocuments}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingImportRaw(null);
                      setPendingImportSummary(null);
                      setPendingImportFileName('');
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmImportBackup}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Apply &amp; Restore Backup</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Clean Reset Section */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900">
                <strong className="block font-bold">Clean Reset to Default Records:</strong>
                Cleanly resets all Installment &amp; Cash files, scheduled counter appointments, transfer deeds, scanned documents, certificates, SMS dispatch logs, and audit logs to default WECHS Multan Phase III records (your active login stays signed in).
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              {!confirmingReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-xs transition"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Reset Database to Default</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 bg-white px-3 py-2 rounded-xl border border-red-200">
                  <span className="text-xs font-bold text-red-700">
                    Replace all current browser data with defaults?
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmCleanReset}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirm Clean Reset</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
