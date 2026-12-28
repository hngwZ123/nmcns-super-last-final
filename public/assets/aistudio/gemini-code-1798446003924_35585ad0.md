Mình đã có sẵn **mã nguồn open-source của portfolio phụ** (đính kèm trong dự án/tài liệu). Việc của bạn **không phải là xây dựng lại từ đầu**, mà là **tích hợp, chỉnh sửa tối ưu và thay toàn bộ nội dung** từ portfolio chính sang codebase open-source này, đảm bảo chạy mượt chung với portfolio chính. Hãy thực hiện đầy đủ các yêu cầu sau:

## 1. Tích hợp cách vào từ Portfolio chính (Easter Egg Entry)
Kết nối portfolio phụ vào portfolio chính với 2 cách truy cập (kèm nút/phím tắt rõ ràng để quay lại portfolio chính, ví dụ `Esc` hoặc nút Back):
- **Phím tắt ẩn:** Chọn một tổ hợp phím không đụng phím tắt trình duyệt mặc định (ví dụ `Alt + P` hoặc `Shift + E`), và đảm bảo **không kích hoạt** khi người dùng đang gõ trong ô input/textarea/search.
- **Nút ở phần Kết luận (`Tổng kết`):** Đặt một nút/trigger ở cuối phần `Tổng kết` theo kiểu **easter egg** — vừa *hiện rõ, bấm được và không bị lỗi che khuất* khi người xem chú ý, vừa *hơi kín đáo, hòa vào thẩm mỹ xung quanh* (kích thước nhỏ hơn CTA chính, độ tương phản dịu ở trạng thái thường, chỉ nổi bật hơn khi hover bằng hiệu ứng glow/ember hoặc gợi ý nhẹ).

## 2. Port & Thay nội dung (Ưu tiên giữ tiếng Việt, xử lý lỗi font)
- Thay toàn bộ placeholder/dữ liệu mẫu trong mã nguồn open-source bằng nội dung **bám sát portfolio chính** (`Giới thiệu`, các nhiệm vụ `NV1–NV6`, và `Tổng kết`). Có thể biên tập, mở rộng hoặc cắt bớt một phần cho khớp với layout sẵn có của bản open-source, nhưng tuyệt đối không bịa thông tin cá nhân hay số liệu ngoài bản gốc.
- Giữ gọn kiến trúc sẵn có của bản open-source, tránh xung đột CSS/class/state/routing/dependencies với portfolio chính.
- **Quy tắc xử lý font tiếng Việt:**
  1. Kiểm tra kỹ dấu tiếng Việt (`ă, â, đ, ê, ô, ơ, ư` và các tổ hợp dấu) trên mọi vị trí chữ của bản open-source sau khi thay nội dung.
  2. Nếu font gốc bị lỗi dấu, thiếu glyph hoặc lệch baseline, **ưu tiên đổi sang Google Fonts hỗ trợ tiếng Việt đầy đủ** (ví dụ: `Be Vietnam Pro`, `Inter`, `Plus Jakarta Sans`, `Cormorant Garamond`, `Playfair Display` kèm subset `vietnamese`) mà vẫn hợp phong cách.
  3. **CHỈ chuyển toàn bộ nội dung portfolio phụ sang tiếng Anh NẾU KHÔNG CÒN CÁCH NÀO KHÁC** để hiển thị font đẹp và chuẩn (nếu bắt buộc phải làm vậy, ghi rõ lý do ở phần báo cáo cuối).

## 3. Concept & Thẩm mỹ
- Tùy vào mức độ phù hợp và khả năng xử lý sạch đẹp, bạn có thể chọn một trong hai hướng:
  - **Giữ nguyên concept/visual gốc** của mã nguồn open-source, HOẶC
  - **Reskin nhẹ theo concept của portfolio chính** (nền obsidian/espresso tối, điểm nhấn amber/gold/crimson kiểu "hellfire / ember", vibe điện ảnh 35mm).
- Dù chọn hướng nào, phải nhất quán, dễ đọc và không phá hỏng hiệu ứng hay cấu trúc cốt lõi của bản open-source.

## 4. Tự rà soát & Sửa lỗi (Bắt buộc trước khi kết thúc)
Sau khi hoàn tất, **không chỉ kiểm tra code hay build**, mà hãy **tự nhìn trực tiếp vào sản phẩm đang chạy (rendered preview)** để rà soát toàn bộ:
1. **Luồng truy cập:** Test cả phím tắt lẫn nút easter egg ở `Tổng kết`, kiểm tra chuyển cảnh sang portfolio phụ và quay lại portfolio chính.
2. **Dấu tiếng Việt & Nội dung:** Soi từng section sau khi thay nội dung xem có còn sót text mẫu/placeholder của bản open-source, vỡ font, tràn khung hay cắt chữ bất thường không.
3. **Giao diện & Tương phản (Desktop + Mobile):** Kiểm tra overlap, lỗi CSS rò rỉ giữa 2 portfolio (style bleed), độ rõ/kín đáo của nút easter egg, hover/focus và hiệu suất animation.
4. **Kỹ thuật:** Kiểm tra console error, warning runtime và xác nhận mọi tính năng cũ của portfolio chính vẫn hoạt động nguyên vẹn.

Tự phát hiện và **sửa triệt để** mọi lỗi thấy được rồi kiểm tra lại trước khi chốt. Cuối cùng, báo cáo ngắn gọn: (a) phím tắt & vị trí nút easter egg, (b) bạn giữ concept gốc hay reskin theo portfolio chính, (c) tình trạng font/ngôn ngữ (có phải đổi font hay fallback tiếng Anh không), và (d) các lỗi bạn đã tự phát hiện và sửa.