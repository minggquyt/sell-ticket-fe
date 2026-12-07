# Prompt Script cho Antigravity — Code Toàn Bộ Màn Hình Admin (Frames 14 → 19)

> **Hướng dẫn cho đồng đội trước khi dán vào Antigravity:**
> 1. Đảm bảo tài khoản Figma của bạn đã được cấp quyền xem/đọc file Figma của dự án (`WEB-BÁN-VÉ-SK---VERSION-1`) và Figma MCP trên máy bạn đang hoạt động với token của chính bạn.
> 2. Môi trường local của bạn trỏ Backend API về `http://localhost:3000` (nếu dự án có dùng biến môi trường như `VITE_API_BASE_URL`, đặt mặc định/fallback là `http://localhost:3000`).
> 3. Dán toàn bộ nội dung trong khối mã bên dưới vào Antigravity.
> 4. Yêu cầu Antigravity triển khai và kiểm tra **lần lượt theo 3 pha (`Pha 1: Frame 14–16` → `Pha 2: Frame 17` → `Pha 3: Frame 18–19`)** để đạt độ chính xác cao nhất về UI lẫn logic nghiệp vụ.

---

## Nội dung Prompt gửi cho Antigravity

```markdown
Bạn là kỹ sư Frontend Senior (React + TypeScript). Hãy đọc kỹ `AGENT.md`, `docs/api-schema.md` và `docs/business-rules.md` trước khi lập kế hoạch hoặc chỉnh sửa/tạo bất kỳ file nào. Đồng thời rà soát cấu trúc router, auth state, HTTP client, UI theme (Dark Mode), component/style dùng chung và các file hiện có trong repository để đảm bảo tính đồng nhất cao.

### Mục tiêu tổng quát
Triển khai hoàn chỉnh toàn bộ khu vực **Admin** dựa trên dữ liệu thiết kế từ Figma MCP cho dải **Frame 14 đến Frame 19**, kết nối đúng Backend API local tại **`http://localhost:3000`** (ưu tiên biến môi trường nếu có cấu hình, mặc định `http://localhost:3000`, tránh hardcode rải rác nhiều nơi bằng cách gom vào config/service chung) và tuân thủ nghiêm ngặt mọi quy tắc nghiệp vụ của dự án.

### Quy tắc điều hướng, Layout & Phân quyền ADMIN
1. **Khi `role === "ADMIN"`:**
   - Chỉ hiển thị khu vực **Quản trị** với **3 mục / tab**:
     - **Quản lý sự kiện** (Frames `14`, `15`, `16`)
     - **Quản lý vé** (Frame `17`)
     - **Hoàn tiền thủ công** / **Yêu cầu Hoàn tiền** (Frames `18`, `19`)
   - **Ẩn hoàn toàn** điều hướng và trang dành cho Customer gồm **"Khám phá sự kiện"** và **"Lịch sử đặt vé"** đối với tài khoản `ADMIN`. Nếu `ADMIN` truy cập trực tiếp URL của trang Customer, chặn/điều hướng hợp lệ về khu vực **Quản trị**.
2. **Header & Sidebar Admin:**
   - Thanh header phía trên vùng nội dung chính gọn gàng, hiển thị breadcrumb theo dạng `Admin > <Tên hiện trang/tab tại>` (đổi động theo tab đang mở), không đặt thêm chữ `Quản trị` hay dropdown tài khoản dư thừa trên top header.
   - Sidebar bên trái có logo `nhịp.` kèm badge nhỏ `ADMIN PORTAL` ngay bên dưới logo, danh sách điều hướng 3 mục quản trị rõ ràng (hỗ trợ badge đếm số lượng bên phải nếu có), và ở cuối sidebar hiển thị khối thông tin quản trị viên kèm nút **Đăng xuất** tách biệt, rõ ràng, không bị đè/chèn chữ với footer.
3. **Xử lý lỗi xác thực & phân quyền:**
   - `401` (`AUTH_REQUIRED`, `TOKEN_EXPIRED`, `TOKEN_INVALID`): dọn phiên đăng nhập **1 lần** và điều hướng về màn hình đăng nhập.
   - `403` (`FORBIDDEN`): hiển thị thông báo lỗi không có quyền truy cập, **tuyệt đối không** tự động đăng xuất.

---

### Nguồn thiết kế Figma theo từng cụm Frame (14 → 19)
Chỉ đọc và bám sát đúng các node/frame được chỉ định dưới đây qua Figma MCP:

