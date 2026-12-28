# MASTER SPECIFICATION: TÁI CẤU TRÚC TOÀN DIỆN VOLT STUDIO EDITION (99% CLONE NHỊP ĐIỆU & THẨM MỸ `landonorris.com`)

Bạn là **Lead Creative Developer & Motion Director** (chuyên React, Vite, TypeScript, Framer Motion / GSAP / CSS GPU Acceleration).
Nhiệm vụ của bạn là **phát triển và đại tu toàn diện** chế độ **Easter Egg — Volt Studio Edition** (`src/volt-edition/`, kích hoạt qua `Alt + Shift + V` hoặc `#demo-volt-edition`) cho portfolio của **Nguyễn Tuấn Hưng** (MSSV: `26042489`, khóa `QH2026`, ULIS-VNU, học phần *Nhập môn công nghệ số và ứng dụng trí tuệ nhân tạo*, deploy tại `https://nguyentuanhung-portfolio.vercel.app/`).

---

## 1. HỆ THỐNG THỊ GIÁC CỐT LÕI (DESIGN SYSTEM)

- **Bảng màu bắt buộc (Strict Color Tokens):**
  - `--volt-paper`: `#F4F4EE` (nền sáng có vân đường đồng mức địa hình SVG mờ `opacity: 0.08`)
  - `--volt-olive`: `#262B22` (nền trung chuyển / tuyên ngôn / scrapbook)
  - `--volt-carbon`: `#10110F` (nền tối sâu cho lưới dự án / showcase / footer)
  - `--volt-lime`: `#D2FF00` (màu nhấn duy nhất cho highlighter, chữ ký stroke, visor accent, nút CTA, nhãn năm/tên)
  - `--volt-ink-dark`: `#141612` | `--volt-ink-light`: `#F4F4EE`
- **Typography & An toàn dấu tiếng Việt:**
  - Display: `Anton` hoặc `Barlow Condensed` (weight 800–900, uppercase, tracking `-0.02em`). **Bắt buộc `line-height: 1.08`–`1.15` và `padding-top/bottom` an toàn để TUYỆT ĐỐI KHÔNG cắt dấu tiếng Việt (`À, Ể, Ỗ, Ư, Ắ...`).**
  - Editorial / Quote: Italic Serif tương phản cao.
  - UI / Metadata / Tag: Monospace hoặc Sans sạch, uppercase, tracking `0.08em`.
- **Cô lập tuyệt đối:** Mọi style bọc trong `.volt-root` và `html.is-volt-edition`. Không làm rò rỉ CSS ra bản chính (**Fire / 35mm**).

---

## 2. LỆNH CẤM & SỬA LỖI BẮT BUỘC (ZERO TOLERANCE)

1. **XÓA 100% ẢNH MINH CHỨNG / TÀI LIỆU THÔ:**
   - Gỡ bỏ ngay mọi ảnh chụp màn hình Google Drive, Google Docs, slide tối nhiều bullet, infographic *Healthy Mind, Better You*, và ảnh robot AI có viền card trắng/bóng đổ thô.
   - **THAY THẾ 100% BẰNG `DigitalArtObject.tsx` (SVG/CSS/Canvas nghệ thuật số độ nét cao)** đồng bộ ngôn ngữ thị giác với phần dự án của bản chính nhưng khoác bảng màu Volt (`#10110F`, `#262B22`, `#D2FF00`, `#F4F4EE`): khối điêu khắc 3D tối giản (obsidian/chrome/kính khúc xạ), khung quang học & ống kính wireframe, đường đồng mức địa hình, node mạng lưới AI trừu tượng.
   - Trên object **không được chứa chữ nhỏ dạng slide**, chỉ cho phép mã định danh tối giản (`01`..`07`, `NTH-26`, `AI`).

