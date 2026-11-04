import React from 'react';
import { X, Printer, Calendar, Clock, MapPin, Building2, CheckCircle2, QrCode } from 'lucide-react';
import { TransferAppointment } from '../types';
import { formatPKR } from '../services/storageService';

interface PrintAppointmentSlipModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: TransferAppointment;
}

export const PrintAppointmentSlipModal: React.FC<PrintAppointmentSlipModalProps> = ({
  isOpen,
  onClose,
  appointment,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[96vh] print:max-h-none print:shadow-none print:border-none">
        {/* Top Control Bar (Hidden on print) */}
        <div className="px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-indigo-400" />
            <span className="font-bold text-sm">Official Transfer Hearing Appointment Slip / Gate Pass</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition"
            >
              <Printer className="w-4 h-4" />
              Print / Save as PDF
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Slip Body */}
        <div className="p-8 overflow-y-auto print:p-0 print:overflow-visible space-y-5 text-xs text-slate-800">
          {/* Header */}
          <div className="text-center pb-4 border-b-2 border-slate-900 space-y-1">
            <div className="flex items-center justify-center gap-2 text-indigo-900 font-extrabold text-xs uppercase tracking-widest">
              <span>Government Registered Housing Scheme</span>
            </div>
            <h1 className="text-2xl font-black text-slate-950 uppercase tracking-tight">
              PAKESTATE HOUSING AUTHORITY
            </h1>
            <p className="text-xs text-slate-600 font-medium">
              Directorate of Land Transfer, Biometrics &amp; Ownership Mutation • Multan Region
            </p>
            <div className="inline-block px-4 py-1 rounded bg-indigo-950 text-white font-bold uppercase tracking-widest text-[11px] mt-2">
              OFFICIAL TRANSFER HEARING PASS &amp; APPOINTMENT SLIP
            </div>
          </div>

          {/* Appointment Header Bar */}
          <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] text-indigo-700 uppercase font-bold tracking-wider block">Appointment Token #</span>
              <span className="font-mono text-xl font-extrabold text-indigo-950">{appointment.appointmentNo}</span>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-[10px] text-indigo-700 uppercase font-bold tracking-wider block">Priority Classification</span>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-600 text-white">
                {appointment.priority}
              </span>
            </div>
          </div>

          {/* Date, Time Slot, and Counter */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border border-slate-300 p-4 rounded-xl bg-slate-50">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold block">Hearing Date</span>
              <div className="font-bold text-sm text-slate-900 mt-0.5">{appointment.scheduledDate}</div>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold block">Scheduled Time Slot</span>
              <div className="font-bold text-sm text-indigo-900 mt-0.5">{appointment.timeSlot}</div>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold block">Designated Counter</span>
              <div className="font-bold text-slate-900 mt-0.5">{appointment.counterOrBranch}</div>
            </div>
          </div>

          {/* File Particulars */}
          <div className="border border-slate-300 p-4 rounded-xl space-y-2">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
              Plot &amp; File Particulars
            </span>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-500">File Number:</span>{' '}
                <strong className="font-mono text-emerald-800 text-sm">{appointment.fileNo}</strong>
              </div>
              <div>
                <span className="text-slate-500">Category / Site:</span>{' '}
                <strong className="text-slate-800">{appointment.fileCategoryOrSite}</strong>
              </div>
              <div>
                <span className="text-slate-500">File Type:</span>{' '}
                <strong className="text-slate-800">{appointment.fileType} File</strong>
              </div>
              <div>
                <span className="text-slate-500">Hearing Officer:</span>{' '}
                <strong className="text-slate-800">{appointment.hearingOfficer}</strong>
              </div>
            </div>
          </div>

          {/* Transferor & Transferee Comparison Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Transferor (Seller) */}
            <div className="p-3.5 rounded-xl border border-slate-300 bg-slate-50 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Transferor (Current Allottee)
              </span>
              <div className="font-bold text-sm text-slate-900">{appointment.sellerOwner.fullName}</div>
              <div className="text-slate-600">S/O: {appointment.sellerOwner.fatherOrHusbandName}</div>
              <div className="font-mono font-bold text-slate-800">CNIC: {appointment.sellerOwner.cnic}</div>
              <div className="text-slate-600 font-mono">Cell: {appointment.sellerOwner.phone}</div>
            </div>

            {/* Transferee (Purchaser) */}
            <div className="p-3.5 rounded-xl border border-indigo-300 bg-indigo-50/40 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                Transferee (Purchaser)
              </span>
              <div className="font-bold text-sm text-indigo-950">{appointment.buyerOwner.fullName}</div>
              <div className="text-slate-600">S/O: {appointment.buyerOwner.fatherOrHusbandName}</div>
              <div className="font-mono font-bold text-indigo-950">CNIC: {appointment.buyerOwner.cnic}</div>
              <div className="text-slate-600 font-mono">Cell: {appointment.buyerOwner.phone}</div>
            </div>
          </div>

          {/* Mandatory Documents Checklist */}
          <div className="border border-slate-300 p-4 rounded-xl space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 block">
              Required Documents to Present at Counter
            </span>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-slate-700 list-disc list-inside">
              <li>Original File Intimation &amp; Allotment Letter</li>
              <li>Valid Original CNIC of Transferor (Seller)</li>
              <li>Valid Original CNIC of Transferee (Buyer)</li>
              <li>4 Passport Size Color Photographs of Both Parties</li>
              <li>Paid Transfer Fee Challan ({formatPKR(appointment.transferFee)})</li>
              <li>Registered Legal Affidavit ({appointment.affidavitNo})</li>
            </ul>
          </div>

          {/* Barcode & Verification Footer */}
          <div className="pt-4 border-t border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <div className="font-mono font-bold tracking-widest text-sm text-slate-900">
                ||| | ||||| || |||| || ||||| ||| ||||
              </div>
              <div className="text-[9px] text-slate-400 font-mono mt-0.5">
                VERIFICATION TOKEN: {appointment.appointmentNo}
              </div>
            </div>

            <div className="text-center sm:text-right">
              <div className="w-40 border-b border-slate-700 mb-1" />
              <span className="text-[10px] font-bold text-slate-700">Director Transfer &amp; Mutation</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
