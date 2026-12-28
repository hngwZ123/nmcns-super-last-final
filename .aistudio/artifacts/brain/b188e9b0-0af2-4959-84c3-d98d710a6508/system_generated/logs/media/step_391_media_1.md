# PROMPT SỬA LỖI (A1–A5) + BỔ SUNG 100 TÍNH NĂNG + RÀ SOÁT TOÀN DIỆN VOLT STUDIO EDITION

Hãy cập nhật đồng bộ portfolio chính (**Fire / 35mm**) và portfolio phụ (**Volt Studio Edition** — `src/volt-edition/`, mở qua `Alt + Shift + V` hoặc `#demo-volt-edition`) của **Nguyễn Tuấn Hưng** (`MSSV: 26042489`, khóa `QH2026`, ngành **Tâm lý học giáo dục liên văn hóa** — ULIS-VNU).

---

## PHẦN 1 — 5 LỖI BẮT BUỘC SỬA NGAY (A1 → A5)

### A1. Xóa các hint thừa ở portfolio chính, chỉ giữ ở trang Kết luận và làm nổi bật rõ ràng (`image_45aaa0.png`)
- **Xóa sạch** mọi nút/huy hiệu `REEL B · VOLT CUT` lặp lại ở thanh điều hướng/footer nhỏ hoặc các section khác trên portfolio chính.
- **Chỉ giữ duy nhất 1 điểm kích hoạt** đặt ngay tại **trang Kết luận (`/ket-luan`)**, thiết kế đủ nổi bật (noticeable) để người dùng dễ thấy ngay khi đọc xong: dùng viền/nền tương phản rõ với tông vàng `#D2FF00` hoặc cam lửa, có chấm sáng nhịp nhẹ, ghi rõ hướng dẫn `"Nhấn Alt + Shift + V hoặc bấm để mở Volt Studio Edition ↗"`.

### A2. Xóa bỏ hoàn toàn khung lưới cong/vòm vàng trên Hero (`image_45aa05.png`)
- **Xóa triệt để** SVG/khung lưới cong hình mũ bảo hiểm/visor wireframe bị lệch và thô đang đè lên trên đầu ảnh chân dung ở Hero. Không giữ lại dù ở dạng `opacity` thấp.

### A3. Chỉnh bố cục chữ nền & cho chữ ký chạy liên tục (`image_45a717.jpg`)
- **Chữ display ở nền (`...TÂM LÝ HỌC...`, `QH2026 & AI...`):** Hạ thấp xuống gần chính giữa khung ảnh chân dung (`top`/`translateY` cân giữa theo chiều dọc) và **tăng khoảng cách (`gap`/`margin`) để tách rời rõ 2 dòng chữ**, không dính sát hoặc cắt vào đỉnh khung ảnh.
- **Chữ ký SVG màu `#D2FF00`:** Đổi từ chạy 1 lần sang **hiệu ứng vẽ nét lặp liên tục vô hạn (infinite stroke-dashoffset loop)** mượt mà, giữ nhịp nghỉ ngắn cuối vòng rồi vẽ lại.

### A4. Sửa nhãn định danh MSSV & tên ngành đầy đủ (`image_45a379.png`)
- **Nút/badge màu xanh neon (`#D2FF00`):** Ghi rõ tiền tố **`MSSV: 26042489`** (không chỉ ghi trơ mỗi dãy số `26042489`).
- **Tag ngành học:** Sửa chip ngắn `"TÂM LÝ HỌC"` thành ghi đầy đủ **`TÂM LÝ HỌC GIÁO DỤC LIÊN VĂN HÓA`**.

### A5. Sửa lỗi lag & nháy màn hình xanh khi vào/ra portfolio (`video_1.mp4` 00:02–00:05)
- Trong `video_1.mp4`, khi chuyển từ bản chính sang `#demo-volt-edition` và khi thoát ngược về `/ket-luan`, bị khựng/lag và lộ 1 đoạn màn hình vàng chanh/xanh (`#D2FF00`) kéo dài (`LOADING... 006%`, `RETURNING... 091%`).
- **Cách sửa triệt để:**
  - Rút ngắn thời lượng transition còn **350–450ms** mượt mà, bỏ bộ đếm `LOADING...` / `RETURNING...` giả gây cảm giác lag.
  - Dùng `transform: translate3d(...)` / `opacity` GPU-only thay vì `clip-path` nặng khi mount/unmount; preload CSS/font & component Volt bằng `React.lazy` hoặc render sẵn lớp ẩn nhẹ để vào/ra tức thì, **không nháy khung xanh chói**.

