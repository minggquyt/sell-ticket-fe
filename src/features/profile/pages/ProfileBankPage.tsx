import { useRef, useState, type FormEvent } from 'react';
import iconBank from '../../../assets/figma/icon-bank.svg';
import iconChevronDown from '../../../assets/figma/icon-chevron-down.svg';
import iconUser from '../../../assets/figma/icon-user.svg';
import iconWarnPink from '../../../assets/figma/icon-warn-pink.svg';
import {
  AlertBanner,
  ErrorState,
  LoadingState,
} from '../../../components/StateViews';
import { normalizeAccountName } from '../../../utils/format';
import { VIETQR_BANKS } from '../../../utils/statusMaps';
import { useProfileBank } from '../hooks/useProfileBank';

export function ProfileBankPage() {
  const vm = useProfileBank();
  const [activeNav, setActiveNav] = useState<'profile' | 'bank'>('bank');

  const profileSectionRef = useRef<HTMLFormElement | null>(null);
  const bankSectionRef = useRef<HTMLFormElement | null>(null);

  const jumpTo = (section: 'profile' | 'bank') => {
    setActiveNav(section);
    const target =
      section === 'profile' ? profileSectionRef.current : bankSectionRef.current;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePhoneSubmit = (e: FormEvent) => {
    e.preventDefault();
    void vm.savePhone();
  };

  const handleBankSubmit = (e: FormEvent) => {
    e.preventDefault();
    void vm.saveBank();
  };

  if (vm.isLoading) {
    return (
      <div className="app-main">
        <LoadingState label="Đang tải hồ sơ cá nhân..." minHeight={340} />
      </div>
    );
  }

  if (vm.loadError || !vm.profile) {
    return (
      <div className="app-main">
        <ErrorState
          message={vm.loadError || 'Không thể tải hồ sơ cá nhân.'}
          onRetry={vm.reload}
        />
      </div>
    );
  }

  const isPresetBank = VIETQR_BANKS.some((b) => b.bankBin === vm.bankBin);

  return (
    <div className="app-main" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Page Title */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--pink-300)' }}>
          TÀI KHOẢN &nbsp;/&nbsp; CÀI ĐẶT
        </span>
        <h1
          style={{
            margin: 0,
            fontSize: 40,
            fontWeight: 700,
            lineHeight: '50px',
            color: 'var(--text-primary)',
          }}
        >
          Hồ sơ &amp; Ngân hàng hoàn tiền
        </h1>
        <p style={{ margin: 0, fontSize: 15, color: 'var(--text-secondary)' }}>
          Quản lý thông tin cá nhân và tài khoản dùng để nhận tiền hoàn vé.
        </p>
      </div>

      <div className="profile-two-col">
        {/* Left Settings Nav */}
        <aside
          className="card"
          style={{
            padding: '15px 13px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            borderRadius: 12,
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: 'var(--text-secondary)',
              paddingLeft: 6,
            }}
          >
            CÀI ĐẶT TÀI KHOẢN
          </span>

          <button
            type="button"
            onClick={() => jumpTo('profile')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: 10,
              borderRadius: 8,
              border: 'none',
              backgroundColor: activeNav === 'profile' ? '#28264b' : 'transparent',
              color: activeNav === 'profile' ? '#c6c7ff' : 'var(--text-secondary)',
              fontSize: 13,
              fontWeight: 600,
              textAlign: 'left',
            }}
          >
            <img src={iconUser} alt="" width={18} height={18} />
            <span>Hồ sơ cá nhân</span>
          </button>

          <button
            type="button"
            onClick={() => jumpTo('bank')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: 10,
              borderRadius: 8,
              border: 'none',
              backgroundColor: activeNav === 'bank' ? '#28264b' : 'transparent',
              color: activeNav === 'bank' ? '#c6c7ff' : 'var(--text-secondary)',
              fontSize: 13,
              fontWeight: 600,
              textAlign: 'left',
            }}
          >
            <img src={iconBank} alt="" width={18} height={18} />
            <span>Ngân hàng hoàn tiền</span>
          </button>
        </aside>

        {/* Right Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          {/* Personal Profile Card */}
          <form
            ref={profileSectionRef}
            onSubmit={handlePhoneSubmit}
            className="card"
            style={{
              padding: '18px 20px',
              borderRadius: 13,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 21, fontWeight: 700, color: 'var(--text-primary)' }}>
              Hồ sơ cá nhân
            </h2>

            {vm.phoneError && (
              <AlertBanner
                variant="error"
                title="Không thể cập nhật số điện thoại"
                description={vm.phoneError}
              />
            )}

            <div className="profile-fields-row">
              <div>
                <label htmlFor="profile-email" className="field-label">
                  Email tài khoản
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="field-input field-input-alt"
                  value={vm.profile.email}
                  disabled
                  readOnly
                />
                <p className="field-hint">Email dùng để đăng nhập.</p>
              </div>

              <div>
                <label htmlFor="profile-phone" className="field-label">
                  Số điện thoại
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  className="field-input field-input-alt"
                  value={vm.phoneInput}
                  onChange={(e) => vm.setPhoneInput(e.target.value)}
                  placeholder="0901234567"
                  disabled={vm.isSavingPhone}
                />
                <p className="field-hint">Nhập số điện thoại từ 10–11 chữ số (0 hoặc +84).</p>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Dùng để nhận thông tin về vé đã đặt.
              </span>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={vm.isSavingPhone}
              >
                {vm.isSavingPhone ? 'Đang lưu...' : 'Lưu số điện thoại'}
              </button>
            </div>
          </form>

          {/* Refund Bank Card */}
          <form
            ref={bankSectionRef}
            onSubmit={handleBankSubmit}
            className="card"
            style={{
              padding: '18px 20px',
              borderRadius: 13,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 21, fontWeight: 700, color: 'var(--text-primary)' }}>
              Tài khoản ngân hàng nhận hoàn tiền
            </h2>

            {vm.bankError && (
              <div
                style={{
                  backgroundColor: 'var(--crimson-bg)',
                  border: '1px solid var(--crimson-border)',
                  borderRadius: 9,
                  padding: '11px 13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 11,
                }}
              >
                <img src={iconWarnPink} alt="" width={18} height={18} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--crimson-text)' }}>
                    Thông tin hoàn tiền bị báo lỗi
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--crimson-text-soft)' }}>
                    Lý do từ quản trị viên: {vm.bankError}. Vui lòng cập nhật lại thông tin chính xác.
                  </span>
                </div>
              </div>
            )}

            {vm.bankFormError && (
              <AlertBanner
                variant="error"
                title="Không thể lưu thông tin ngân hàng"
                description={vm.bankFormError}
              />
            )}

            <div className="profile-fields-row">
              <div>
                <label htmlFor="bank-select" className="field-label">
                  Chọn ngân hàng / Bank BIN
                </label>
                <div style={{ position: 'relative' }}>
                  <select
                    id="bank-select"
                    className="field-input field-input-alt"
                    style={{ appearance: 'none', paddingRight: 36 }}
                    value={isPresetBank ? vm.bankBin : 'CUSTOM'}
                    onChange={(e) => {
                      if (e.target.value !== 'CUSTOM') {
                        vm.handleSelectBankPreset(e.target.value);
                      }
                    }}
                    disabled={vm.isSavingBank}
                  >
                    {VIETQR_BANKS.map((bank) => (
                      <option key={bank.bankBin} value={bank.bankBin}>
                        {bank.bankShortName} · {bank.bankBin}
                      </option>
                    ))}
                    {!isPresetBank && (
                      <option value="CUSTOM">
                        {vm.bankShortName || 'Ngân hàng khác'} · {vm.bankBin}
                      </option>
                    )}
                  </select>
                  <img
                    src={iconChevronDown}
                    alt=""
                    width={16}
                    height={16}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bank-account-no" className="field-label">
                  Số tài khoản
                </label>
                <input
                  id="bank-account-no"
                  type="text"
                  className="field-input field-input-alt"
                  placeholder="0000 0000 0221"
                  value={vm.bankAccountNo}
                  onChange={(e) => vm.setBankAccountNo(e.target.value)}
                  disabled={vm.isSavingBank}
                />
              </div>
            </div>

            <div>
              <label htmlFor="bank-account-name" className="field-label">
                Tên chủ tài khoản
              </label>
              <input
                id="bank-account-name"
                type="text"
                className="field-input field-input-alt"
                placeholder="NGUYEN MINH AN"
                value={vm.bankAccountName}
                onChange={(e) => vm.setBankAccountName(e.target.value)}
                onBlur={() =>
                  vm.setBankAccountName((prev) => normalizeAccountName(prev))
                }
                disabled={vm.isSavingBank}
              />
              <p className="field-hint">
                Viết IN HOA, không dấu, đúng với thông tin tại ngân hàng.
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Thông tin này chỉ dùng để xử lý hoàn tiền.
              </span>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={vm.isSavingBank}
              >
                {vm.isSavingBank ? 'Đang lưu...' : 'Lưu thông tin ngân hàng'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .profile-two-col {
          display: grid;
          grid-template-columns: 242px minmax(0, 1fr);
          gap: 22px;
          align-items: start;
        }
        .profile-fields-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px;
        }
        @media (max-width: 860px) {
          .profile-two-col {
            grid-template-columns: 1fr;
          }
          .profile-fields-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
