import type {
  BankAccountResponse,
  CancelRegisterRequest,
  CancelRegisterResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ResendOtpRequest,
  ResendOtpResponse,
  UpdateBankRequest,
  UpdateProfileRequest,
  User,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from '../types/auth';
import { requestData } from './httpClient';

export const authService = {
  login(payload: LoginRequest): Promise<LoginResponse> {
    return requestData<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  register(payload: RegisterRequest): Promise<RegisterResponse> {
    return requestData<RegisterResponse>('/api/auth/register', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  verifyOtp(payload: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    return requestData<VerifyOtpResponse>('/api/auth/register/verify', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  resendOtp(payload: ResendOtpRequest): Promise<ResendOtpResponse> {
    return requestData<ResendOtpResponse>('/api/auth/register/resend', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  cancelRegister(payload: CancelRegisterRequest): Promise<CancelRegisterResponse> {
    return requestData<CancelRegisterResponse>('/api/auth/register/cancel', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },

  getMe(signal?: AbortSignal): Promise<User> {
    return requestData<User>('/api/auth/me', {
      method: 'GET',
      auth: true,
      signal,
    });
  },

  updateMe(payload: UpdateProfileRequest): Promise<User> {
    return requestData<User>('/api/auth/me', {
      method: 'PUT',
      body: payload,
      auth: true,
    });
  },

  getMyBank(signal?: AbortSignal): Promise<BankAccountResponse> {
    return requestData<BankAccountResponse>('/api/auth/me/bank', {
      method: 'GET',
      auth: true,
      signal,
    });
  },

  updateMyBank(payload: UpdateBankRequest): Promise<BankAccountResponse> {
    return requestData<BankAccountResponse>('/api/auth/me/bank', {
      method: 'PUT',
      body: payload,
      auth: true,
    });
  },
};
