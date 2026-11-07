import React, { useRef, useState } from 'react';
import { Upload, X, RefreshCw, Camera, AlertCircle, CheckCircle2 } from 'lucide-react';

interface PhotoUploaderProps {
  label: string;
  sublabel?: string;
  photoUrl?: string;
  onPhotoUploaded: (dataUrl: string) => void;
  onPhotoRemoved: () => void;
  required?: boolean;
  disabled?: boolean;
  roleHint?: string;
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  label,
  sublabel = 'JPG, JPEG, PNG, or WEBP (Max 5MB)',
  photoUrl,
  onPhotoUploaded,
  onPhotoRemoved,
  required = false,
  disabled = false,
  roleHint,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

  const handleProcessFile = (file: File) => {
    setError(null);

    // Validate type
    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setError('Invalid format: Only JPG, JPEG, PNG, and WEBP images are supported.');
      return;
    }

    // Validate size
    if (file.size > MAX_FILE_SIZE) {
      setError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max allowed size is 5MB.`);
      return;
    }

    // Read as Base64 Data URL
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        onPhotoUploaded(result);
      }
    };
    reader.onerror = () => {
      setError('Error reading photograph. Please try another image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
    // reset input so the same file can be re-selected if replaced
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-[#293241]">
          {label} {required && <span className="text-[#ee6c4d]">*</span>}
        </label>
        {roleHint && (
          <span className="text-[10px] text-[#3d5a80] font-semibold bg-[#e0fbfc] px-2 py-0.5 rounded border border-[#98c1d9]">
            {roleHint}
          </span>
        )}
      </div>

      {photoUrl ? (
        /* Preview with Action Controls */
        <div className="relative rounded-xl border-2 border-[#98c1d9] bg-[#e0fbfc]/30 p-2.5 flex items-center gap-3.5 transition">
          <div className="w-20 h-24 rounded-lg bg-white overflow-hidden border border-slate-300 shadow-xs shrink-0 flex items-center justify-center relative group">
            <img
              src={photoUrl}
              alt={label}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-[#293241]/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
              <Camera className="w-5 h-5 text-white" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#3d5a80]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">Photograph Attached</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Verified &amp; ready for legal transfer deed printing and biometric record.
            </p>

            {!disabled && (
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#3d5a80] hover:bg-[#293241] text-white text-[11px] font-bold shadow-2xs transition"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Replace Photo</span>
                </button>
                <button
                  type="button"
                  onClick={onPhotoRemoved}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-red-300 bg-white hover:bg-red-50 text-red-600 text-[11px] font-bold transition"
                >
                  <X className="w-3 h-3" />
                  <span>Remove</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Dropzone Upload Button */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
            isDragging
              ? 'border-[#ee6c4d] bg-[#ee6c4d]/5'
              : 'border-[#98c1d9] bg-slate-50/70 hover:bg-[#e0fbfc]/20 hover:border-[#3d5a80]'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className="w-10 h-10 rounded-full bg-[#e0fbfc] text-[#3d5a80] mx-auto flex items-center justify-center mb-2 shadow-2xs">
            <Camera className="w-5 h-5" />
          </div>
          <div className="text-xs font-bold text-[#293241]">
            <span>Click to upload</span> or drag and drop
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">{sublabel}</p>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />

      {/* Validation Error Message */}
      {error && (
        <div className="flex items-center gap-1.5 p-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px] font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