2. **SỬA DỨT ĐIỂM LỖI LỆCH 2 BẢN "GIỚI THIỆU":**
   - Không được để khung cuối của effect chuyển cảnh lệch layout với section **Giới Thiệu** thật.
   - Khung cuối của effect chuyển cảnh phải **chỉ hiển thị typography `"GIỚI THIỆU"` thiết kế editorial sắc nét** (tracking cân đối, vệt highlight `#D2FF00`, nền chuyển mượt) hoặc **morph 1:1 trùng khít** lưới/header/tỷ lệ với section **Giới Thiệu** thật.

3. **KHỬ SẠCH NHẤP NHÁY KHI BẬT EASTER EGG:**
   - Khi kích hoạt `Alt + Shift + V` hoặc `#demo-volt-edition`, **curtain `#D2FF00` phủ kín ngay lập tức**, không để lộ khung lửa cam của bản chính nhấp nháy trước khi vào `NTH`.

---

## 3. KIẾN TRÚC 8 BAND — BÁM SÁT 99% 4 VIDEO MẪU (`landonorris.com`)

### Band 1: Curtain Splash Transition (`VoltCurtainSplash.tsx`)
- Toàn màn hình `#D2FF00` -> chữ monogram `NTH` màu `#10110F` căn giữa + chỉ báo `LOADING...` nhỏ ở đáy.
- Mở bằng `clip-path: inset(...)` theo đường cong cubic-bezier `(0.76, 0, 0.24, 1)` mượt dứt khoát (`entering -> hold -> exiting`).

### Band 2: Contrast-Aware Fixed Header (`VoltHeader.tsx` + `useVoltContrastHeader.ts`)
- **Trái:** Tên 2 dòng (`NGUYỄN` / `TUẤN HƯNG`).
- **Giữa:** Monogram `NTH` tối giản.
- **Phải:** Nút phụ **`HỒ SƠ PDF`** + nút menu vuông bo góc (2 gạch chuyển thành `X` mượt khi mở Drawer).
- Tự động đổi màu chữ/nền header mượt theo band đang đi qua (`light` / `olive` / `carbon` / `volt`).

### Band 3: Hero Portrait + Interactive Visor Mask (`VoltHeroVisor.tsx`)
- Nền `--volt-paper` (`#F4F4EE`) kèm lưới đường đồng mức địa hình mờ (`opacity: 0.08`).
- Ảnh chân dung đen trắng sắc nét (`object-cover object-top`), đặt nổi trung tâm.
- Viền mũ/visor mảnh bao vùng đầu. Khi rê chuột, **mặt nạ SVG `volt-visor-trail-mask` chạy bằng `requestAnimationFrame`** mở ra lớp đồ họa tương phản cao (`#D2FF00` + `#10110F` + họa tiết cơ khí/lưới số) rồi thu mượt khi rời chuột.
- Dọn sạch các badge/nhãn góc thô.

### Band 4: Olive Manifesto + Kinetic Highlighter + Marquee (`VoltMarqueeStatement.tsx` & `VoltBlockWipeManifesto.tsx`)
- Chuyển nền mượt sang `--volt-olive` (`#262B22`).
- Chữ display khổ lớn chạy ngang 2 chiều phía sau chân dung B&W + **chữ ký nét vẽ tay `#D2FF00` (`VoltSignature.tsx`) chạy stroke SVG**.
- Các vệt highlighter khối chữ nhật `#D2FF00` quét ngang (`clip-path` / `scaleX`) đồng bộ theo cuộn qua câu tuyên ngôn.

### Band 5: Editorial Bio / Scrapbook (`VoltScrapbookAbout.tsx`)
- Chuyển về nền `--volt-paper` có đường đồng mức mờ.
- Bố cục bất đối xứng editorial: cột ảnh nghệ thuật/chân dung đặt lệch + cột quote serif nghiêng + chữ ký `#D2FF00` bên dưới + 2 cột định danh ngắn gọn (`01 / Đôi dòng về mình`, `Khí chất / Định danh`). Khớp hoàn toàn với hiệu ứng chuyển cảnh dẫn vào mục này.