### Ghi chú bổ sung hình ảnh cá nhân
- Tôi sẽ gửi thêm **một vài ảnh cá nhân** trong các lượt tiếp theo để bạn thay thế/bổ sung vào các khung chân dung và scrapbook cho đồng bộ — **hãy chuẩn bị sẵn slot dữ liệu ảnh (`VOLT_PERSONAL_IMAGES` / mảng cấu hình gọn trong `voltData.ts`)** để khi tôi gửi ảnh chỉ cần thả vào 1 chỗ, không phải sửa rải rác từng file.

---

## PHẦN 2 — BỔ SUNG 100 TÍNH NĂNG & VI TƯƠNG TÁC CHO PORTFOLIO

Triển khai thêm **100 tính năng thực tế** sau (tối ưu hiệu năng, không gây rối giao diện):

### Nhóm 1: Điều hướng & Trải nghiệm chuyển cảnh (1–15)
1. Preload bundle Volt khi người dùng hover nút kích hoạt ở `/ket-luan`
2. Khôi phục chính xác vị trí cuộn (`scrollY`) khi thoát Volt về bản chính
3. Thanh tiến độ đọc toàn trang mảnh màu `#D2FF00` ở đỉnh header
4. Scrollspy tự đánh dấu section đang xem trong header & drawer
5. Phím tắt `G` + `H` nhảy nhanh về đầu trang
6. Phím tắt `G` + `P` nhảy nhanh tới lưới dự án
7. Phím tắt `G` + `A` nhảy nhanh tới mục Giới thiệu
8. Phím tắt `Shift + ?` mở bảng phím tắt nhanh (Keyboard Shortcuts Modal)
9. Tự ẩn header khi cuộn xuống sâu và hiện lại khi cuộn lên nhẹ
10. Nút `Scroll to Top` dạng circular progress SVG góc dưới phải
11. Hỗ trợ deep-link trực tiếp tới từng tuần (`#demo-volt-edition?week=03`)
12. Nút chia sẻ URL trang hiện tại kèm copy-feedback
13. Smooth scroll easing có bù chiều cao header (`scroll-margin-top`)
14. Skip-to-content link hỗ trợ người dùng bàn phím / screen reader
15. Transition nhẹ `prefers-reduced-motion` cho mọi hiệu ứng cuộn

### Nhóm 2: Hero, Chân dung & Chữ ký (16–30)
16. Slot quản lý ảnh cá nhân tập trung `VOLT_PERSONAL_IMAGES` trong `voltData.ts`
17. Tự căn chỉnh khung mặt `object-cover object-top` cho mọi ảnh dọc/ngang
18. Vignette radial mềm làm nổi chủ thể chân dung đen trắng
19. Parallax cực nhẹ theo cuộn cho ảnh chân dung và chữ nền
20. Chữ nền 2 hàng tách rời có tốc độ chạy khác nhau (`velocity ratio`)
21. Tạm dừng chữ nền khi hover vào vùng Hero
22. Chữ ký SVG `#D2FF00` chạy nét lặp vô hạn (`stroke-dashoffset` loop)
23. Hiệu ứng glow cực nhẹ cho chữ ký khi hover
24. Nút `Đổi ảnh chân dung` (tự kích hoạt khi mảng ảnh cá nhân có >1 ảnh)
25. Skeleton/blur placeholder mượt khi ảnh cá nhân chưa tải xong
26. Badge trạng thái `SẴN SÀNG · QH2026` tối giản góc dưới
27. Indicator mũi tên scroll cue nhấp nhô nhẹ
28. Tự ngắt vòng lặp animation nặng khi Hero rời viewport (`IntersectionObserver`)
29. Chế độ high-contrast đảm bảo chữ nổi bật trên mọi màn hình
30. Zero CLS (`aspect-ratio` cố định cho khung chân dung)

