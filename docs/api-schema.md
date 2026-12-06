# Backend API & Data Schema Specification

**Base URL:** `https://sell-ticket-be-bcn-bcc127d1b2cd.herokuapp.com/`

Mọi JSON response (trừ SSE stream) đều tuân theo envelope:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Thành công.",
  "data": null
}
```

Các endpoint yêu cầu xác thực dùng header:
```http
Authorization: Bearer <token>
```
Endpoint có body JSON cần `Content-Type: application/json`.

---

## 1. Authentication & Profile API (`/api/auth`)

### Mã lỗi xác thực & phân quyền dùng chung
| HTTP | `data.code` | Ý nghĩa |
|---|---|---|
| 401 | `AUTH_REQUIRED` | Thiếu header, sai prefix `Bearer `, hoặc token rỗng |
| 401 | `TOKEN_EXPIRED` | JWT đã hết hạn |
| 401 | `TOKEN_INVALID` | JWT sai chữ ký hoặc sai định dạng |
| 403 | `FORBIDDEN` | Không đủ quyền (ví dụ `CUSTOMER` gọi API `ADMIN` hoặc ngược lại) |

### 1.1. Đăng ký tài khoản — `POST /api/auth/register`
- Body: `{ email: string, password: string (min 6), fullName?: string, phone: string (10-11 chữ số) }`
- Success (`202`): `{ registrationId: string (uuid), expiresIn: number, resendAfter: number }`
- Errors: `400` validation; `409` `EMAIL_ALREADY_EXISTS` hoặc `REGISTRATION_PENDING` (kèm `registrationId`, `expiresIn`, `resendAfter` để chuyển sang màn OTP, không gọi register lặp); `503` `EMAIL_DELIVERY_UNAVAILABLE` (kèm `registrationId`, `expiresIn`, `resendAfter` để resend).

### 1.2. Xác minh Email OTP — `POST /api/auth/register/verify`
- Body: `{ registrationId: string (uuid), otp: string (đúng 6 chữ số) }`
- Success (`201`): `{ id: string, email: string, fullName: string, role: "CUSTOMER", phone: string }`
- Errors: `400` (`INVALID_OTP`, `REGISTRATION_INVALID`, `OTP_UNAVAILABLE`), `409` (`REGISTRATION_COMPLETED`, `EMAIL_ALREADY_EXISTS`), `410` (`OTP_EXPIRED`, `REGISTRATION_EXPIRED`), `429` (`OTP_LOCKED`).

### 1.3. Gửi lại Email OTP — `POST /api/auth/register/resend`
- Body: `{ registrationId: string (uuid) }`
- Success (`202`): `{ expiresIn: number, resendAfter: number }`
- Errors: `400` `REGISTRATION_INVALID`, `410` `REGISTRATION_EXPIRED`, `429` (`RESEND_COOLDOWN` kèm header `Retry-After`, `RESEND_LIMIT_REACHED`), `503` `EMAIL_DELIVERY_UNAVAILABLE`.

### 1.4. Hủy đăng ký đang chờ — `POST /api/auth/register/cancel`
- Body: `{ registrationId: string (uuid) }`
- Success (`200`): `{ cancelled: true }` (idempotent). Chỉ gọi khi người dùng xác nhận "Hủy và đăng ký lại".
- Errors: `400` `VALIDATION_ERROR`, `429` `RATE_LIMITED`.

### 1.5. Đăng nhập — `POST /api/auth/login`
- Body: `{ email: string, password: string }`
- Success (`200`):
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Đăng nhập thành công!",
  "data": {
    "token": "<jwt>",
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "fullName": "Nguyen Van A",
      "role": "CUSTOMER",
      "phone": "0901234567"
    },
    "serverTime": "2026-11-23T14:00:00.000Z"
  }
}
```
- Error (`400`): thiếu thông tin hoặc sai email/mật khẩu.

### 1.6. Lấy hồ sơ cá nhân — `GET /api/auth/me`
- Auth: Bearer token.
- Success (`200`): `{ id, email, fullName, role, phone }`.

