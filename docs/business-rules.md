# Business Rules & UI/UX Requirements

## BR-01: Giới hạn tối đa 4 ghế/vé mỗi phiên giữ
- Mỗi user chỉ được giữ tối đa **4 ghế/vé** trong một phiên giữ chỗ (áp dụng cho cả `SEAT_BASED` và `ZONE_BASED`).
- Trên UI: hiển thị bộ đếm chọn `(x/4)`, khóa không cho chọn thêm khi đã đủ 4 ghế/vé, và validate trước khi gọi API giữ ghế (`POST /api/seats/reserve` hoặc `POST /api/seats/reserve-zone`).

## BR-02: Quy tắc 1 phiên giữ vé trên 1 sự kiện tại một thời điểm
- Khi user đang có phiên giữ chỗ (`RESERVED`) hoặc đang thanh toán (`PAYMENT_PROCESSING`) tại một sự kiện, user **không được** giữ thêm ghế/vé ở một sự kiện khác.
- FE phải kiểm tra phiên đang hoạt động (`GET /api/seats/my-active-session` và state phiên hiện tại): nếu đang có phiên ở sự kiện khác, chặn thao tác giữ ở sự kiện mới ngay trên UI, hiển thị cảnh báo rõ ràng (kèm thông tin sự kiện đang giữ) và đồng thời xử lý lỗi `USER_HAS_ACTIVE_HOLD` nếu BE trả về.
- **Hoàn thành phiên:** Thanh toán thành công (`SUCCESS`) cho các ghế/vé đã đặt.
- **Kết thúc phiên:** Hết thời gian giữ ghế, hết thời gian thanh toán, thanh toán thất bại (`FAILED`/`EXPIRED`), hoặc hủy giữ ghế/đơn (`release` / `cancel`). Chỉ sau khi phiên ở sự kiện hiện tại **hoàn thành** hoặc **kết thúc**, user mới được giữ vé ở sự kiện khác.

## BR-03: Hai loại sự kiện `SEAT_BASED` và `ZONE_BASED`
- **`SEAT_BASED`:** Hiển thị sơ đồ ghế dạng lưới theo hàng (chữ cái `A -> Z`, mở rộng `AA -> ZZ` nếu vượt quá 26 hàng) và cột (`1 -> 10+`), chú thích trạng thái màu (trống, đang chọn, đang giữ chỗ, đang thanh toán, đã bán). User chọn từng ghế riêng lẻ (tối đa 4 ghế), bấm **Giữ chỗ ngay**, sau đó có thể chuyển sang **Thanh toán QR** hoặc **Hủy giữ ghế / Chọn lại**.
- **`ZONE_BASED`:** Hiển thị danh sách khu vực/hạng vé (`zone_name`, giá, số vé còn lại, tổng sức chứa, mô tả tự động phân bổ ghế). User điều chỉnh số lượng từng hạng vé với tổng số vé `<= 4`, bấm **Giữ chỗ ngay** (`POST /api/seats/reserve-zone`). BE tự động bốc ghế tuần tự và trả về danh sách `seats` — FE hiển thị rõ danh sách ghế/vé đã được phân bổ cho người dùng.

## BR-04: Thanh toán QR trực tiếp trên web & Hoàn tiền khi chuyển khoản trễ hạn
- Khi bấm thanh toán (hoặc tiếp tục đơn đang `PAYMENT_PROCESSING`), FE hiển thị mã VietQR trực tiếp trên web kèm thông tin ngân hàng, chủ tài khoản, số tài khoản, số tiền, nội dung chuyển khoản, nút sao chép/tải QR, đồng hồ đếm ngược và cập nhật trạng thái realtime qua SSE (`GET /api/orders/:orderCode/events`) kết hợp đồng bộ (`GET /api/orders/:orderCode/status` / `GET /api/orders/:orderCode/payment`).
- Khi user quét QR nhưng thời gian chuyển khoản xảy ra sau thời gian thanh toán, giao dịch không được tính thành công thông thường và hệ thống tự động chuyển hóa đơn sang trạng thái **`REFUND_PENDING`** để chờ Admin hoàn tiền thủ công.

## BR-05: Chức năng của Khách hàng (`CUSTOMER`)
Sau khi đăng nhập, khách hàng có thể:
1. Giữ ghế (`SEAT_BASED`) hoặc giữ vé theo khu vực (`ZONE_BASED`).
2. Thanh toán ghế/vé đang giữ.
3. Quét QR thanh toán trực tiếp trên web.
4. Xem và cập nhật thông tin cá nhân theo API BE hiện tại (cập nhật số điện thoại qua `PUT /api/auth/me`) và quản lý tài khoản ngân hàng nhận hoàn tiền (`GET /api/auth/me/bank`, `PUT /api/auth/me/bank`). Khi Admin báo sai thông tin ngân hàng (`bankError`), FE hiển thị lý do để khách hàng cập nhật lại thông tin ngân hàng.
5. Xem lịch sử đặt vé (`GET /api/orders/my-history`).

## BR-06: Chức năng của Quản trị viên (`ADMIN`)
Admin có các chức năng:
1. **Quản lý sự kiện:** Thêm (`POST /api/admin/events`), sửa (`PUT /api/admin/events/:eventId`), xóa (`DELETE /api/admin/events/:eventId`) sự kiện `SEAT_BASED` và `ZONE_BASED`.
2. **Hoàn tiền thủ công:** Xem danh sách yêu cầu hoàn tiền (`GET /api/admin/refunds`); sau khi quét QR/chuyển khoản thủ công:
   - Nếu chuyển thành công: bấm **"Xác nhận đã hoàn tiền"** (`POST /api/admin/orders/:orderCode/confirm-refund`).
   - Nếu sai thông tin chủ tài khoản/ngân hàng: bấm **"Từ chối"** kèm lý do (`POST /api/admin/orders/:orderCode/refund-bank-error`) để báo sai thông tin TK cho khách cập nhật lại. Không có trạng thái từ chối hoàn tiền vĩnh viễn khác.
3. **Quản lý vé:** Xem bảng vé (`GET /api/admin/tickets`) gồm đúng 7 cột: **MÃ VÉ**, **SỰ KIỆN**, **NGƯỜI MUA**, **HẠNG VÉ / VỊ TRÍ**, **GIÁ TIỀN**, **TRẠNG THÁI**, **CHECK-IN**. Do BE hiện chưa có API check-in/soát vé, cột **CHECK-IN** trên FE hiển thị trạng thái vô hiệu hóa / placeholder (ví dụ `"Vô hiệu"` / nút disabled).

## BR-07: Xác thực, phân quyền & tự động đăng xuất
- Khi đăng nhập (`POST /api/auth/login`), dùng `serverTime` để tính offset với đồng hồ máy khách và hẹn giờ tự động đăng xuất khi token sắp hết hạn.
- Khi nhận `401` (`AUTH_REQUIRED`, `TOKEN_EXPIRED`, `TOKEN_INVALID`): dọn phiên đăng nhập 1 lần, lưu đường dẫn đích nếu cần và chuyển hướng đăng nhập.
- Khi nhận `403` (`FORBIDDEN`): chỉ thông báo lỗi không có quyền truy cập, **không** tự động đăng xuất người dùng.

## BR-08: Tiêu chuẩn UI/UX bắt buộc
- Giao diện đơn giản, gọn gàng, dễ thao tác, responsive tốt, phân cấp thông tin rõ ràng.
- Mọi vùng dữ liệu phải có đủ 4 trạng thái: `loading`, `empty`, `error`, `success`.
- Mọi nút gửi request phải `disabled` trong lúc đang xử lý để chống double-submit.