import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { authService } from '../../../services/authService';
import { ApiError } from '../../../types/api';
import type { BankInfo, User } from '../../../types/auth';
import { normalizeAccountName } from '../../../utils/format';
import { findBankByBin, VIETQR_BANKS } from '../../../utils/statusMaps';
import {
  isValidBankAccountName,
  isValidBankAccountNo,
  isValidBankBin,
  isValidProfilePhone,
} from '../../../utils/validation';

export function useProfileBank() {
  const { updateUserLocal } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState<User | null>(null);
  const [phoneInput, setPhoneInput] = useState('');

  const [bankBin, setBankBin] = useState(VIETQR_BANKS[0].bankBin);
  const [bankShortName, setBankShortName] = useState(VIETQR_BANKS[0].bankShortName);
  const [bankName, setBankName] = useState(VIETQR_BANKS[0].bankName);
  const [bankLogo, setBankLogo] = useState(VIETQR_BANKS[0].bankLogo);
  const [bankAccountNo, setBankAccountNo] = useState('');
  const [bankAccountName, setBankAccountName] = useState('');

  const [existingBank, setExistingBank] = useState<BankInfo | null>(null);
  const [bankError, setBankError] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isSavingPhone, setIsSavingPhone] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const [isSavingBank, setIsSavingBank] = useState(false);
  const [bankFormError, setBankFormError] = useState<string | null>(null);

  const applyBankResponse = useCallback(
    (bank: BankInfo | null, errReason: string | null) => {
      setExistingBank(bank);
      setBankError(errReason);
      if (bank) {
        setBankBin(bank.bankBin);
        setBankShortName(bank.bankShortName);
        setBankName(bank.bankName);
        setBankLogo(bank.bankLogo);
        setBankAccountNo(bank.bankAccountNo);
        setBankAccountName(bank.bankAccountName);
      }
    },
    []
  );

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [me, bankRes] = await Promise.all([
        authService.getMe(),
        authService.getMyBank(),
      ]);
      setProfile(me);
      setPhoneInput(me.phone || '');
      updateUserLocal(me);
      applyBankResponse(bankRes.bank, bankRes.bankError);
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Không thể tải thông tin hồ sơ.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [applyBankResponse, updateUserLocal]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSelectBankPreset = (bin: string) => {
    setBankBin(bin);
    const preset = findBankByBin(bin);
    if (preset) {
      setBankShortName(preset.bankShortName);
      setBankName(preset.bankName);
      setBankLogo(preset.bankLogo);
    }
  };

  const savePhone = async () => {
    setPhoneError(null);
    const cleaned = phoneInput.replace(/\s+/g, '');
    if (!isValidProfilePhone(cleaned)) {
      setPhoneError('Số điện thoại phải bắt đầu bằng 0 hoặc +84 và theo sau là 9–10 chữ số.');
      return;
    }

    setIsSavingPhone(true);
    try {
      const updated = await authService.updateMe({ phone: cleaned });
      setProfile(updated);
      setPhoneInput(updated.phone);
      updateUserLocal(updated);
      showToast('Đã cập nhật số điện thoại thành công.', 'success');
    } catch (err) {
      if (err instanceof ApiError) {
        setPhoneError(err.message);
      } else {
        setPhoneError('Không thể cập nhật số điện thoại.');
      }
    } finally {
      setIsSavingPhone(false);
    }
  };

  const saveBank = async () => {
    setBankFormError(null);

    const cleanBin = bankBin.trim();
    const cleanAccNo = bankAccountNo.replace(/\s+/g, '');
    const normalizedAccName = normalizeAccountName(bankAccountName);

    if (!isValidBankBin(cleanBin)) {
      setBankFormError('Mã Bank BIN phải gồm đúng 6 chữ số.');
      return;
    }
    if (!isValidBankAccountNo(cleanAccNo)) {
      setBankFormError('Số tài khoản chỉ gồm chữ/số từ 6 đến 25 ký tự.');
      return;
    }
    if (!isValidBankAccountName(normalizedAccName)) {
      setBankFormError('Tên chủ tài khoản phải từ 2 đến 100 ký tự.');
      return;
    }

    // API rule 1.9: If bankError is active, disallow submitting identical BIN / AccNo / AccName
    if (
      bankError &&
      existingBank &&
      existingBank.bankBin === cleanBin &&
      existingBank.bankAccountNo === cleanAccNo &&
      normalizeAccountName(existingBank.bankAccountName) === normalizedAccName
    ) {
      setBankFormError(
        'Thông tin ngân hàng đang bị báo lỗi. Vui lòng chỉnh sửa lại BIN, số tài khoản hoặc tên chủ tài khoản trước khi lưu.'
      );
      return;
    }

    setIsSavingBank(true);
    try {
      const res = await authService.updateMyBank({
        bankBin: cleanBin,
        bankShortName: bankShortName.trim() || `Bank ${cleanBin}`,
        bankName: bankName.trim() || bankShortName.trim() || `Ngân hàng ${cleanBin}`,
        bankLogo:
          bankLogo.trim().startsWith('https://')
            ? bankLogo.trim()
            : 'https://api.vietqr.io/img/MB.png',
        bankAccountNo: cleanAccNo,
        bankAccountName: normalizedAccName,
      });
      applyBankResponse(res.bank, res.bankError);
      showToast('Đã lưu thông tin ngân hàng hoàn tiền.', 'success');
    } catch (err) {
      if (err instanceof ApiError) {
        setBankFormError(err.message);
      } else {
        setBankFormError('Không thể cập nhật tài khoản ngân hàng.');
      }
    } finally {
      setIsSavingBank(false);
    }
  };

  return {
    profile,
    phoneInput,
    setPhoneInput,
    phoneError,
    isSavingPhone,
    savePhone,
    bankBin,
    handleSelectBankPreset,
    bankShortName,
    setBankShortName,
    bankName,
    setBankName,
    bankAccountNo,
    setBankAccountNo,
    bankAccountName,
    setBankAccountName,
    bankError,
    bankFormError,
    isSavingBank,
    saveBank,
    isLoading,
    loadError,
    reload: loadAll,
  };
}
