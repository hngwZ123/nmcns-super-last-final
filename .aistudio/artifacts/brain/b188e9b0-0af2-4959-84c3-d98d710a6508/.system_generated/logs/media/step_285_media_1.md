Bạn là Lead Graphic & Motion Designer kiêm Senior Frontend Engineer (React, Vite, TypeScript, CSS Motion).
Hãy thực hiện **đại tu và phát triển đồng bộ** cả phần gợi ý trên **portfolio chính (Fire / 35mm)** và toàn bộ **portfolio phụ — Volt Studio Edition** (cô lập trong `src/volt-edition/`, kích hoạt qua `Alt + Shift + V` hoặc `#demo-volt-edition`) cho **Nguyễn Tuấn Hưng** (MSSV: `26042489`, khóa `QH2026`, ngành Tâm lý học giáo dục liên văn hóa — ULIS-VNU, học phần *Nhập môn công nghệ số và ứng dụng trí tuệ nhân tạo*, deploy tại `https://nguyentuanhung-portfolio.vercel.app/`).

---

### PHẦN A — TỔNG HỢP LỖI BẮT BUỘC PHẢI SỬA (TỪ VIDEO THỰC TẾ & PHẢN HỒI)

1. **Lộ ảnh minh chứng / tài liệu thô (LỖI NGHIÊM TRỌNG NHẤT):**
   - Trong video `20261227-1947-06.5118261.mp4` và các ảnh đính kèm, portfolio phụ đang hiển thị trực tiếp ảnh chụp màn hình Google Drive/Docs, slide tối nhiều chữ/bullet, infographic *Healthy Mind, Better You*, và ảnh robot AI có viền neon/card trắng bóng đổ thô.
   - **Yêu cầu:** **Xóa và gỡ bỏ 100%** các ảnh minh chứng/tài liệu thô này khỏi lưới dự án, scrapbook, fan-deck/nhật ký, modal đọc tuần và lightbox. Không dùng thẻ trắng có `box-shadow` kiểu file đính kèm.

2. **Lệch / nhảy 2 bản "Giới Thiệu" khi chạy transition (LỖI ĐÃ CHỈ RA):**
   - Khung cuối của hiệu ứng chuyển cảnh hiển thị một bản **Giới Thiệu** khác bố cục (ảnh trái + text phải, thanh header khác) so với section **Giới Thiệu** thật (3 cột: tiêu đề căn giữa, `01 / Đôi dòng về mình`, sidebar `Khí chất / Định danh`), gây giật và lệch rõ rệt.
   - **Yêu cầu:** Chọn 1 trong 2 phương án và thực hiện dứt điểm:
     - *Cách A (Ưu tiên):* Đồng bộ khung cuối của effect khớp 100% lưới, tỷ lệ, vị trí và header với section **Giới Thiệu** thật để morph liền mạch thành 1.
     - *Cách B:* Khung cuối của effect chỉ hiển thị chữ **"Giới Thiệu"** (không render preview thu nhỏ lệch layout), thiết kế typography đậm, kerning cân đối, viền/ánh sáng tinh tế đồng bộ tông màu rồi mới reveal vào section thật.

3. **Chuyển cảnh vào Volt Edition bị lẫn trang chính (00:00–00:01):**
   - Vẫn còn khung nền lửa cam của bản chính nhấp nháy trước khi chuyển sang `NTH`.
   - **Yêu cầu:** Đổi sang curtain/splash `#D2FF00` → `#10110F` với monogram `NTH` + `LOADING...`, quét `clip-path` dứt khoát, khóa không để nhấp nháy khung cũ.

4. **Khung lưới cong & tương phản Hero Visor yếu (00:02–00:03):**
   - Lưới cong/vệt tối thiếu sắc nét; mặt nạ visor rê chuột chưa bóc lớp rõ, nhãn/ngày góc dưới còn thô.
   - **Yêu cầu:** Dựng lại visor trail mask mượt bằng `requestAnimationFrame`, ảnh chân dung đen trắng `object-cover object-top`, dọn sạch badge thô ở góc.

5. **Typography display & Marquee bị cắt dấu / đè ảnh (00:04, 00:09, 00:13):**
   - Font display khổ lớn sát mép gây nguy cơ cắt dấu tiếng Việt; dải công cụ/nhãn (`ULIS-VNU`, `Zotero`, `Google Drive`, `ChatGPT`...) và cụm thẻ `NHẬT KÝ` đè lên ảnh tài liệu cũ gây rối mắt.
   - **Yêu cầu:** Tăng `line-height`, `padding` và `overflow` an toàn để không bao giờ cắt dấu tiếng Việt; tách bạch marquee logo/từ khóa với dải ảnh/object.

6. **Lưới dự án, Archive PDF và Footer thiếu nhất quán (00:05–00:13):**
   - Thẻ tài liệu trắng xen kẽ với `KHO PDF GỐC` / danh sách báo cáo PDF; tỷ lệ thẻ, khoảng cách và hover state không đồng nhất; chuyển band giật.