### Nhóm 3: Typography, Song ngữ `VI | EN` & Cá nhân hóa (31–45)
31. Chuyển đổi song ngữ `VI | EN` tức thì không reload trang
32. Lưu ngôn ngữ đã chọn vào `localStorage`
33. Tự đồng bộ thuộc tính `<html lang="vi">` / `"en"`
34. `font-variant-numeric: tabular-nums` cho MSSV, năm, số tuần
35. `line-height` và `padding` an toàn chống cắt dấu tiếng Việt trên font display
36. Toggle cỡ chữ đọc (`A- / A / A+`) trong modal đọc tài liệu
37. Toggle chế độ đọc `Paper` / `Carbon` trong modal
38. Highlight `::selection` đồng bộ màu `#D2FF00` chữ `#10110F`
39. Nút copy nhanh **`MSSV: 26042489`** có icon đổi sang dấu tick `✓`
40. Nút copy nhanh email kèm toast góc dưới
41. Nút copy nhanh tên đầy đủ + ngành học làm citation
42. Định dạng ngày/giờ cập nhật theo múi giờ Việt Nam (`UTC+7`)
43. Tooltip hiển thị đầy đủ thông tin khi hover chip ngắn
44. Fallback font hệ thống mượt nếu Google Fonts tải chậm
45. Tự động chuyển đổi tiêu đề tab trình duyệt (`document.title`) theo ngôn ngữ & chế độ

### Nhóm 4: Lưới dự án `TUẦN 01`–`TUẦN 07` & Bộ lọc (46–65)
46. Tìm kiếm real-time theo tên, mô tả, công cụ
47. Tìm kiếm không phân biệt dấu tiếng Việt (Unicode NFD normalize)
48. Phím tắt `/` để focus ngay vào ô tìm kiếm
49. Nút `×` xóa nhanh từ khóa tìm kiếm
50. Bộ lọc pills theo nhóm kỹ năng (`Tất cả`, `Lưu trữ`, `AI`, `Thiết kế`, `Nghiên cứu`)
51. Counter trực quan `Hiển thị X / 7 hồ sơ`
52. Sắp xếp (`Mặc định`, `Tuần mới nhất`, `Chưa xem trước`)
53. Chấm neon `#D2FF00` đánh dấu hồ sơ **`Đã xem`**
54. Nút toggle `Đã xem / Chưa xem` ngay trên từng thẻ
55. Thanh tiến độ hoàn thành (`X / 7 đã xem`) ở đầu lưới
56. Nút `Reset trạng thái đã xem` có xác nhận nhẹ
57. Lưu toàn bộ trạng thái đã xem, filter, sort vào `localStorage`
58. Sibling dimming: làm dịu nhẹ các thẻ khác khi hover 1 thẻ
59. Hiệu ứng tilt/parallax nhẹ trên `DigitalArtObject` khi di chuột trong thẻ
60. Badge hiển thị công cụ chính (tối đa 3 tag) gọn dưới mỗi thẻ
61. Empty state đẹp kèm nút `Đặt lại bộ lọc` khi tìm không ra
62. Điều hướng giữa các thẻ bằng phím mũi tên / `Tab` + `Enter`
63. Animation reorder mượt khi lọc/sắp xếp
64. Chế độ chuyển đổi xem `Lưới (Grid)` ↔ `Danh sách (Index List)`
65. Nút mở nhanh PDF gốc trực tiếp từ thẻ (không cần mở modal)

### Nhóm 5: Modal đọc hồ sơ tuần & PDF Viewer (66–80)
66. Mở/đóng modal mượt bằng `transform` + `opacity`
67. Đóng modal bằng `Esc` hoặc click ra vùng ngoài backdrop
68. Focus trap trong modal và trả focus về thẻ cũ khi đóng
69. Khóa cuộn nền trang khi modal đang mở
70. Thanh tiến độ đọc riêng bên trong modal
71. Điều hướng `Tuần trước` / `Tuần tiếp theo` bằng nút hoặc phím `←` / `→`
72. Hiển thị mục lục nhanh các ý chính của tuần
73. Xem trước thời gian đọc ước tính (ví dụ `~2 phút đọc`)
74. Nút mở PDF gốc `/pdfs/Tuan-01.pdf`..`Tuan-07.pdf` trong tab mới
75. Nút tải xuống trực tiếp từng file PDF lẻ
76. Nút copy deep-link dẫn thẳng tới tuần đang đọc
77. Tự động đánh dấu `Đã xem` sau khi mở modal
78. Hiển thị `DigitalArtObject` cỡ lớn sắc nét đầu modal
79. Hỗ trợ vuốt ngang (`swipe left/right`) chuyển tuần trên mobile
80. Nút đóng `X` cố định kích thước lớn dễ chạm trên màn nhỏ

