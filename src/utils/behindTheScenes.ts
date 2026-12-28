import type { Lang } from '../i18n/translations';

export interface BehindTheScenesNote {
  surprising: Record<Lang, string>;
  timeConsuming: Record<Lang, string>;
  takeaway: Record<Lang, string>;
}

/**
 * Authentic student reflections ("Ghi chú của Hưng") for each weekly assignment (#31).
 */
export const BEHIND_THE_SCENES_NOTES: Record<string, BehindTheScenesNote> = {
  'bai-01-archive': {
    surprising: {
      vi: 'Chỉ cần đổi cách đặt tên sang chuẩn có số thứ tự và ngày tháng, thời gian tìm lại tệp cũ giảm xuống còn vài giây.',
      en: 'Simply renaming folders with numeric prefixes and ISO dates cut file lookup time to just a few seconds.',
    },
    timeConsuming: {
      vi: 'Rà soát toàn bộ ảnh chụp minh chứng cũ để xóa bản trùng và phân loại đúng nhánh thư mục học phần.',
      en: 'Auditing old screenshots to remove duplicates and sort every item into the exact course branch.',
    },
    takeaway: {
      vi: 'Kỷ luật lưu trữ số là nền móng thầm lặng giúp mọi bài nhóm sau đó không bị thất lạc tài liệu.',
      en: 'Quiet digital archiving discipline keeps every later group project free from lost drafts.',
    },
  },
  'bai-02-sources': {
    surprising: {
      vi: 'Nhiều bài báo trông rất thuyết phục ở tiêu đề nhưng khi kiểm tra nguồn gốc dữ liệu lại thiếu hoàn toàn dẫn chứng gốc.',
      en: 'Several convincing headlines completely lacked primary citations once traced back to their source.',
    },
    timeConsuming: {
      vi: 'Đối chiếu chéo từng nguồn tin theo 5 tiêu chí CRAAP và ghi chú ngắn gọn độ tin cậy của từng đường dẫn.',
      en: 'Cross-checking each source against all five CRAAP criteria and annotating link reliability.',
    },
    takeaway: {
      vi: 'Thói quen dừng lại kiểm chứng 2 phút trước khi trích dẫn giá trị hơn nhiều so với đọc nhanh hàng chục trang.',
      en: 'A two-minute verification pause beats skimming dozens of unverified pages.',
    },
  },
  'bai-03-prompt': {
    surprising: {
      vi: 'Thêm đúng 1 ví dụ đầu ra mong muốn (Examples trong R-C-T-E) làm thay đổi hoàn toàn chất lượng lập luận của AI.',
      en: 'Adding a single concrete output example in R-C-T-E transformed the depth of the AI reasoning.',
    },
    timeConsuming: {
      vi: 'Chạy thử và chụp lại từng vòng tinh chỉnh prompt để thấy rõ sự khác biệt giữa câu lệnh mơ hồ và câu lệnh có cấu trúc.',
      en: 'Running and screenshotting each prompt iteration to contrast vague versus structured queries.',
    },
    takeaway: {
      vi: 'Viết prompt tốt thực chất là luyện tư duy đặt câu hỏi rõ ràng và phản biện kết quả nhận về.',
      en: 'Prompt engineering is really the discipline of asking clear questions and critically reviewing outputs.',
    },
  },
  'bai-04-together': {
    surprising: {
      vi: 'Khung giờ họp ngắn 21:30–22:30 đều đặn mỗi tối lại hiệu quả gấp đôi những buổi họp kéo dài cuối tuần.',
      en: 'Consistent short evening check-ins (21:30–22:30) outperformed marathon weekend meetings.',
    },
    timeConsuming: {
      vi: 'Thống nhất một quy ước đặt tên tệp và cập nhật tiến độ cho đủ 6 thành viên trong cùng không gian số.',
      en: 'Keeping naming rules and status tracking aligned across all six teammates in one shared workspace.',
    },
    takeaway: {
      vi: 'Công cụ chỉ hỗ trợ tốt khi cả nhóm cùng chia sẻ một nhịp làm việc rõ ràng và tôn trọng deadline nhau.',
      en: 'Tools shine only when everyone shares one clear rhythm and respects shared deadlines.',
    },
  },
  'bai-05-create': {
    surprising: {
      vi: 'Bỏ bớt 30% chữ thừa giúp Infographic sức khỏe tinh thần dễ thở, rõ trọng tâm và chạm cảm xúc hơn nhiều.',
      en: 'Cutting 30% of excess copy made the mental health infographic calmer, clearer, and far more resonant.',
    },
    timeConsuming: {
      vi: 'Cân chỉnh bảng màu, độ tương phản và kiểm tra lại từng số liệu y khoa sau khi dựng hình bằng AI tạo sinh.',
      en: 'Balancing palette contrast and fact-checking every wellness claim after generating visuals with AI.',
    },
    takeaway: {
      vi: 'AI mở ra rất nhiều phác thảo nhanh, nhưng mắt thẩm mỹ và sự chắt lọc nội dung luôn thuộc về con người.',
      en: 'AI accelerates exploration, yet editorial taste and factual care always remain human work.',
    },
  },
  'bai-06-ethics': {
    surprising: {
      vi: 'Những tình huống “vùng xám” về đạo đức học thuật khó trả lời hơn hẳn các quy tắc đúng–sai rạch ròi trên giấy.',
      en: 'Gray-area academic ethics scenarios proved far tougher to judge than textbook right-or-wrong rules.',
    },
    timeConsuming: {
      vi: 'Suy ngẫm và viết rõ ranh giới minh bạch khi nào nên dùng AI hỗ trợ, khi nào phải tự mình suy nghĩ hoàn toàn.',
      en: 'Articulating a clear personal boundary between AI assistance and independent intellectual work.',
    },
    takeaway: {
      vi: 'Ghi chú minh bạch việc sử dụng AI không làm bài viết yếu đi mà ngược lại tạo nên sự tin cậy lâu dài.',
      en: 'Transparent AI disclosure strengthens academic trust rather than diminishing the author’s voice.',
    },
  },
  'bai-07-learn': {
    surprising: {
      vi: 'Khi gom cả 7 tuần thành một hồ sơ thống nhất, mình mới nhận ra mạch tiến bộ rõ rệt từ lưu trữ đến phản tư đạo đức.',
      en: 'Seeing all seven weeks side by side revealed a clear arc from archiving fundamentals to ethical reflection.',
    },
    timeConsuming: {
      vi: 'Biên tập toàn bộ minh chứng gốc, thiết kế lại giao diện biên tập 35mm và kiểm tra xuất PDF không lỗi font.',
      en: 'Curating original evidence, shaping the 35mm editorial shell, and verifying flawless Vietnamese PDF export.',
    },
    takeaway: {
      vi: 'Một portfolio tốt không chỉ trưng bày kết quả cuối, mà kể lại trung thực hành trình học cách học.',
      en: 'A strong portfolio shows more than final deliverables—it honestly documents learning how to learn.',
    },
  },
};
