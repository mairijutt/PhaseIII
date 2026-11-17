import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, X, AlertCircle, CheckCircle2, Video, VideoOff } from 'lucide-react';

interface WebcamPhotoCaptureProps {
  label: string;
  photoUrl?: string;
  onPhotoCaptured: (dataUrl: string) => void;
  onPhotoRemoved: () => void;
  required?: boolean;
  disabled?: boolean;
  roleHint?: string;
}

export const WebcamPhotoCapture: React.FC<WebcamPhotoCaptureProps> = ({
  label,
  photoUrl,
  onPhotoCaptured,
  onPhotoRemoved,
  required = false,
  disabled = false,
  roleHint,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
    setIsStarting(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (disabled && isCameraOpen) {
      stopCamera();
    }
  }, [disabled]);

  const startCamera = async () => {
    if (disabled) return;
    setCameraError(null);
    setIsStarting(true);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setIsStarting(false);
      setCameraError(
        'Webcam API is unavailable in this browser context. Please allow camera access over HTTPS/localhost.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setIsCameraOpen(true);
      setIsStarting(false);

      // Attach stream after render commits video element
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {
            // Autoplay fallback handled by muted + playsInline
          });
        }
      });
    } catch (err: any) {
      setIsStarting(false);
      const message =
        err?.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow webcam access in your browser to capture photograph.'
          : err?.name === 'NotFoundError'
          ? 'No webcam detected on this workstation. Connect a webcam and try again.'
          : 'Unable to start webcam. Ensure no other app is using the camera.';
      setCameraError(message);
    }
  };

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError('Webcam frame is not ready yet. Please wait a second and try again.');
      return;
    }

    const canvas = document.createElement('canvas');
    // Passport portrait crop/aspect ratio 4:5 centered from live webcam
    const targetW = 400;
    const targetH = 480;
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const targetRatio = targetW / targetH;
    const videoRatio = vw / vh;

    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;

    if (videoRatio > targetRatio) {
      sw = vh * targetRatio;
      sx = (vw - sw) / 2;
    } else {
      sh = vw / targetRatio;
      sy = (vh - sh) / 2;
    }

    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, targetW, targetH);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    onPhotoCaptured(dataUrl);
    stopCamera();
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-bold text-[#293241]">
          {label} {required && <span className="text-[#ee6c4d]">*</span>}
        </label>
        {roleHint && (
          <span className="text-[10px] text-[#3d5a80] font-semibold bg-[#e0fbfc] px-2 py-0.5 rounded border border-[#98c1d9]">
            {roleHint}
          </span>
        )}
      </div>

      {isCameraOpen ? (
        <div className="rounded-xl border-2 border-[#3d5a80] bg-[#293241] p-3 space-y-3 shadow-md">
          <div className="relative rounded-lg overflow-hidden bg-black aspect-[4/3] max-h-64 mx-auto flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 pointer-events-none border-2 border-dashed border-[#98c1d9]/60 m-4 rounded-lg" />
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              LIVE WEBCAM
            </span>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleCapture}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ee6c4d] hover:bg-[#e05837] text-white text-xs font-black shadow-md transition"
            >
              <Camera className="w-4 h-4" />
              <span>Capture Photo</span>
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold transition"
            >
              <VideoOff className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      ) : photoUrl ? (
        <div className="relative rounded-xl border-2 border-[#98c1d9] bg-[#e0fbfc]/30 p-2.5 flex items-center gap-3.5 transition">
          <div className="w-20 h-24 rounded-lg bg-white overflow-hidden border border-slate-300 shadow-xs shrink-0 flex items-center justify-center">
            <img src={photoUrl} alt={label} className="w-full h-full object-cover" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#3d5a80]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">Webcam Photograph Captured</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Live counter snapshot ready for transfer deed printing.
            </p>

            {!disabled && (
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#3d5a80] hover:bg-[#293241] text-white text-[11px] font-bold shadow-2xs transition"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Retake via Webcam</span>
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
        <div className="border-2 border-dashed border-[#98c1d9] rounded-xl p-4 text-center bg-slate-50/70 space-y-2">
          <div className="w-10 h-10 rounded-full bg-[#e0fbfc] text-[#3d5a80] mx-auto flex items-center justify-center shadow-2xs">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#293241]">
              Live Webcam Capture Only
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Capture photograph directly using workstation webcam (image browse disabled)
            </p>
          </div>
          {!disabled && (
            <button
              type="button"
              onClick={startCamera}
              disabled={isStarting}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3d5a80] hover:bg-[#293241] text-white text-xs font-bold shadow-xs transition"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isStarting ? 'Starting Webcam...' : 'Open Webcam & Capture'}</span>
            </button>
          )}
        </div>
      )}

      {cameraError && (
        <div className="flex items-start gap-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px] font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
          <div className="flex-1">
            <span>{cameraError}</span>
          </div>
        </div>
      )}
    </div>
  );
};