### Nhóm 6: Archive, Footer, Accessibility & Hiệu năng (81–100)
81. Fan Deck 5 thẻ `DigitalArtObject` xếp quạt mở mượt theo cuộn
82. Fallback vuốt ngang mượt cho Fan Deck trên mobile
83. Split section `KHO HỒ SƠ GỐC` với nút `TẢI GÓI .ZIP ↗` fill màu `#D2FF00`
84. Marquee công cụ (`ULIS-VNU`, `Zotero`, `Google Drive`, `ChatGPT`, `Vercel`) dừng khi hover
85. Toast notification stack gọn gàng (tự ẩn sau 2.5s, có thể bấm đóng)
86. Modal / Drawer `QR truy cập nhanh` chia sẻ portfolio trên lớp/slide
87. Nút tải danh bạ `.vcf` (vCard) đồng bộ thông tin sinh viên
88. Nút chuyển nhanh quay lại **Fire / 35mm** mượt không lag
89. Component `VoltStatusBar` nhỏ gọn hiển thị trạng thái phiên (`VI/EN`, `X/7`)
90. Đầy đủ thuộc tính ARIA (`role="dialog"`, `aria-modal`, `aria-expanded`, `aria-pressed`)
91. Tương phản màu chữ/nền đạt tối thiểu WCAG AA
92. Ảnh lazy-loading thông minh (`loading="lazy"`, `decoding="async"`)
93. Không còn bất kỳ `console.error` hay warning React key thiếu
94. Cleanup toàn bộ event listeners, `IntersectionObserver`, `rAF`, timers khi unmount
95. Cô lập CSS 100% dưới `.volt-root` và `html.is-volt-edition`
96. Print stylesheet (`@media print`) ẩn nút tương tác, giữ nội dung sạch
97. Tương thích tốt từ màn hình nhỏ `360px` đến màn hình lớn `2560px`
98. Zero tràn ngang (`overflow-x: clip`) trên mọi breakpoint
99. Giữ nguyên trạng thái `localStorage` an toàn trong khối `try/catch` (chống lỗi chế độ ẩn danh)
100. Thông báo trạng thái chuyển đổi thân thiện bằng `aria-live="polite"`

---

## PHẦN 3 — RÀ SOÁT TOÀN DIỆN (AUDIT CHECKLIST BẮT BUỘC TRƯỚC KHI XUẤT CODE)

Trước khi trả kết quả, hãy tự rà soát lại **toàn bộ portfolio (bản chính + Volt Studio Edition)** và xác nhận đạt 100%:
- **Hình ảnh:** Không còn ảnh minh chứng/tài liệu thô nào sót lại; không có ảnh bị cắt đầu, vỡ nét hoặc gãy link; slot `VOLT_PERSONAL_IMAGES` sẵn sàng nhận thêm ảnh mới.
- **Hiệu ứng:** Đã xóa hẳn khung lưới cong ở Hero; chữ nền nằm gần giữa và tách rời rõ; chữ ký `#D2FF00` chạy lặp liên tục; chuyển cảnh vào/ra mượt không còn nháy màn hình xanh lag.
- **Font & Tiếng Việt:** Không lỗi cắt dấu tiếng Việt trên các heading display khổ lớn; font load ổn định, có fallback sạch.
- **Nội dung:** Badge màu xanh ghi rõ **`MSSV: 26042489`**; chip ngành ghi đầy đủ **`TÂM LÝ HỌC GIÁO DỤC LIÊN VĂN HÓA`**; chỉ giữ **1 nút kích hoạt Volt nổi bật duy nhất tại trang Kết luận**.
- **Định dạng xuất:** Xuất code đầy đủ từng file đã sửa (`=== FILE: <đường dẫn> ===`, không dùng `// ...` cắt bớt), liệt kê ngắn gọn các điểm đã fix và hướng dẫn kiểm tra `npm run build`.