---

### PHẦN B — YÊU CẦU PHÁT TRIỂN THEO 4 CLIP MẪU (LANDO NORRIS)

1. **Thay thế 100% ảnh minh chứng bằng Digital Art Objects:**
   - Thiết kế bộ **object nghệ thuật số** đồng bộ ngôn ngữ với phần dự án của portfolio chính, nhưng theo bảng màu Volt: `#10110F` (carbon), `#262B22` (olive), `#D2FF00` (volt lime), `#F3F4EE` (paper).
   - Phong cách: điêu khắc/vật thể 3D tối giản (obsidian, chrome, brushed aluminum, kính khúc xạ), khung quang học/wireframe, vệt sáng volumetric, đường đồng mức địa hình, node mạng lưới/lăng kính tri thức trừu tượng.
   - **Cấm** chữ nhỏ dày đặc kiểu slide/infographic trong hình; nếu có nhãn trên object chỉ dùng mã tối giản (`01`..`07`, `NTH-26`, `AI`).
   - Giữ ảnh chân dung B&W (`object-top`) ở hero/signature và chữ ký nét vẽ tay `#D2FF00`.

2. **Bám sát cấu trúc & nhịp chuyển động của 4 clip mẫu:**
   - **Header & Contrast Switcher:** Tên 2 dòng góc trái, monogram `NTH` giữa, nút `HỒ SƠ PDF` + nút menu vuông bo góc phải; tự đổi tương phản mượt qua các band `light` / `olive` / `carbon` / `volt`.
   - **Hero Visor & Signature:** Ảnh chân dung nổi trên nền sáng có đường đồng mức mờ; rê chuột mở lớp đồ họa/kết cấu tương phản cao; chữ ký stroke `#D2FF00` chạy mượt theo nhịp.
   - **Marquee, Highlighter & Bio/Scrapbook:** Chữ display chạy ngang 2 chiều + vệt highlight/wipe `#D2FF00` theo dòng; bố cục editorial/scrapbook cân đối, không lệch với mục *Giới Thiệu*.
   - **Fan Deck / Social Carousel:** Cụm 5 thẻ xếp quạt quanh tiêu đề, xòe mượt theo cuộn, sử dụng Digital Art Objects (không dùng ảnh tài liệu cũ).
   - **Projects Grid & Hover Expand:** 1 hệ lưới đồng nhất cho `Tuần 01`–`Tuần 07` với nhãn năm/tên màu `#D2FF00` bên dưới; hover phóng to/nổi bật rõ ràng; giữ lọc danh mục, tìm kiếm, chấm trạng thái `Đã xem` (`localStorage`), chuyển đổi `VI | EN`, modal đọc sạch (Paper/Carbon), mở 7 file PDF gốc (`/pdfs/Tuan-01.pdf` .. `/pdfs/Tuan-07.pdf`), tải gói `.zip`, copy email và nút quay lại `Fire / 35mm`.

3. **Thêm Easter Egg Hint Trigger trên portfolio chính (Fire / 35mm):**
   - Đặt kín đáo ở footer/colophon như một ký hiệu kỹ thuật (`REEL B · VOLT CUT` hoặc `ALT+SHIFT+V`), không phá aesthetic gốc.
   - Hover/focus hoặc bấm 1 lần sẽ mở popover hướng dẫn cách mở bản phụ (`Nhấn Alt + Shift + V` hoặc `#demo-volt-edition`) kèm nút **"Mở Volt Edition ↗"** gọi chung hàm `enterVolt()` / `switchEdition('volt')` (hỗ trợ bàn phím `Enter`/`Space`/`Esc`, `aria-expanded`, mobile tap).

---

### PHẦN C — RÀNG BUỘC KỸ THUẬT & ĐỊNH DẠNG ĐẦU RA

- **Cô lập CSS:** Toàn bộ style Volt scope chặt dưới `.volt-root` và `html.is-volt-edition`, tuyệt đối không rò rỉ làm vỡ bản chính **Fire / 35mm**.
- **Hiệu năng & Accessibility:** Chỉ animate `transform`, `opacity`, `clip-path`; hỗ trợ đầy đủ `prefers-reduced-motion` và `@media print`.
- **Không gộp thành 1 file**; giữ cấu trúc thư mục rõ ràng trong `src/volt-edition/` và component hint riêng trên bản chính (ví dụ `VoltEasterEggHint.tsx`).
- **Định dạng xuất bắt buộc:**
  1. Tóm tắt ngắn gọn các lỗi đã sửa & vị trí áp dụng Easter Egg Hint.
  2. Danh sách các file/ảnh minh chứng cũ cần xóa.
  3. Xuất **code đầy đủ** từng file theo format `=== FILE: <đường dẫn> ===` (không dùng `// ...` cắt bớt code).
  4. Hướng dẫn kiểm tra nhanh (desktop + mobile + `npm run build`).