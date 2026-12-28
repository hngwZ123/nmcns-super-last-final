### BỔ SUNG: TỰ RÀ SOÁT PHÍM TẮT + MỞ RỘNG + BẢNG PHÍM TẮT TOÀN CỤC (CHO CẢ 2 PORTFOLIO)

Hãy thực hiện theo đúng 3 bước sau cho cả **portfolio chính (Fire / 35mm)** và **portfolio phụ (Volt Studio Edition — `src/volt-edition/`)**:

#### Bước 1 — Tự rà soát toàn bộ phím tắt hiện có trong dự án
Trước khi code, hãy quét toàn bộ mã nguồn (`keydown`, `keyup`, `keypress`, `hotkey`, `shortcut`, `addEventListener('key...')`) ở cả 2 bản để:
- Liệt kê đầy đủ mọi phím tắt **đã tồn tại** trong code (không được bỏ sót, không bịa).
- Phát hiện và xử lý **xung đột phím tắt** (nếu có 2 nơi cùng bắt 1 tổ hợp phím hoặc quên bỏ qua khi người dùng đang gõ trong `input` / `textarea` / `select` / `contentEditable`).

#### Bước 2 — Bổ sung thêm các phím tắt thực tế & hữu ích
Ngoài các phím tắt đã tìm thấy ở Bước 1, hãy bổ sung thêm (nếu chưa có) để bộ phím tắt đầy đủ và nhất quán cho cả 2 bản:
- **Hệ thống & chuyển đổi:**
  - `Alt + Shift + V` → Chuyển nhanh giữa **Fire / 35mm** ↔ **Volt Studio Edition**
  - `?` (`Shift + /`) → Bật/tắt bảng phím tắt (Keyboard Shortcuts Modal)
  - `Esc` → Đóng modal, drawer, popover hoặc overlay đang mở
  - `L` → Chuyển đổi ngôn ngữ nhanh `VI | EN`
  - `T` → Cuộn mượt lên đầu trang
  - `B` → Cuộn nhanh xuống cuối trang (Footer / Kết luận)
- **Điều hướng nhanh (`G` + phím phụ):**
  - `G` rồi `H` → Hero / Đầu trang
  - `G` rồi `A` → Mục **Giới thiệu**
  - `G` rồi `P` → Khu **Dự án / Tuần 01–07**
  - `G` rồi `K` → Trang **Kết luận** (bản chính) / **Kho hồ sơ gốc** (bản Volt)
- **Tương tác hồ sơ (trong Volt Studio Edition):**
  - `/` → Focus nhanh vào ô tìm kiếm hồ sơ
  - `←` / `→` → Chuyển tuần trước / tuần tiếp theo trong modal đọc
  - `M` → Đánh dấu nhanh tuần đang xem là `Đã xem` / `Chưa xem`
  - `R` → Bật/tắt chế độ đọc `Paper` ↔ `Carbon` trong modal
  - `Enter` / `Space` → Mở hồ sơ đang focus

#### Bước 3 — Dựng `KeyboardShortcutsModal.tsx` (mở bằng CẢ phím tắt lẫn nút visible)
Tạo 1 component dùng chung `src/components/KeyboardShortcutsModal.tsx` tự động đổi theme theo bản hiện tại (**Fire / 35mm**: nền tối + viền/accent cam lửa; **Volt Studio Edition**: `#10110F` + `#D2FF00`).
- **Cách mở (BẮT BUỘC cả 2 cách ở cả 2 bản):**
  1. Nhấn **`?` (`Shift + /`)** ở bất kỳ đâu (trừ khi đang nhập liệu).
  2. Bấm **nút visible cố định** (góc dưới bên trái hoặc cạnh `VI | EN` trên mobile) có icon bàn phím + nhãn ngắn **`Phím tắt (?)`** / **`Shortcuts (?)`**.
- **Hiển thị:** Nhóm rõ ràng theo *Hệ thống*, *Điều hướng nhanh*, *Tương tác hồ sơ*, dùng `<kbd>` sắc nét, **đồng bộ song ngữ `VI | EN`**.
- **Chuẩn kỹ thuật:** `role="dialog" aria-modal="true"`, focus trap, trả focus về nút kích hoạt khi đóng, khóa cuộn nền, đóng bằng `Esc` hoặc click backdrop, tôn trọng `prefers-reduced-motion`, animation chỉ dùng `transform` và `opacity`.

#### Định dạng đầu ra bắt buộc
1. **Bảng kiểm kê** các phím tắt cũ vừa rà soát được + các phím tắt mới bổ sung (ghi rõ file nào đang bắt phím đó).
2. **Code đầy đủ** cho `src/components/KeyboardShortcutsModal.tsx` và tất cả các file đã sửa/tích hợp (không dùng `// ...` cắt bớt).
3. Cách test nhanh trên desktop và mobile + lệnh `npm run build`.