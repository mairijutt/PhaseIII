import { PlotSize } from '../types';

export const CASH_FILE_NO_PREFIX = 'No.WECHSM/Phase-III/';
export const INSTALLMENT_FILE_NO_PREFIX = 'No.WECHSM/Application/Reg.NO:';
export const INSTALLMENT_FILE_NO_MIDDLE = '-WAPDA-';

export type PlotSizeLetter = 'A' | 'B' | 'C' | 'D';

export const getPlotSizeLetter = (size: PlotSize): PlotSizeLetter => {
  switch (size) {
    case 'A20':
      return 'A';
    case 'B10':
      return 'B';
    case 'C7':
      return 'C';
    case 'D5':
      return 'D';
  }
};

export const getPlotSizeFromLetter = (letter: string): PlotSize | null => {
  switch (letter.trim().toUpperCase()) {
    case 'A':
      return 'A20';
    case 'B':
      return 'B10';
    case 'C':
      return 'C7';
    case 'D':
      return 'D5';
    default:
      return null;
  }
};

export const buildInstallmentFileNo = (regNumber: string, size: PlotSize): string => {
  const cleanNum = regNumber.trim();
  return `${INSTALLMENT_FILE_NO_PREFIX}${cleanNum}${INSTALLMENT_FILE_NO_MIDDLE}${getPlotSizeLetter(size)}`;
};

export const buildCashFileNo = (endNumber: string): string => {
  const cleanNum = endNumber.trim();
  return `${CASH_FILE_NO_PREFIX}${cleanNum}`;
};

export const parseInstallmentFileNo = (
  fileNo?: string
): { regNo: string; size?: PlotSize; isFormatted: boolean } => {
  const trimmed = (fileNo || '').trim();
  if (!trimmed) return { regNo: '', isFormatted: false };

  const match = trimmed.match(/^No\.WECHSM\/Application\/Reg\.NO:(.*?)-WAPDA-([ABCD])$/i);
  if (match) {
    return {
      regNo: match[1].trim(),
      size: getPlotSizeFromLetter(match[2]) ?? undefined,
      isFormatted: true,
    };
  }

  // Fallback for legacy file numbers such as "WPD-A20-0104"
  const legacyMatch = trimmed.match(/^[A-Z]+-([ABCD])\d+-([A-Za-z0-9]+)$/i);
  if (legacyMatch) {
    return {
      regNo: legacyMatch[2].trim(),
      size: getPlotSizeFromLetter(legacyMatch[1]) ?? undefined,
      isFormatted: false,
    };
  }

  const trailingDigits = trimmed.match(/(\d+)\s*$/);
  return {
    regNo: trailingDigits ? trailingDigits[1] : trimmed,
    isFormatted: false,
  };
};

export const parseCashFileNo = (fileNo?: string): { endNo: string; isFormatted: boolean } => {
  const trimmed = (fileNo || '').trim();
  if (!trimmed) return { endNo: '', isFormatted: false };

  const match = trimmed.match(/^No\.WECHSM\/Phase-III\/(.*)$/i);
  if (match) {
    return {
      endNo: match[1].trim(),
      isFormatted: true,
    };
  }

  // Fallback for legacy file numbers such as "CF-BOS-0081"
  const trailingDigits = trimmed.match(/(\d+)\s*$/);
  return {
    endNo: trailingDigits ? trailingDigits[1] : trimmed,
    isFormatted: false,
  };
};
