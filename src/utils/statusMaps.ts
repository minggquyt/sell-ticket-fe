import type { AdminTicketStatus } from '../types/admin';
import type { OrderStatus } from '../types/order';
import type { SeatStatus } from '../types/event';

export const MAX_TICKETS_PER_SESSION = 4;

export interface StatusBadgeStyle {
  label: string;
  bg: string;
  color: string;
  border?: string;
}

export const ORDER_STATUS_META: Record<OrderStatus, StatusBadgeStyle> = {
  PAYMENT_PROCESSING: {
    label: 'Đang thanh toán',
    bg: '#28294f',
    color: '#c6c7ff',
  },
  SUCCESS: {
    label: 'Thành công',
    bg: '#17372f',
    color: '#9ff1bd',
  },
  FAILED: {
    label: 'Thất bại',
    bg: '#40232d',
    color: '#ffb7bf',
  },
  CANCELLED: {
    label: 'Đã hủy',
    bg: '#40232d',
    color: '#ffb7bf',
  },
  EXPIRED: {
    label: 'Hết hạn',
    bg: '#292f40',
    color: '#d0d7e9',
  },
  REFUND_PENDING: {
    label: 'Chờ hoàn tiền',
    bg: '#462f20',
    color: '#ffcb84',
  },
  REFUNDED: {
    label: 'Đã hoàn tiền',
    bg: '#17373e',
    color: '#a9e8ea',
  },
};

export const SEAT_STATUS_LABELS: Record<SeatStatus, string> = {
  AVAILABLE: 'Ghế trống',
  RESERVED: 'Đang giữ chỗ',
  PAYMENT_PROCESSING: 'Đang thanh toán',
  SOLD: 'Đã bán',
};

/** Ticket status badges for the admin ticket table (api-schema §5.1). */
export const ADMIN_TICKET_STATUS_META: Record<AdminTicketStatus, StatusBadgeStyle> = {
  paid: { label: 'Đã thanh toán', bg: '#17372f', color: '#9ff1bd' },
  cancelled: { label: 'Đã hủy', bg: '#40232d', color: '#ffb7bf' },
  refund_pending: { label: 'Chờ hoàn tiền', bg: '#462f20', color: '#ffcb84' },
  refunded: { label: 'Đã hoàn tiền', bg: '#17373e', color: '#a9e8ea' },
  processing: { label: 'Đang xử lý', bg: '#28294f', color: '#c6c7ff' },
};

export interface BankDirectoryItem {
  bankBin: string;
  bankShortName: string;
  bankName: string;
  bankLogo: string;
}

export const VIETQR_BANKS: BankDirectoryItem[] = [
  {
    bankBin: '970422',
    bankShortName: 'MB Bank',
    bankName: 'Ngân hàng TMCP Quân đội',
    bankLogo: 'https://api.vietqr.io/img/MB.png',
  },
  {
    bankBin: '970436',
    bankShortName: 'Vietcombank',
    bankName: 'Ngân hàng TMCP Ngoại thương Việt Nam',
    bankLogo: 'https://api.vietqr.io/img/VCB.png',
  },
  {
    bankBin: '970407',
    bankShortName: 'Techcombank',
    bankName: 'Ngân hàng TMCP Kỹ thương Việt Nam',
    bankLogo: 'https://api.vietqr.io/img/TCB.png',
  },
  {
    bankBin: '970418',
    bankShortName: 'BIDV',
    bankName: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam',
    bankLogo: 'https://api.vietqr.io/img/BIDV.png',
  },
  {
    bankBin: '970415',
    bankShortName: 'VietinBank',
    bankName: 'Ngân hàng TMCP Công thương Việt Nam',
    bankLogo: 'https://api.vietqr.io/img/ICB.png',
  },
  {
    bankBin: '970416',
    bankShortName: 'ACB',
    bankName: 'Ngân hàng TMCP Á Châu',
    bankLogo: 'https://api.vietqr.io/img/ACB.png',
  },
  {
    bankBin: '970432',
    bankShortName: 'VPBank',
    bankName: 'Ngân hàng TMCP Việt Nam Thịnh Vượng',
    bankLogo: 'https://api.vietqr.io/img/VPB.png',
  },
  {
    bankBin: '970423',
    bankShortName: 'TPBank',
    bankName: 'Ngân hàng TMCP Tiên Phong',
    bankLogo: 'https://api.vietqr.io/img/TPB.png',
  },
  {
    bankBin: '970403',
    bankShortName: 'Sacombank',
    bankName: 'Ngân hàng TMCP Sài Gòn Thương Tín',
    bankLogo: 'https://api.vietqr.io/img/STB.png',
  },
  {
    bankBin: '970437',
    bankShortName: 'HDBank',
    bankName: 'Ngân hàng TMCP Phát triển TP. Hồ Chí Minh',
    bankLogo: 'https://api.vietqr.io/img/HDB.png',
  },
  {
    bankBin: '970441',
    bankShortName: 'VIB',
    bankName: 'Ngân hàng TMCP Quốc tế Việt Nam',
    bankLogo: 'https://api.vietqr.io/img/VIB.png',
  },
  {
    bankBin: '970426',
    bankShortName: 'MSB',
    bankName: 'Ngân hàng TMCP Hàng Hải Việt Nam',
    bankLogo: 'https://api.vietqr.io/img/MSB.png',
  },
  {
    bankBin: '970448',
    bankShortName: 'OCB',
    bankName: 'Ngân hàng TMCP Phương Đông',
    bankLogo: 'https://api.vietqr.io/img/OCB.png',
  },
  {
    bankBin: '970405',
    bankShortName: 'Agribank',
    bankName: 'Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam',
    bankLogo: 'https://api.vietqr.io/img/VBA.png',
  },
  {
    bankBin: '970443',
    bankShortName: 'SHB',
    bankName: 'Ngân hàng TMCP Sài Gòn - Hà Nội',
    bankLogo: 'https://api.vietqr.io/img/SHB.png',
  },
];

