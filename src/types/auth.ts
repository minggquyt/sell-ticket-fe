export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  serverTime: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName?: string;
  phone: string;
}

export interface RegisterResponse {
  registrationId: string;
  expiresIn: number;
  resendAfter: number;
}

export interface RegisterPendingErrorData {
  code?: string;
  registrationId: string;
  expiresIn: number;
  resendAfter: number;
}

export interface VerifyOtpRequest {
  registrationId: string;
  otp: string;
}

export interface VerifyOtpResponse {
  id: string;
  email: string;
  fullName: string;
  role: 'CUSTOMER';
  phone: string;
}

export interface ResendOtpRequest {
  registrationId: string;
}

export interface ResendOtpResponse {
  expiresIn: number;
  resendAfter: number;
}

export interface CancelRegisterRequest {
  registrationId: string;
}

export interface CancelRegisterResponse {
  cancelled: boolean;
}

export interface UpdateProfileRequest {
  phone: string;
}

export interface BankInfo {
  bankBin: string;
  bankShortName: string;
  bankName: string;
  bankLogo: string;
  bankAccountNo: string;
  bankAccountName: string;
}

export interface BankAccountResponse {
  fullName: string;
  email: string;
  bank: BankInfo | null;
  bankError: string | null;
}

export type UpdateBankRequest = BankInfo;