- **Cụm 1 — Quản lý Sự kiện (Frames `14`, `15`, `16`):**
  - Frame 14 (Danh sách & Xóa sự kiện): [https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-2&t=TU05rO7boxAWXIdC-4](https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-2&t=TU05rO7boxAWXIdC-4)
  - Frame 15 (Tạo / Sửa sự kiện `SEAT_BASED`): [https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-53&t=TU05rO7boxAWXIdC-4](https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-53&t=TU05rO7boxAWXIdC-4)
  - Frame 16 (Tạo / Sửa sự kiện `ZONE_BASED`): [https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-106&t=TU05rO7boxAWXIdC-4](https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-106&t=TU05rO7boxAWXIdC-4)
- **Cụm 2 — Quản lý Vé (Frame `17`):**
  - Frame 17 (Quản lý Vé & Check-in): [https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-159&t=TU05rO7boxAWXIdC-4](https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-159&t=TU05rO7boxAWXIdC-4)
- **Cụm 3 — Quản lý Hoàn tiền thủ công (Frames `18`, `19`):**
  - Frame 18 (Danh sách Yêu cầu Hoàn tiền): [https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-210&t=TU05rO7boxAWXIdC-4](https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-210&t=TU05rO7boxAWXIdC-4)
  - Frame 19 (Modal Xử lý Hoàn tiền & Báo lỗi ngân hàng): [https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-261&t=TU05rO7boxAWXIdC-4](https://www.figma.com/design/LsaF51HnYgfR3YPDbwaF5g/WEB-B%C3%81N-V%C3%89-SK---VERSION-1?node-id=15-261&t=TU05rO7boxAWXIdC-4)

---

### Đặc tả chi tiết từng cụm Frame cần triển khai

#### 1. Cụm Frame `14`, `15`, `16` — Quản lý Sự kiện
Bám sát UI, màu sắc, khoảng cách, typography và trạng thái của các frame `14`, `15`, `16`:
- **Danh sách sự kiện (`GET http://localhost:3000/api/events` — bám sát Frame `14`):**
  - Tìm kiếm theo tên sự kiện, lọc theo loại sự kiện (`Tất cả` / `SEAT_BASED` / `ZONE_BASED`).
  - Hiển thị danh sách/bảng sự kiện rõ ràng (tên sự kiện, ban tổ chức/danh mục, loại sự kiện, thời gian, địa điểm, khoảng giá, các nút thao tác Sửa / Xóa).
- **Tạo & Chỉnh sửa sự kiện (`POST http://localhost:3000/api/admin/events`, `PUT http://localhost:3000/api/admin/events/:eventId`):**
  - Đầy đủ thông tin chung của sự kiện theo schema (`title`, `description`, `location`, `start_time`, `event_type`, `category`, `city`, `time`, `min_price`, `max_price`, `image`, `banner`, `organizer`, `highlights`, `rules`, `thumbnails` — kiểm tra chính xác tên trường trong `docs/api-schema.md`).
  - **Frame `15` (`SEAT_BASED`):** Form/cấu hình `seatConfig` với validation hợp lệ (`totalSeats > 0`, `price >= 0`, `rowsCount`, `seatsPerRow`).
  - **Frame `16` (`ZONE_BASED`):** Form/cấu hình động `zoneConfigs` dạng danh sách khu vực `[{ zoneName, count > 0, price >= 0 }]`, cho phép thêm/xóa từng khu vực và validate đầy đủ.
- **Xóa sự kiện (`DELETE http://localhost:3000/api/admin/events/:eventId`):**
  - Hiển thị modal xác nhận trước khi xóa (bám sát modal xác nhận xóa trong Frame `14`).
  - Nếu backend trả lỗi do sự kiện đã có ghế/đơn hàng liên quan (`400` / không cascade), hiển thị thông báo lỗi rõ ràng, dễ hiểu cho admin.

#### 2. Cụm Frame `17` — Quản lý Vé
Bám sát UI, bố cục bảng và badge của Frame `17`, tích hợp `GET http://localhost:3000/api/admin/tickets` (hỗ trợ lọc theo sự kiện, trạng thái, tìm kiếm theo mã vé / tên / email người mua):
- Bảng hiển thị **đúng 7 cột** theo thứ tự:
  1. **MÃ VÉ**
  2. **SỰ KIỆN**
  3. **NGƯỜI MUA**
  4. **HẠNG VÉ / VỊ TRÍ**
  5. **GIÁ TIỀN**
  6. **TRẠNG THÁI**
  7. **CHECK-IN**
- **Quy tắc trạng thái vé & thao tác cột `CHECK-IN`:**
  - Khi vé có trạng thái là **"Đã thanh toán"**, tại cột **CHECK-IN** hiển thị nút **"Soát vé"**.
  - Khi Admin nhấn nút **"Soát vé"**: cập nhật trạng thái vé chuyển từ **"Đã thanh toán"** thành **"Đã check-in"**, đồng thời giá trị ở cột **CHECK-IN** chuyển thành **"Hoàn tất"** và vô hiệu hóa thao tác soát vé lặp lại trên vé đó (gọi endpoint/service soát vé tương ứng nếu có trong `docs/api-schema.md` hoặc cập nhật trạng thái đồng bộ đúng hợp đồng BE).
  - Với các vé không ở trạng thái `"Đã thanh toán"`, hiển thị trạng thái và giá trị cột **CHECK-IN** tương ứng rõ ràng, bám sát Frame `17`.

#### 3. Cụm Frame `18`, `19` — Quản lý Hoàn tiền thủ công
Bám sát UI danh sách của Frame `18` và hai modal xử lý của Frame `19`:
- **Danh sách yêu cầu hoàn tiền (`GET http://localhost:3000/api/admin/refunds` — bám sát Frame `18`):**
  - Bao gồm cả các đơn chuyển sang trạng thái `REFUND_PENDING` do thanh toán trễ hạn, hỗ trợ lọc/tìm kiếm theo mã đơn / email / trạng thái.
  - Hiển thị rõ thông tin ngân hàng nhận hoàn tiền của khách (`bankBin`, `bankAccountNo`, `bankAccountName`), số tiền cần hoàn và chỉ báo cảnh báo nếu đơn đã từng bị báo sai thông tin ngân hàng trước đó.
- **Modal Xác nhận đã hoàn tiền (`POST http://localhost:3000/api/admin/orders/:orderCode/confirm-refund` — bám sát Frame `19`):**
  - Hiển thị thông tin ngân hàng thụ hưởng của khách và số tiền hoàn.
  - Hỗ trợ tạo/hiển thị mã QR chuyển tiền nhanh cho Admin quét.
  - Cho phép nhập `note` (tùy chọn, tối đa 255 ký tự) và gửi payload đủ `{ bankBin, bankAccountNo, bankAccountName, note }`.
- **Modal Báo sai thông tin ngân hàng (`POST http://localhost:3000/api/admin/orders/:orderCode/refund-bank-error` — bám sát Frame `19`):**
  - Bắt buộc nhập `reason` (sau khi `trim` có độ dài từ **3 đến 255 ký tự**) để yêu cầu khách cập nhật lại tài khoản ngân hàng (không tạo trạng thái từ chối hoàn tiền vĩnh viễn khác).

---

### Kiến trúc, Trạng thái & Quy trình làm việc bắt buộc
- **Phân tầng kiến trúc:** Tổ chức mã nguồn rõ ràng theo `src/types/`, `src/services/`, `src/hooks/`, `src/components/`, `src/features/admin/`, `src/utils/` (hoặc cấu trúc tương ứng trong `AGENT.md`), không nhồi toàn bộ logic API và UI vào một file duy nhất.
- **4 trạng thái giao diện bắt buộc:** Mọi màn hình/bảng/modal/form đều phải xử lý đầy đủ `loading`, `empty`, `error`, `success`.
- **Chống double-submit & an toàn dữ liệu:** Disable nút khi đang gửi request (`isSubmitting` / `isPending`), kiểm tra kiểu dữ liệu/null/undefined trước khi render, không lộ token/secret ra log hay code.
- **Cách thực thi theo từng giai đoạn:**
  1. Ở phản hồi đầu tiên, hãy liệt kê ngắn gọn kế hoạch các file sẽ tạo/sửa theo từng cụm (`Layout & Role Admin` → `Frames 14–16` → `Frame 17` → `Frames 18–19`), sau đó tiến hành code theo từng cụm rõ ràng, kiểm tra TypeScript/build không lỗi và báo cáo tóm tắt những gì đã hoàn thành ở từng cụm.
```