import { Link } from 'react-router-dom';
import { AlertBanner } from '../../../components/StateViews';
import { useAuth } from '../../../hooks/useAuth';

export function AdminPlaceholderPage() {
  const { user } = useAuth();

  return (
    <div className="app-main" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--pink-300)' }}>
          QUẢN TRỊ VIÊN &nbsp;/&nbsp; PLACEHOLDER
        </span>
        <h1
          style={{
            margin: 0,
            fontSize: 36,
            fontWeight: 700,
            lineHeight: '46px',
            color: 'var(--text-primary)',
          }}
        >
          Cổng Quản trị (Admin)
        </h1>
        <p style={{ margin: 0, fontSize: 15, color: 'var(--text-secondary)' }}>
          Xin chào {user?.fullName || user?.email}. Khu vực quản trị đang ở trạng thái màn hình chờ và sẽ được hoàn thiện khi có thiết kế giao diện Admin.
        </p>
      </div>

      <AlertBanner
        variant="info"
        title="Màn hình Admin tạm thời"
        description="Các chức năng Quản lý sự kiện, Hoàn tiền thủ công và Bảng quản lý vé 7 cột (bao gồm cột CHECK-IN vô hiệu hóa) sẽ được tích hợp trong giai đoạn tiếp theo."
        action={
          <Link to="/events" className="btn btn-secondary btn-sm">
            Về trang Khách hàng
          </Link>
        }
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
        }}
      >
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 17 }}>Quản lý sự kiện</h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Thêm, sửa, xóa sự kiện SEAT_BASED và ZONE_BASED.
          </p>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 17 }}>Hoàn tiền thủ công</h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Xác nhận đã hoàn tiền hoặc báo sai thông tin ngân hàng hoàn tiền.
          </p>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 17 }}>Quản lý vé (7 cột)</h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Theo dõi danh sách vé và trạng thái Check-in placeholder.
          </p>
        </div>
      </div>
    </div>
  );
}
