# AGENT.md — Frontend Engineering & Execution Rules

## 0. BẮT BUỘC ĐỌC TRƯỚC KHI LÊN KẾ HOẠCH HOẶC VIẾT CODE
Trước khi thực hiện bất kỳ thao tác đọc, tạo, sửa hoặc xóa code nào trên dự án, bạn **BẮT BUỘC** phải đọc đầy đủ nội dung mới nhất của 2 file sau (nếu tồn tại trong repo):
1. `docs/api-schema.md` — Nguồn sự thật duy nhất về Base URL, API endpoints, request/response schema, mã lỗi và trạng thái từ Backend.
2. `docs/business-rules.md` — Toàn bộ ràng buộc nghiệp vụ, luồng màn hình, quy tắc phân quyền và trạng thái UI/UX.

**Nguyên tắc ưu tiên:**
- Khi có sự khác biệt giữa code hiện có trong repo và tài liệu trong `docs/api-schema.md` hoặc `docs/business-rules.md`, luôn ưu tiên làm theo 2 file tài liệu này.
- Không được bỏ qua bước đọc 2 file trên khi người dùng thêm/sửa nghiệp vụ mới, kể cả khi câu lệnh ngắn gọn hoặc không nhắc trực tiếp tên file con.

---

## 1. Tech Stack & Môi trường
- **Frontend Stack:** React + TypeScript.
- **Backend Base URL:** `https://sell-ticket-be-bcn-bcc127d1b2cd.herokuapp.com/`
- **Quy ước envelope API chuẩn:** Mọi JSON response đều có cấu trúc `{ success, statusCode, message, data }` (trừ luồng SSE `text/event-stream`).

---

## 2. Kiến trúc thư mục FE bắt buộc
Tổ chức mã nguồn theo kiến trúc phân tầng rõ ràng, dễ bảo trì; cấm nhồi logic gọi API và xử lý nghiệp vụ trực tiếp vào component UI:
- `src/types/`: Khai báo `interface` / `type` khớp 100% với schema từ BE, enum trạng thái, kiểu dữ liệu form/filter/UI.
- `src/services/`: Hàm gọi HTTP (`GET`, `POST`, `PUT`, `DELETE`), cấu hình Base URL, gắn `Authorization: Bearer <token>`, xử lý lỗi HTTP/auth (`401`/`403`) và chuẩn hóa response.
- `src/hooks/`: Quản lý trạng thái fetch/mutation (`isLoading`, `isError`, `data`), đếm ngược thời gian, SSE/polling trạng thái đơn hàng, bộ lọc/chọn ghế/chọn zone và điều phối nghiệp vụ FE.
- `src/components/`: Component UI thuần hiển thị, nhận `props` rõ ràng, tái sử dụng được (sơ đồ ghế, bộ chọn số lượng zone, thẻ tóm tắt đơn, khung QR thanh toán, modal xác nhận/từ chối, các trạng thái `Loading`/`Empty`/`Error`).
- `src/features/<feature>/`: Gom `components/`, `hooks/`, `pages/` theo từng module nghiệp vụ (`auth`, `events`, `booking`, `payment`, `orders`, `profile`, `admin`).
- `src/utils/`: Hàm format tiền tệ/ngày giờ, tính offset đồng hồ server (`serverTime`), validate form, ánh xạ trạng thái/nhãn hiển thị.

Nếu repo hiện tại đã có convention, HTTP client, state library hoặc thư mục sẵn có, hãy tuân thủ trước khi tạo mới.

---

## 3. Tóm tắt quy tắc cốt lõi (Chi tiết xem tại `docs/business-rules.md` & `docs/api-schema.md`)
- **Giới hạn giữ vé/ghế:** Tối đa **4 ghế/vé** mỗi phiên giữ chỗ cho mỗi user (cả `SEAT_BASED` và `ZONE_BASED`).
- **1 phiên giữ vé trên 1 sự kiện:** Khi đang có phiên giữ chỗ hoặc thanh toán ở 1 sự kiện, user không được giữ thêm ở sự kiện khác cho đến khi phiên hiện tại **hoàn thành** (thanh toán thành công) hoặc **kết thúc** (hết thời gian giữ ghế, hết thời gian thanh toán, thanh toán thất bại, hoặc hủy giữ ghế/đơn). FE phải chủ động chặn trước khi gọi API và xử lý `USER_HAS_ACTIVE_HOLD`.
- **`SEAT_BASED` vs `ZONE_BASED`:**
  - `SEAT_BASED`: chọn ghế trên lưới theo hàng (`A -> Z`, mở rộng `AA -> ZZ`) và cột (`1 -> 10+`).
  - `ZONE_BASED`: chọn số lượng theo từng hạng vé/zone (tổng `<= 4`), gọi `POST /api/seats/reserve-zone`; BE tự động bốc ghế tuần tự và FE hiển thị kết quả ghế/vé được phân bổ.
- **Thanh toán QR & Hoàn tiền trễ hạn:** Hiển thị mã VietQR trực tiếp trên web, theo dõi realtime qua SSE + đồng bộ trạng thái; chuyển khoản sau thời gian thanh toán được hệ thống chuyển sang `REFUND_PENDING` chờ Admin hoàn tiền thủ công.
- **Admin:** Thêm/sửa/xóa sự kiện; quản lý hoàn tiền thủ công (xác nhận đã hoàn tiền hoặc từ chối kèm lý do sai thông tin TK để khách sửa qua `GET/PUT /api/auth/me/bank`); bảng quản lý vé đúng 7 cột (`MÃ VÉ`, `SỰ KIỆN`, `NGƯỜI MUA`, `HẠNG VÉ / VỊ TRÍ`, `GIÁ TIỀN`, `TRẠNG THÁI`, `CHECK-IN`), trong đó cột `CHECK-IN` hiển thị trạng thái vô hiệu hóa/placeholder vì chưa có API BE.
- **Auth & 401/403:** Đồng bộ `serverTime` để hẹn giờ tự động đăng xuất khi hết hạn token; `401` (`AUTH_REQUIRED`, `TOKEN_EXPIRED`, `TOKEN_INVALID`) đăng xuất sạch 1 lần; `403` (`FORBIDDEN`) chỉ báo lỗi phân quyền, không tự đăng xuất.

---

## 4. Quy tắc chất lượng code & UI/UX
- Không tự bịa field, endpoint, enum hay trạng thái ngoài `docs/api-schema.md` và `docs/business-rules.md`.
- Mọi vùng dữ liệu bắt buộc có đủ 4 trạng thái: `loading`, `empty`, `error`, `success`.
- Disable nút submit khi đang gửi request để tránh double-submit; validate rõ ràng trước khi gọi API.
- Giao diện tối giản, rõ ràng, dễ thao tác, responsive tốt, tối ưu UI/UX.
- Trước khi tạo hoặc sửa nhiều file, liệt kê ngắn gọn kế hoạch file và điểm lưu ý nghiệp vụ, sau đó triển khai đầy đủ.