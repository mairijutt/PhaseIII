import React, { useState } from 'react';
import { X, MessageSquare, Send, CheckCircle2, Phone, Settings, RefreshCw, Smartphone } from 'lucide-react';
import { SMSLog } from '../../types';
import { getSMSConfig, saveSMSConfig, SMSGatewayConfig } from '../../services/smsService';

interface SMSLogsModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: SMSLog[];
}

export const SMSLogsModal: React.FC<SMSLogsModalProps> = ({
  isOpen,
  onClose,
  logs,
}) => {
  const [activeTab, setActiveTab] = useState<'logs' | 'config'>('logs');
  const [config, setConfig] = useState<SMSGatewayConfig>(getSMSConfig());
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen) return null;

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveSMSConfig(config);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">
                  WECHS Multan SMS Gateway &amp; Dispatch Logs
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {logs.length} Sent
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Automated SMS notifications dispatched to Buyer and Seller mobile numbers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="px-6 pt-3 border-b border-slate-200 bg-slate-50 flex items-center gap-4 text-xs">
          <button
            onClick={() => setActiveTab('logs')}
            className={`pb-2.5 font-bold transition border-b-2 ${
              activeTab === 'logs'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Live Dispatched Messages ({logs.length})
          </button>
          <button
            onClick={() => setActiveTab('config')}
            className={`pb-2.5 font-bold transition border-b-2 flex items-center gap-1.5 ${
              activeTab === 'config'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            SMS Gateway API Settings
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto text-xs space-y-4">
          {activeTab === 'logs' ? (
            logs.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-2">
                <Smartphone className="w-10 h-10 mx-auto text-slate-300" />
                <p>No SMS sent yet. When transfer slots are booked, messages appear here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 hover:bg-slate-50 transition"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.recipientType === 'Buyer'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {log.recipientType}
                        </span>
                        <strong className="text-slate-900 text-sm">{log.recipientName}</strong>
                        <span className="font-mono text-slate-600 font-bold flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {log.recipientPhone}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {new Date(log.sentAt).toLocaleString()}
                      </div>
                    </div>

                    <p className="p-2.5 rounded-lg bg-white border border-slate-200 font-mono text-[11px] text-slate-800 leading-relaxed">
                      {log.message}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                      <span>Gateway: <strong>{log.gateway}</strong></span>
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        {log.status} ({log.deliveryResponseCode})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
                <strong>Pluggable SMS Gateway:</strong> By default, the system runs with the <strong>Free Simulator Gateway</strong> so you can test appointment slot SMS immediately without cost. You can plug in your own SMS provider API (Telenor, Jazz, Twilio, Zong, or local HTTP API) below.
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Gateway Provider</label>
                <select
                  value={config.gatewayProvider}
                  onChange={(e) => setConfig({ ...config, gatewayProvider: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-800"
                >
                  <option value="Simulation">Simulation Mode (Built-in Free Test Gateway)</option>
                  <option value="GenericHTTP">Generic Pakistan Telecom HTTP REST API</option>
                  <option value="TextLocal">TextLocal API</option>
                  <option value="Twilio">Twilio SMS API</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">API Endpoint URL</label>
                <input
                  type="text"
                  value={config.apiUrl}
                  onChange={(e) => setConfig({ ...config, apiUrl: e.target.value })}
                  placeholder="https://api.gateway.pk/v1/sms/send"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">API Key / Token</label>
                <input
                  type="password"
                  value={config.apiKey}
                  onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                  placeholder="Your API Key"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Masking / Sender ID</label>
                <input
                  type="text"
                  value={config.senderId}
                  onChange={(e) => setConfig({ ...config, senderId: e.target.value })}
                  placeholder="e.g. WECHS-PH3"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-800"
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                {isSaved && (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    Gateway Configuration Saved!
                  </span>
                )}
                <button
                  type="submit"
                  className="ml-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition"
                >
                  Save Gateway Settings
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