### 1.7. Cập nhật số điện thoại — `PUT /api/auth/me`
- Auth: Bearer token.
- Body: `{ phone: string }` (bắt đầu bằng `0` hoặc `+84`, theo sau 9–10 chữ số).
- Success (`200`): `{ id, email, fullName, role, phone }`.

### 1.8. Lấy tài khoản ngân hàng hoàn tiền — `GET /api/auth/me/bank`
- Auth: Bearer token.
- Success (`200`):
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Thành công.",
  "data": {
    "fullName": "Nguyen Van A",
    "email": "user@example.com",
    "bank": {
      "bankBin": "970436",
      "bankShortName": "Vietcombank",
      "bankName": "Ngan hang TMCP Ngoai thuong Viet Nam",
      "bankLogo": "https://example.com/vcb.png",
      "bankAccountNo": "1234567890",
      "bankAccountName": "NGUYEN VAN A"
    },
    "bankError": null
  }
}
```
`bank` có thể là `null`; `bankError` chứa lý do báo sai ngân hàng gần nhất từ Admin nếu có.

### 1.9. Cập nhật tài khoản ngân hàng hoàn tiền — `PUT /api/auth/me/bank`
- Auth: Bearer token.
- Body:
```json
{
  "bankBin": "970436",
  "bankShortName": "Vietcombank",
  "bankName": "Ngan hang TMCP Ngoai thuong Viet Nam",
  "bankLogo": "https://example.com/vcb.png",
  "bankAccountNo": "1234567890",
  "bankAccountName": "Nguyễn Văn A"
}
```
  - `bankBin`: đúng 6 chữ số; `bankShortName`: tối đa 100 ký tự; `bankName`: <= 255 ký tự; `bankLogo`: HTTPS URL <= 500 ký tự; `bankAccountNo`: chữ/số 6–25 ký tự; `bankAccountName`: 2–100 ký tự (server chuyển in hoa không dấu).
- Success (`200`): cùng shape `GET /api/auth/me/bank`.
- Error (`400`): dữ liệu không hợp lệ hoặc đang bị báo sai ngân hàng mà gửi lại nguyên BIN/STK/tên chủ TK.

---

## 2. Events API (`/api/events`)

### 2.1. Lấy danh sách sự kiện — `GET /api/events`
- Public endpoint.
- Success (`200`): mảng `data` gồm `{ id, title, description, location, start_time, event_type ("SEAT_BASED" | "ZONE_BASED"), created_at, thumbnails, category (tên qua JOIN), city (tên qua JOIN), time, min_price, max_price, image, banner, organizer, highlights, rules }`.

### 2.2. Lấy ghế hoặc zone của sự kiện — `GET /api/events/:eventId/details`
- Public endpoint.
- Query: `type` (`"ZONE_BASED"` trả danh sách zone; thiếu hoặc giá trị khác trả danh sách ghế).
- Success (`200`) khi `SEAT_BASED`: mảng `{ id, event_id, seat_number, zone_name, price, status ("AVAILABLE" | "RESERVED" | "PAYMENT_PROCESSING" | "SOLD"), reserved_by, reserved_until, current_order_code }`.
- Success (`200`) khi `ZONE_BASED`: mảng `{ zone_name, price, available_count, total_count }`.

---

## 3. Seat Booking API (`/api/seats`)

Tất cả endpoint yêu cầu `Authorization: Bearer <token>`.

### 3.1. Lấy phiên giữ vé/thanh toán đang hoạt động — `GET /api/seats/my-active-session`
- Success (`200`): `data: null` nếu không có phiên; hoặc object phiên gồm `{ step ("RESERVED" | "PAYMENT_PROCESSING"), eventId, eventTitle, eventType, orderCode, checkoutUrl, totalAmount, reservedUntil, expiresAt, confirmUntil, phase ("WAITING" | "CONFIRMING"), serverTime, seats: [{ id, seat_number, zone_name, price }] }`.

### 3.2. Giữ ghế cụ thể (`SEAT_BASED`) — `POST /api/seats/reserve`
- Yêu cầu role `CUSTOMER`.
- Body: `{ seatIds: string[] }` (tối đa 4 ghế).
- Giữ đủ (`200`, `success: true`): `{ code: "FULLY_RESERVED", seatIds, reserved_until, serverTime, seats }`.
- Giữ một phần (`200`, `success: false`): `{ code: "PARTIAL_AVAILABILITY", unavailableSeats, availableSeats, availableSeatIds }`.
- Lỗi nghiệp vụ (`400`): `USER_HAS_ACTIVE_HOLD`, `ALL_SEATS_TAKEN`, v.v.

### 3.3. Xác nhận giữ phần ghế còn lại — `POST /api/seats/confirm-partial-hold`
- Body: `{ confirmSeatIds: string[] }`.
- Success (`200`): tương tự giữ đủ với `code: "PARTIAL_RESERVED_SUCCESS"`.
- Errors (`400`): `USER_HAS_ACTIVE_HOLD`, `PARTIAL_HOLD_EXPIRED`, v.v.

### 3.4. Giữ vé theo zone (`ZONE_BASED`) — `POST /api/seats/reserve-zone`
- Body: `{ eventId: string (uuid), zones: [{ zoneName: string, quantity: number }] }` (tổng `quantity <= 4`). BE tự động phân bổ ghế tuần tự và trả về danh sách `seats` đã giữ.
- Success (`200`): `{ seats, seatIds, reserved_until, serverTime, totalTickets }`.

### 3.5. Bắt đầu checkout PayOS QR — `POST /api/seats/start-checkout`
- Body: `{ seatIds: string[], returnUrl?: string, cancelUrl?: string }`.
- Success (`200`):
```json
{
  "orderCode": 100000001,
  "totalAmount": 200000,
  "expiresAt": "2026-11-23T14:02:00.000Z",
  "confirmUntil": "2026-11-23T14:02:30.000Z",
  "paymentTimeout": "2026-11-23T14:02:00.000Z",
  "expiredAt": 1795442520,
  "serverTime": "2026-11-23T14:00:00.000Z",
  "paymentInfo": {
    "paymentLinkId": "payos-id",
    "bin": "970422",
    "accountNumber": "123456",
    "accountName": "PAYOS",
    "amount": 200000,
    "description": "VE SU KIEN 100000001",
    "qrCode": "000201...",
    "currency": "VND"
  }
}
```

### 3.6. Nhả ghế hoặc hủy theo order — `POST /api/seats/release`
- Body: `{ seatIds?: string[] }` (mảng rỗng nhả toàn bộ hold hiện tại của user) hoặc `{ orderCode: number | string }`.
- Success (`200`): mảng ghế đã nhả `[{ id, seat_number, current_order_code: null }]`.

---

## 4. Orders & Payment API (`/api/orders`)

Tất cả endpoint yêu cầu `Authorization: Bearer <token>`. Trạng thái order: `PAYMENT_PROCESSING`, `SUCCESS`, `FAILED`, `CANCELLED`, `EXPIRED`, `REFUND_PENDING`, `REFUNDED`. Pha thanh toán: `WAITING`, `CONFIRMING`, `FINAL`.

### 4.1. Lấy lịch sử đơn hàng — `GET /api/orders/my-history`
- Success (`200`): mảng order item gồm `{ orderCode, totalAmount, status, phase, expiresAt, confirmUntil, checkoutUrl, createdAt, eventId, eventTitle, eventType, eventStartTime, location, items: [{ seatId, seatNumber, zoneName, price }], refundBank, refundBankError, refundSnapshot }`.

### 4.2. Lấy QR / thông tin thanh toán của order — `GET /api/orders/:orderCode/payment`
- Query tùy chọn: `sync=1` hoặc `sync=true` (cooldown 10s/order).
- Success (`200`): chi tiết order kèm `paymentInfo` (chỉ có khi `status === "PAYMENT_PROCESSING"`), `serverTime`, `items`.

### 4.3. SSE trạng thái order realtime — `GET /api/orders/:orderCode/events`
- Header: `Authorization: Bearer <token>`, `Accept: text/event-stream` (dùng fetch-stream hoặc cơ chế hỗ trợ header `Authorization`, vì native `EventSource` không tự gửi header).
- Sự kiện SSE: `init` (`type: "INIT"`) và `order_status` (`type: "STATUS_CHANGED"`), kèm `{ orderCode, status, phase, serverTime, order }`. Tự đóng khi trạng thái kết thúc hoặc tối đa 180s.

### 4.4. Đồng bộ trạng thái order — `GET /api/orders/:orderCode/status`
- Success (`200`): thông tin trạng thái order mới nhất kèm `serverTime`, `phase`, `items`.

### 4.5. Hủy order — `POST /api/orders/:orderCode/cancel`
- Success (`200`): `{ orderCode, status: "CANCELLED", releasedSeats }`.
- Errors: `400` invalid orderCode, `404` không tìm thấy, `409` không còn `PAYMENT_PROCESSING` hoặc đang ở pha `CONFIRMING`.

---

## 5. Admin API (`/api/admin`)

Yêu cầu `Authorization: Bearer <admin-token>` và role `ADMIN` (sai role trả `403` `FORBIDDEN`).

### 5.1. Lấy toàn bộ vé/order — `GET /api/admin/tickets`
- Success (`200`): mảng `{ id, orderCode, ticketCode, eventId, eventTitle, customerName, customerEmail, seatNumber, ticketType, purchaseDate, price, status ("paid" | "cancelled" | "refund_pending" | "refunded" | "processing"), orderStatus }`.

### 5.2. Lấy danh sách hoàn tiền — `GET /api/admin/refunds`
- Success (`200`): mảng đơn hoàn tiền gồm `{ orderCode, totalAmount, status, phase, items, refundBank, refundBankError, refundSnapshot, customerName, customerEmail }`.

### 5.3. Xác nhận đã hoàn tiền — `POST /api/admin/orders/:orderCode/confirm-refund`
- Body: `{ bankBin: string (<= 6 ký tự), bankAccountNo: string (<= 25 ký tự), bankAccountName: string (<= 100 ký tự), note?: string (<= 255 ký tự) }`.
- Success (`200`): `{ orderCode, status: "REFUNDED", refundSnapshot }`.

### 5.4. Báo sai thông tin ngân hàng hoàn tiền — `POST /api/admin/orders/:orderCode/refund-bank-error`
- Body: `{ reason: string (trim 3–255 ký tự) }`.
- Success (`200`): `{ orderCode, refundBankError }`.

### 5.5. Tạo sự kiện — `POST /api/admin/events`
- Body chung: `{ title: string, description?: string, location: string, start_time?: string (ISO), event_type: "SEAT_BASED" | "ZONE_BASED", category?: string (uuid), city?: string (uuid), time?: string, min_price?: number, max_price?: number, image?: string, banner?: string, organizer?: string, highlights?: unknown, rules?: unknown, thumbnails?: string[] }`.
- Nếu `SEAT_BASED`: kèm `seatConfig: { totalSeats: number (>0), price: number (>=0), rowsCount?: number, seatsPerRow?: number }`.
- Nếu `ZONE_BASED`: kèm `zoneConfigs: [{ zoneName: string, count: number (>0), price: number (>=0) }]`.
- Success (`200`): trả thông tin event vừa tạo (`EventResponseDTO`).

### 5.6. Cập nhật sự kiện — `PUT /api/admin/events/:eventId`
- Body: hỗ trợ các field event và config như tạo mới; client nên gửi đầy đủ các field cần giữ.
- Success (`200`): trả thông tin event đã cập nhật (`EventResponseDTO`).

### 5.7. Xóa sự kiện — `DELETE /api/admin/events/:eventId`
- Success (`200`): `{ data: null }`. Lưu ý: DB không bật `ON DELETE CASCADE`, event đã có ghế/đơn liên quan có thể bị từ chối xóa (`400`).