export function findBankByBin(bin?: string | null): BankDirectoryItem | undefined {
  if (!bin) return undefined;
  return VIETQR_BANKS.find((b) => b.bankBin === bin.trim());
}

export function getErrorMessageByCode(code?: string, fallback?: string): string {
  switch (code) {
    case 'USER_HAS_ACTIVE_HOLD':
      return 'Bạn đang có phiên giữ chỗ hoặc thanh toán ở sự kiện khác. Vui lòng hoàn tất hoặc hủy phiên hiện tại trước.';
    case 'ALL_SEATS_TAKEN':
      return 'Tất cả ghế bạn chọn đã được người khác giữ hoặc mua. Vui lòng chọn ghế khác.';
    case 'PARTIAL_HOLD_EXPIRED':
      return 'Phiên giữ phần ghế còn lại đã hết hạn. Vui lòng chọn lại ghế.';
    case 'INVALID_OTP':
      return 'Mã OTP không chính xác. Vui lòng kiểm tra lại.';
    case 'OTP_EXPIRED':
      return 'Mã OTP đã hết hạn. Vui lòng gửi lại mã mới.';
    case 'OTP_LOCKED':
      return 'Bạn đã nhập sai OTP quá nhiều lần. Vui lòng chờ hoặc đăng ký lại.';
    case 'REGISTRATION_EXPIRED':
      return 'Phiên đăng ký đã hết hạn. Vui lòng đăng ký lại.';
    case 'REGISTRATION_INVALID':
      return 'Không tìm thấy thông tin đăng ký chờ xác minh.';
    case 'REGISTRATION_COMPLETED':
      return 'Tài khoản này đã được xác minh trước đó. Bạn có thể đăng nhập ngay.';
    case 'EMAIL_ALREADY_EXISTS':
      return 'Email này đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác.';
    case 'RESEND_COOLDOWN':
      return 'Vui lòng chờ hết thời gian đếm ngược trước khi gửi lại mã OTP.';
    case 'RESEND_LIMIT_REACHED':
      return 'Bạn đã đạt giới hạn gửi lại mã OTP. Vui lòng hủy và đăng ký lại.';
    case 'EMAIL_DELIVERY_UNAVAILABLE':
      return 'Hệ thống tạm thời chưa gửi được email OTP. Bạn có thể bấm gửi lại mã sau vài giây.';
    case 'FORBIDDEN':
      return 'Bạn không có quyền thực hiện thao tác hoặc truy cập trang này.';
    default:
      return fallback || 'Đã có lỗi xảy ra. Vui lòng thử lại.';
  }
}
