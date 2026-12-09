export function formatCurrencyVnd(amount: number | null | undefined): string {
  const safe = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0;
  return `${Math.round(safe).toLocaleString('vi-VN')} đ`;
}

export function formatPriceRange(
  minPrice?: number | null,
  maxPrice?: number | null
): string {
  if (typeof minPrice !== 'number' && typeof maxPrice !== 'number') {
    return 'Đang cập nhật giá';
  }
  const min = typeof minPrice === 'number' ? minPrice : maxPrice ?? 0;
  const max = typeof maxPrice === 'number' ? maxPrice : minPrice ?? 0;
  if (min === max) {
    return formatCurrencyVnd(min);
  }
  return `Từ ${Math.round(min).toLocaleString('vi-VN')} đ - ${Math.round(max).toLocaleString('vi-VN')} đ`;
}

const WEEKDAYS_VI = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

export function formatEventDateFull(
  isoDate?: string | null,
  fallbackTime?: string | null
): string {
  if (!isoDate) return fallbackTime || 'Đang cập nhật lịch';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return fallbackTime || isoDate;

  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const weekday = WEEKDAYS_VI[date.getDay()];

  return `${hh}:${min} · ${weekday}, ${dd}/${mm}/${yyyy}`;
}

export function formatEventDateShort(isoDate?: string | null): string {
  if (!isoDate) return 'Đang cập nhật';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;

  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${hh}:${min} · ${dd}/${mm}/${yyyy}`;
}

/**
 * Figma admin tables (Frame 14): "19/12/2026 19:30 – Thứ Bảy".
 */
export function formatAdminEventDate(isoDate?: string | null): string {
  if (!isoDate) return 'Đang cập nhật';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;

  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy} ${hh}:${min} – ${WEEKDAYS_VI[date.getDay()]}`;
}

/** Masks a bank account number to its last 4 digits: "•••• 4826" (Frame 18/19). */
export function maskBankAccountNo(accNo?: string | null): string {
  if (!accNo) return '—';
  const clean = accNo.replace(/\s+/g, '');
  if (clean.length <= 4) return clean;
  return `•••• ${clean.slice(-4)}`;
}

export function formatOrderCreatedAt(isoDate?: string | null): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;

  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} · ${hh}:${min}`;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function normalizeAccountName(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes text for Vietnamese search: NFD + strip combining marks +
 * đ/Đ → d, lowercased. Both the query and the searched text must go
 * through this before `includes`, otherwise the same word can miss:
 * "Hội" stored as precomposed U+1ED9 (ộ) does NOT match "Hội" typed as
 * decomposed o + U+0323 + U+0302, even though they render identically.
 * As a bonus, typing without diacritics ("Hoi") also finds "Hội".
 */
export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export interface ParsedSeat {
  row: string;
  col: number;
  colLabel: string;
}

/**
 * Parses seat_number like "A1", "A05", "AA12" into row and column.
 */
export function parseSeatLabel(seatNumber: string): ParsedSeat | null {
  const match = seatNumber.trim().match(/^([A-Za-z]+)-?(\d+)$/);
  if (!match) return null;
  const row = match[1].toUpperCase();
  const col = parseInt(match[2], 10);
  return {
    row,
    col,
    colLabel: String(col).padStart(2, '0'),
  };
}

/**
 * Compares row labels A..Z before AA..ZZ.
 */
export function compareSeatRows(rowA: string, rowB: string): number {
  if (rowA.length !== rowB.length) {
    return rowA.length - rowB.length;
  }
  return rowA.localeCompare(rowB);
}

export function maskAccountNumber(accNo: string): string {
  const clean = accNo.replace(/\s+/g, '');
  return clean.replace(/(.{4})/g, '$1 ').trim();
}
