export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Register API phone: 10-11 digits.
 */
export function isValidRegisterPhone(phone: string): boolean {
  const clean = phone.replace(/\s+/g, '');
  return /^\d{10,11}$/.test(clean);
}

/**
 * PUT /api/auth/me phone: starts with 0 or +84, followed by 9-10 digits.
 */
export function isValidProfilePhone(phone: string): boolean {
  const clean = phone.replace(/\s+/g, '');
  return /^(0|\+84)\d{9,10}$/.test(clean);
}

export function isValidOtp(otp: string): boolean {
  return /^\d{6}$/.test(otp.trim());
}

export function isValidBankBin(bin: string): boolean {
  return /^\d{6}$/.test(bin.trim());
}

export function isValidBankAccountNo(accNo: string): boolean {
  const clean = accNo.replace(/\s+/g, '');
  return /^[A-Za-z0-9]{6,25}$/.test(clean);
}

export function isValidBankAccountName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= 100;
}