### Band 6: Projects Grid `TUẦN 01`–`TUẦN 07` + Hover Expand (`VoltProjectsGrid.tsx`)
- Nền `--volt-carbon` (`#10110F`), lưới thẻ đồng nhất tỷ lệ (3 cột desktop, 2 cột tablet, 1 cột mobile).
- **100% ảnh thẻ là `DigitalArtObject` riêng biệt cho từng tuần (`01` đến `07`)**, nhãn tên + mã tuần màu `#D2FF00` đặt ngay dưới thẻ.
- **Hover effect:** Thẻ nổi bật với viền `#D2FF00`, art object bên trong zoom/parallax nhẹ và làm dịu nhẹ các thẻ xung quanh.
- Giữ đầy đủ chức năng: lọc danh mục, ô tìm kiếm, chấm trạng thái **`Đã xem`** (`localStorage`), chuyển đổi **`VI | EN`**, bấm mở **`VoltWeekReaderModal.tsx`** (chế độ đọc Paper/Carbon sạch, link mở PDF gốc `/pdfs/Tuan-01.pdf`..`Tuan-07.pdf`).

### Band 7: Fan Deck / Nhật Ký Carousel (`VoltFanDeck.tsx`)
- Cụm 5 thẻ **Digital Art Objects** xếp quạt xòe ngang quanh tiêu đề lớn, mở rộng góc xoay và khoảng cách mượt theo tiến độ cuộn (`scroll progress`). **Tuyệt đối không nhét ảnh tài liệu chụp màn hình vào đây.**

### Band 8: Archive CTA Split & Finale Footer (`VoltArchiveSplit.tsx` & `VoltFinaleFooter.tsx`)
- **Split 2 cột:** Trái là typography display khổ lớn (`KHO HỒ SƠ GỐC`) + nút CTA **`TẢI GÓI .ZIP ↗`** màu `#D2FF00`; phải là art object/mockup trừu tượng.
- **Footer tối `--volt-carbon`:** Dải logo/từ khóa công cụ (`ULIS-VNU`, `Zotero`, `Google Drive`, `ChatGPT`, `Vercel`...) chạy marquee sạch sẽ, chữ ký `#D2FF00`, nút copy email, và nút quay lại bản chính **`FIRE / 35MM ↗`**.

---

## 4. EASTER EGG HINT TRÊN PORTFOLIO CHÍNH (FIRE / 35MM)

- Tạo component riêng `VoltEasterEggHint.tsx` gắn kín đáo ở cuối footer/colophon của bản chính (dạng ký hiệu phim kỹ thuật: **`REEL B · VOLT CUT`** / `ALT+SHIFT+V`).
- Hover/focus hoặc bấm 1 lần mở popover hướng dẫn: *"Nhấn `Alt + Shift + V` hoặc mở `#demo-volt-edition`"* kèm nút **`Mở Volt Edition ↗`** gọi chung `enterVolt()`.
- Hỗ trợ bàn phím (`Enter`/`Space`/`Esc`, `aria-expanded`) và tap trên mobile.

---

## 5. RÀNG BUỘC KỸ THUẬT & ĐỊNH DẠNG XUẤT BẮT BUỘC

- Chỉ animate `transform`, `opacity`, `clip-path` để đạt 60fps; tôn trọng `prefers-reduced-motion` và `@media print`.
- Giữ nguyên cấu trúc file module hóa trong `src/volt-edition/`.
- **KHÔNG cắt bớt code bằng `// ...`.**
- Xuất theo đúng 4 phần:
  1. Bảng tóm tắt các lỗi đã sửa & vị trí áp dụng.
  2. Danh sách các file ảnh minh chứng cũ cần xóa.
  3. Code đầy đủ từng file (`=== FILE: <đường dẫn> ===`).
  4. Hướng dẫn kiểm tra nhanh (desktop, mobile, và lệnh `npm run build`).