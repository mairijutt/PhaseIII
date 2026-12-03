import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Layers, 
  Banknote, 
  ShieldCheck, 
  CheckCircle2, 
  FileText,
  Upload,
  Eye,
  Trash2,
  X,
  Plus,
  FolderOpen
} from 'lucide-react';
import { 
  InstallmentFile, 
  CashFile, 
  InstallmentCategory, 
  PlotSize, 
  CashFileSite, 
  PLOT_SIZE_CONFIG,
  UserSession,
  ScannedDocument
} from '../../types';
import {
  CASH_FILE_NO_PREFIX,
  INSTALLMENT_FILE_NO_PREFIX,
  INSTALLMENT_FILE_NO_MIDDLE,
  buildCashFileNo,
  buildInstallmentFileNo,
  getPlotSizeLetter,
  parseCashFileNo,
  parseInstallmentFileNo,
} from '../../utils/fileNo';

interface AddFileViewProps {
  currentUser: UserSession;
  onBack: () => void;
  onSaveInstallment: (file: InstallmentFile) => void;
  onSaveCash: (file: CashFile) => void;
  initialType?: 'Installment' | 'Cash';
}

export const AddFileView: React.FC<AddFileViewProps> = ({
  currentUser,
  onBack,
  onSaveInstallment,
  onSaveCash,
  initialType = 'Installment',
}) => {
  // Main Category Dropdown: Installment File or Cash File
  const [fileCategoryType, setFileCategoryType] = useState<'Installment' | 'Cash'>(initialType);

  // If Installment File:
  // Dropdown 1: Wapda, Mapco, Govt, General Public
  const [installmentCategory, setInstallmentCategory] = useState<InstallmentCategory>('Wapda');
  // Dropdown 2: A20, B10, C7, D5
  const [installmentSize, setInstallmentSize] = useState<PlotSize>('A20');
  const [installmentRegNo, setInstallmentRegNo] = useState(() =>
    String(Math.floor(1000 + Math.random() * 9000))
  );

  // If Cash File:
  // Dropdown 1: Site -> Khanewal Road, Mattital Road, Bosan Road
  const [cashSite, setCashSite] = useState<CashFileSite>('Khanewal Road');
  // Dropdown 2 / Input: Mozajat
  const [cashMozajat, setCashMozajat] = useState('Mauza Durana Langana');
  // Dropdown 3: Size
  const [cashSizeDesc, setCashSizeDesc] = useState<PlotSize>('B10');
  const [cashEndNo, setCashEndNo] = useState(() =>
    String(Math.floor(100 + Math.random() * 900))
  );
  const [khasraNo, setKhasraNo] = useState(
    () => `${Math.floor(100 + Math.random() * 400)}/${Math.floor(1 + Math.random() * 9)}`
  );

  // Owner Details
  const [fullName, setFullName] = useState('');
  const [fatherOrHusbandName, setFatherOrHusbandName] = useState('');
  const [cnic, setCnic] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('Multan, Punjab');
  const [nomineeName, setNomineeName] = useState('');
  const [nomineeRelation, setNomineeRelation] = useState('Son');

  // Step 4: Scanned Copy of the Document(s)
  const [scannedDocs, setScannedDocs] = useState<ScannedDocument[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<{
    name: string;
    mimeType: string;
    dataUrl: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const installmentFileNo = buildInstallmentFileNo(installmentRegNo, installmentSize);
  const cashFileNo = buildCashFileNo(cashEndNo);

  // Handle default Mozajat based on selected road site
  useEffect(() => {
    if (cashSite.includes('Khanewal')) {
      setCashMozajat('Mauza Durana Langana');
    } else if (cashSite.includes('Mattital') || cashSite.includes('Matttal')) {
      setCashMozajat('Mauza Mattital');
    } else {
      setCashMozajat('Mauza Bosan');
    }
  }, [cashSite]);

  const handleFilesSelected = (filesList: FileList | null) => {
    if (!filesList || filesList.length === 0) return;

    const validFiles: File[] = [];
    for (let i = 0; i < filesList.length; i++) {
      const f = filesList[i];
      if (f.size > 8 * 1024 * 1024) {
        alert(`"${f.name}" exceeds the 8MB per-file size limit.`);
        continue;
      }
      validFiles.push(f);
    }

    if (validFiles.length === 0) return;

    Promise.all(
      validFiles.map(
        (file) =>
          new Promise<ScannedDocument | null>((resolve) => {
            const reader = new FileReader();
            reader.onload = (ev) => {
              const dataUrl = ev.target?.result as string;
              if (!dataUrl) {
                resolve(null);
                return;
              }
              resolve({
                id: `file-scan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                name: file.name,
                label: file.name.replace(/\.[^/.]+$/, ''),
                mimeType: file.type || 'application/octet-stream',
                sizeBytes: file.size,
                dataUrl,
                uploadedAt: new Date().toISOString(),
                uploadedBy: currentUser.name,
              });
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          })
      )
    ).then((results) => {
      const added = results.filter((d): d is ScannedDocument => Boolean(d));
      if (added.length > 0) {
        setScannedDocs((prev) => [...prev, ...added]);
      }
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpdateDocLabel = (docId: string, newLabel: string) => {
    setScannedDocs((prev) => prev.map((d) => (d.id === docId ? { ...d, label: newLabel } : d)));
  };

  const handleRemoveDoc = (docId: string) => {
    setScannedDocs((prev) => prev.filter((d) => d.id !== docId));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName || !cnic || !phone) {
      alert('Please fill in required owner details (Name, CNIC, Phone).');
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];

    if (fileCategoryType === 'Installment') {
      if (!installmentRegNo.trim()) {
        alert('Please enter the Registration Number for the Installment file.');
        return;
      }
      const newInstFile: InstallmentFile = {
        id: `inst-${Date.now()}`,
        fileNo: installmentFileNo,
        membershipNo: '',
        category: installmentCategory,
        size: installmentSize,
        bookingDate: todayStr,
        totalPrice: 0, // Not managing file price as instructed
        downPayment: 0,
        installmentCount: 0,
        installmentFrequency: 'Quarterly',
        status: 'Active',
        currentOwner: {
          fullName: fullName.trim(),
          fatherOrHusbandName: fatherOrHusbandName.trim() || 'N/A',
          cnic: cnic.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: 'Multan',
          nomineeName: nomineeName.trim() || 'Next of Kin',
          nomineeRelation: nomineeRelation,
        },
        installments: [],
        transferHistory: [],
        scannedDocuments: scannedDocs.length > 0 ? scannedDocs : undefined,
        notes: 'Registered via WECHS Phase III Add File Module',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      onSaveInstallment(newInstFile);
    } else {
      if (!cashEndNo.trim()) {
        alert('Please enter the File Number for the Cash file.');
        return;
      }
      const sizeDetails = PLOT_SIZE_CONFIG[cashSizeDesc];
      const newCashFile: CashFile = {
        id: `cash-${Date.now()}`,
        fileNo: cashFileNo,
        site: cashSite,
        mozajat: cashMozajat.trim() || 'Mauza Bosan',
        khasraNo: khasraNo.trim(),
        marlas: sizeDetails.marlas,
        sizeDescription: `${sizeDetails.marlas} Marla (${sizeDetails.title})`,
        dimensions: sizeDetails.typicalDimensions,
        totalCashPrice: 0, // Not managing file price as instructed
        tokenOrBayanaPaid: 0,
        remainingCashPayable: 0,
        bookingDate: todayStr,
        receiptNo: `REC-CASH-${Math.floor(10000 + Math.random() * 90000)}`,
        paymentMethod: 'Cash',
        status: 'Complete',
        registryIntiqalStatus: 'Registered / Intiqal Complete',
        possessionStatus: 'Demarcated',
        currentOwner: {
          fullName: fullName.trim(),
          fatherOrHusbandName: fatherOrHusbandName.trim() || 'N/A',
          cnic: cnic.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: 'Multan',
          nomineeName: nomineeName.trim() || 'Next of Kin',
          nomineeRelation: nomineeRelation,
        },
        transferHistory: [],
        scannedDocuments: scannedDocs.length > 0 ? scannedDocs : undefined,
        notes: 'Registered via WECHS Phase III Add File Module',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      onSaveCash(newCashFile);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-3.5 bg-[#293241] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-[#98c1d9] shrink-0" />
                <span className="font-bold text-xs truncate">{previewDoc.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
              {previewDoc.mimeType === 'application/pdf' ||
              previewDoc.name.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={previewDoc.dataUrl}
                  title={previewDoc.name}
                  className="w-full h-[72vh] rounded-lg border border-slate-300 bg-white"
                />
              ) : (
                <img
                  src={previewDoc.dataUrl}
                  alt={previewDoc.name}
                  className="max-w-full max-h-[75vh] rounded-lg shadow-md object-contain bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
      {/* Top Breadcrumb & Return Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <button 
            type="button" 
            onClick={onBack}
            className="hover:text-[#3d5a80] font-semibold transition"
          >
            Dashboard
          </button>
          <span>/</span>
          <button 
            type="button" 
            onClick={onBack}
            className="hover:text-[#3d5a80] font-semibold transition"
          >
            Files List
          </button>
          <span>/</span>
          <span className="font-bold text-[#3d5a80]">Add File Form</span>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Files List
        </button>
      </div>

      {/* Official Society Header Card with Prominent Emblem */}
      <div className="bg-gradient-to-r from-[#293241] via-[#293241] to-[#3d5a80] text-white rounded-2xl p-6 sm:p-7 shadow-md relative overflow-hidden border border-[#3d5a80]">
        <div className="absolute right-0 top-0 w-96 h-full bg-radial from-white/5 to-transparent pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-5">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-2 shadow-xl shrink-0 border-2 border-[#98c1d9] flex items-center justify-center transition-transform hover:scale-105">
              <img
                src="/assets/aistudio/PHASE-III_logo_f401bc18.png"
                alt="W.E.C.H.S. Multan Phase-III Official Emblem"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-black bg-[#ee6c4d] text-white uppercase tracking-widest mb-1 shadow-xs">
                Official Society Master Register
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Add New File Registration
              </h1>
              <p className="text-xs text-[#e0fbfc] mt-1 max-w-xl leading-relaxed">
                Wapda Employees Cooperative Housing Society (W.E.C.H.S.) Multan Phase-III. Register official quota allotment or cash road file.
              </p>
            </div>
          </div>

          <div className="sm:text-right shrink-0">
            <div className="text-[11px] font-semibold text-[#98c1d9]">Operator</div>
            <div className="text-sm font-bold text-white">{currentUser.name}</div>
            <div className="text-[10px] text-[#e0fbfc] font-mono">Role: {currentUser.role}</div>
          </div>
        </div>
      </div>

      {/* Main Registration Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: File Category & Quota Selection */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
                1
              </span>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Select File Classification &amp; Location
              </h2>
            </div>
            <span className="text-xs font-semibold text-[#0B256B] bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
              {fileCategoryType === 'Installment' ? 'Installment Quota File' : 'Cash Road Site File'}
            </span>
          </div>

          {/* Master Category Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              File Category <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFileCategoryType('Installment')}
                className={`p-4 rounded-xl border text-left transition flex items-start gap-3 ${
                  fileCategoryType === 'Installment'
                    ? 'border-[#0B256B] bg-blue-50/60 ring-2 ring-[#0B256B]/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className={`p-2.5 rounded-lg ${fileCategoryType === 'Installment' ? 'bg-[#0B256B] text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">Installment File</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Wapda, Mapco, Govt, General Public Quotas • Sizes A20, B10, C7, D5
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFileCategoryType('Cash')}
                className={`p-4 rounded-xl border text-left transition flex items-start gap-3 ${
                  fileCategoryType === 'Cash'
                    ? 'border-[#0B256B] bg-blue-50/60 ring-2 ring-[#0B256B]/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className={`p-2.5 rounded-lg ${fileCategoryType === 'Cash' ? 'bg-[#0B256B] text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">Cash File</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Khanewal Road, Mattital Road, Bosan Road • Mozajat Revenue Lands
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Conditional Fields: INSTALLMENT FILE */}
          {fileCategoryType === 'Installment' && (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="text-xs font-bold text-[#0B256B] uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#0B256B]" />
                Installment File Specifications: Quota &amp; Size
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Dropdown 1: Quota Category */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Quota Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={installmentCategory}
                    onChange={(e) => setInstallmentCategory(e.target.value as InstallmentCategory)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                  >
                    <option value="Wapda">Wapda (Water &amp; Power Dev. Authority)</option>
                    <option value="Mapco">Mapco (Multan Electric Power Co)</option>
                    <option value="Govt">Govt (Government Employees)</option>
                    <option value="General Public">General Public (Open Public)</option>
                  </select>
                </div>

                {/* Dropdown 2: Plot Size */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Plot Size <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={installmentSize}
                    onChange={(e) => setInstallmentSize(e.target.value as PlotSize)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                  >
                    <option value="A20">A — 1 Kanal (20 Marla, 50x90)</option>
                    <option value="B10">B — 10 Marla (35x65)</option>
                    <option value="C7">C — 7 Marla (30x52.5)</option>
                    <option value="D5">D — 5 Marla (25x45)</option>
                  </select>
                </div>

                {/* Structured Registration / File No */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    File / Reg No <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#0B256B]/20 focus-within:border-[#0B256B]">
                    <span className="px-2.5 py-2 bg-slate-100 border-r border-slate-200 font-mono text-[11px] font-bold text-slate-600 select-none shrink-0">
                      {INSTALLMENT_FILE_NO_PREFIX}
                    </span>
                    <input
                      type="text"
                      value={installmentRegNo}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val.toUpperCase().includes('NO.WECHSM/APPLICATION/REG.NO:')) {
                          const parsed = parseInstallmentFileNo(val);
                          setInstallmentRegNo(parsed.regNo);
                          if (parsed.size) setInstallmentSize(parsed.size);
                        } else {
                          setInstallmentRegNo(val);
                        }
                      }}
                      placeholder="1961"
                      className="min-w-[68px] w-full px-2.5 py-2 text-xs font-mono font-black text-slate-900 bg-white focus:outline-hidden"
                      required
                    />
                    <span className="px-2.5 py-2 bg-slate-100 border-l border-slate-200 font-mono text-[11px] font-black text-[#0B256B] select-none shrink-0">
                      {INSTALLMENT_FILE_NO_MIDDLE}
                      {getPlotSizeLetter(installmentSize)}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono mt-1">
                    Final File No: <strong className="text-slate-800">{installmentFileNo}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Conditional Fields: CASH FILE */}
          {fileCategoryType === 'Cash' && (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="text-xs font-bold text-[#0B256B] uppercase tracking-wider flex items-center gap-1.5">
                <Banknote className="w-4 h-4 text-[#0B256B]" />
                Cash File Specifications: Site &amp; Mozajat
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Dropdown 1: Road Site */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Road Site Location <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={cashSite}
                    onChange={(e) => setCashSite(e.target.value as CashFileSite)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                  >
                    <option value="Khanewal Road">Khanewal Road</option>
                    <option value="Mattital Road">Mattital Road</option>
                    <option value="Bosan Road">Bosan Road</option>
                  </select>
                </div>

                {/* Dropdown 2: Mozajat */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mozajat (Revenue Mauza) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={cashMozajat}
                    onChange={(e) => setCashMozajat(e.target.value)}
                    placeholder="e.g. Mauza Bosan, Mauza Durana"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                    required
                  />
                </div>

                {/* Dropdown 3: Size */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Plot Size <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={cashSizeDesc}
                    onChange={(e) => setCashSizeDesc(e.target.value as PlotSize)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                  >
                    <option value="A20">A — 1 Kanal (20 Marla)</option>
                    <option value="B10">B — 10 Marla</option>
                    <option value="C7">C — 7 Marla</option>
                    <option value="D5">D — 5 Marla</option>
                  </select>
                </div>

                {/* Structured Cash File No */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cash File No <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#0B256B]/20 focus-within:border-[#0B256B]">
                    <span className="px-2.5 py-2 bg-slate-100 border-r border-slate-200 font-mono text-[11px] font-bold text-slate-600 select-none shrink-0">
                      {CASH_FILE_NO_PREFIX}
                    </span>
                    <input
                      type="text"
                      value={cashEndNo}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val.toUpperCase().includes('NO.WECHSM/PHASE-III/')) {
                          setCashEndNo(parseCashFileNo(val).endNo);
                        } else {
                          setCashEndNo(val);
                        }
                      }}
                      placeholder="123"
                      className="min-w-[68px] w-full px-2.5 py-2 text-xs font-mono font-black text-slate-900 bg-white focus:outline-hidden"
                      required
                    />
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono mt-1">
                    Final File No: <strong className="text-slate-800">{cashFileNo}</strong>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Khasra / Khewat Number (Revenue Record)
                  </label>
                  <input
                    type="text"
                    value={khasraNo}
                    onChange={(e) => setKhasraNo(e.target.value)}
                    placeholder="e.g. 214/14/2"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono text-slate-800"
                  />
                </div>
                <div className="flex items-center gap-2 pt-5 text-xs text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Immediate registry / intiqal eligible for possession upon transfer</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Allottee / Owner Particulars */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              2
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Allottee / Registered Owner Particulars
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Muhammad Aslam"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Father or Husband Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={fatherOrHusbandName}
                onChange={(e) => setFatherOrHusbandName(e.target.value)}
                placeholder="e.g. Haji Abdul Rasheed"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                CNIC (National ID Card No) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="36302-XXXXXXX-X"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Phone No (For SMS Dispatch) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-XXXXXXX"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white font-mono text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Permanent Residential Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House #, Street, Colony, City"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
                required
              />
            </div>
          </div>
        </div>

        {/* Step 3: Nominee / Next of Kin */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold">
              3
            </span>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Nominee / Next of Kin Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nominee Full Name
              </label>
              <input
                type="text"
                value={nomineeName}
                onChange={(e) => setNomineeName(e.target.value)}
                placeholder="e.g. Tariq Mehmood"
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Relationship with Allottee
              </label>
              <select
                value={nomineeRelation}
                onChange={(e) => setNomineeRelation(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0B256B]/20 focus:border-[#0B256B]"
              >
                <option value="Son">Son</option>
                <option value="Daughter">Daughter</option>
                <option value="Wife">Wife</option>
                <option value="Husband">Husband</option>
                <option value="Brother">Brother</option>
                <option value="Sister">Sister</option>
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 4: Scanned Copy of the Document */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0B256B] text-white flex items-center justify-center text-xs font-bold shrink-0">
                4
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-[#ee6c4d]" />
                  <span>Scanned Copy of the Document</span>
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Attach scanned copies of allotment letter, original file form, CNIC, or revenue record (JPG, PNG, WEBP, PDF — Max 8MB each)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3d5a80] hover:bg-[#293241] text-white text-xs font-bold shrink-0 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload Scanned Copy</span>
            </button>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition ${
              isDragging
                ? 'border-[#ee6c4d] bg-[#ee6c4d]/5'
                : 'border-[#98c1d9] bg-slate-50/70 hover:bg-[#e0fbfc]/20 hover:border-[#3d5a80]'
            }`}
          >
            <Upload className="w-7 h-7 text-[#3d5a80] mx-auto mb-2" />
            <div className="text-xs font-bold text-[#293241]">
              Click to browse or drag &amp; drop scanned file document(s)
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Supports single or multiple PDF, JPG, JPEG, PNG, WEBP files
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="application/pdf,image/jpeg,image/jpg,image/png,image/webp"
            onChange={(e) => handleFilesSelected(e.target.files)}
            className="hidden"
          />

          {scannedDocs.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <div className="text-xs font-bold text-[#293241]">
                Attached Scanned Document(s) ({scannedDocs.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {scannedDocs.map((doc) => {
                  const isPdf =
                    doc.mimeType === 'application/pdf' || doc.name.toLowerCase().endsWith('.pdf');
                  return (
                    <div
                      key={doc.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3"
                    >
                      <div className="w-12 h-14 rounded-lg bg-white border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center">
                        {isPdf ? (
                          <FileText className="w-6 h-6 text-[#ee6c4d]" />
                        ) : (
                          <img
                            src={doc.dataUrl}
                            alt={doc.label}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <input
                          type="text"
                          value={doc.label}
                          onChange={(e) => handleUpdateDocLabel(doc.id, e.target.value)}
                          placeholder="Document title (e.g. Allotment Letter)"
                          className="w-full px-2 py-1 text-xs font-bold text-[#293241] bg-white border border-slate-300 rounded focus:outline-hidden focus:ring-2 focus:ring-[#3d5a80]/20"
                        />
                        <div className="text-[10px] text-slate-500 truncate font-mono">
                          {doc.name} • {formatFileSize(doc.sizeBytes)}
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewDoc({
                              name: doc.label || doc.name,
                              mimeType: doc.mimeType,
                              dataUrl: doc.dataUrl,
                            })
                          }
                          className="p-1.5 rounded-lg bg-[#e0fbfc] text-[#3d5a80] hover:bg-[#98c1d9]/40 transition"
                          title="Preview Document"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveDoc(doc.id)}
                          className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                          title="Remove Document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Submission Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>File will be registered in Multan Phase-III master records. Ready for transfer anytime.</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#3d5a80] hover:bg-[#293241] text-white text-xs font-bold shadow-md transition"
            >
              <Save className="w-4 h-4" />
              Save &amp; Register File
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
