import type { PortfolioState } from '../types/portfolio';

export const SEED_PORTFOLIO: PortfolioState = {
  profile: {
    fullName: 'Nguyễn Tuấn Hưng',
    studentId: '25020168',
    school: 'Trường Đại học Công nghệ — ĐHQGHN',
    faculty: 'Khoa Công nghệ Thông tin',
    cohort: 'K70 · CS1',
    courseName: 'Nhập môn Công nghệ số',
    courseCode: 'UET · NMCNS',
    semester: 'Học kỳ 1 · 2026–2027',
    location: 'Cầu Giấy, Hà Nội',
    headline: 'Hồ sơ năng lực số & hành trình học tập',
    bio: 'Tôi là sinh viên năm nhất tại Đại học Quốc gia Hà Nội. Portfolio này tổng hợp các bài tập thực hành, báo cáo dữ liệu và sản phẩm đa phương tiện được hoàn thành xuyên suốt học phần Nhập môn Công nghệ số.',
    goal: 'Rèn luyện tư duy dữ liệu, kỹ năng trình bày học thuật mạch lạc và sử dụng công cụ trí tuệ nhân tạo có trách nhiệm trong học tập lẫn công việc tương lai.',
    email: '25020168@vnu.edu.vn',
    githubUrl: 'https://github.com/tuanhung-vnu',
    avatarUrl: '/assets/aistudio/image_b7a0bdcf.png',
  },
  assignments: [
    {
      id: 'phan-tich-du-lieu-bang-tinh',
      index: '01',
      title: 'Phân tích thói quen tự học sinh viên bằng bảng tính',
      subtitle: 'Bài tập dữ liệu tuần 5–6 · Trực quan hóa thống kê mô tả',
      category: 'du-lieu-bang-tinh',
      weekLabel: 'Tuần 05–06',
      completedDate: '10/2026',
      tools: ['Google Sheets', 'Excel', 'Pivot Table'],
      featured: true,
      artworkVariant: 'photo',
      imageUrl: '/src/assets/images/project_spreadsheet_data_1798123042375.jpg',
      imageAlt: 'Máy tính xách tay hiển thị biểu đồ cột màu xanh coban và bảng dữ liệu trên bàn sáng',
      objective:
        'Làm sạch tập dữ liệu khảo sát, sử dụng hàm tổng hợp điều kiện và trình bày biểu đồ dễ đọc nhằm rút ra nhận định thực tiễn.',
      summary:
        'Tổng hợp dữ liệu khảo sát ẩn danh từ 64 sinh viên về thời gian tự học, công cụ ghi chú và mức độ tập trung trong tuần thi giữa kỳ.',
      processSteps: [
        'Chuẩn hóa định dạng số giờ học, loại bỏ bản ghi trùng lặp và kiểm tra giá trị ngoại lệ.',
        'Áp dụng SUMIFS, COUNTIFS, XLOOKUP và Pivot Table để phân nhóm theo ngành học.',
        'Chọn biểu đồ cột so sánh và biểu đồ đường xu hướng thay vì biểu đồ tròn nhiều lát.',
      ],
      deliverables: [
        'Tệp bảng tính gồm 3 trang: Dữ liệu gốc, Bảng phân tích, Báo cáo biểu đồ.',
        'Tóm tắt 4 phát hiện chính trong 1 trang trình bày.',
      ],
      reflection:
        'Thiết kế một biểu đồ rõ ràng khó hơn việc tạo ra nhiều công thức phức tạp. Khi loại bỏ lưới thừa và ghi đơn vị trực tiếp trên trục, người đọc hiểu ngay thông điệp chính.',
      externalUrl: '',
    },
    {
      id: 'tim-kiem-danh-gia-thong-tin',
      index: '02',
      title: 'Tìm kiếm nâng cao & đánh giá độ tin cậy nguồn tin học thuật',
      subtitle: 'Báo cáo thực hành tuần 2–3 · Khai thác cơ sở dữ liệu số',
      category: 'thong-tin-tai-lieu',
      weekLabel: 'Tuần 02–03',
      completedDate: '09/2026',
      tools: ['Google Scholar', 'Thư viện số VNU', 'Tiêu chí CRAAP'],
      artworkVariant: 'photo',
      imageUrl: '/src/assets/images/project_research_ethics_1798123040323.jpg',
      imageAlt: 'Bàn học nghiên cứu với sổ tay ghi chú học thuật, tài liệu in và máy tính xách tay',
      objective:
        'Xây dựng quy trình tìm kiếm chính xác bằng toán tử logic và kiểm chứng tính xác thực của tài liệu trực tuyến trước khi trích dẫn vào tiểu luận.',
      summary:
        'Ứng dụng bộ lọc filetype, site:.edu.vn và thang đánh giá CRAAP để phân loại 12 nguồn tài liệu về chủ đề chuyển đổi số giáo dục đại học tại Việt Nam.',
      processSteps: [
        'Xác định từ khóa chính, từ khóa tiếng Anh tương đương và xây dựng chuỗi truy vấn Boolean.',
        'Sàng lọc kết quả từ Google Scholar và Cổng tài nguyên học liệu số ĐHQGHN.',
        'Chấm điểm từng nguồn theo 5 tiêu chí: Cập nhật, Liên quan, Uy tín, Chính xác và Mục đích.',
        'Tổng hợp bảng đối chiếu độ tin cậy kèm ghi chú cách trích xuất dữ liệu an toàn.',
      ],
      deliverables: [
        'Báo cáo PDF 6 trang trình bày quy trình truy vấn và bảng kiểm chứng nguồn.',
        'Danh mục 12 tài liệu tham khảo chuẩn APA 7th.',
      ],
      reflection:
        'Trước học phần này tôi thường lấy thông tin từ kết quả đầu tiên trên công cụ tìm kiếm. Sau bài tập, việc đối chiếu tác giả, ngày xuất bản và nguồn gốc dữ liệu giúp bài viết thuyết phục hơn rõ rệt.',
      externalUrl: '',
    },
    {
      id: 'poster-slide-he-luoi',
      index: '03',
      title: 'Thiết kế bộ slide & poster học thuật theo hệ lưới Swiss',
      subtitle: 'Sản phẩm đa phương tiện tuần 8–9 · Truyền thông trực quan',
      category: 'da-phuong-tien',
      weekLabel: 'Tuần 08–09',
      completedDate: '10/2026',
      tools: ['Figma', 'Canva', 'Google Slides'],
      artworkVariant: 'photo',
      imageUrl: '/src/assets/images/project_multimedia_poster_1798123041164.jpg',
      imageAlt: 'Các bản in poster bố cục hệ lưới và bảng màu xanh coban xếp gọn trên bàn studio trắng',
      objective:
        'Áp dụng phân cấp thị giác, độ tương phản màu và khoảng trắng hợp lý để trình bày chủ đề công nghệ dễ tiếp cận cho khán giả đại học.',
      summary:
        'Chuyển hóa bài báo nghiên cứu dài 8 trang thành poster khổ A2 và bộ 10 slide thuyết trình 5 phút với bố cục nhất quán và phông chữ tiếng Việt sắc nét.',
      processSteps: [
        'Tách nội dung thành các ý chính theo mạch Vấn đề — Giải pháp — Số liệu — Kết luận.',
        'Xây dựng lưới 12 cột, giới hạn tối đa 2 họ phông chữ và 1 màu nhấn chủ đạo.',
        'Kiểm tra độ tương phản chữ và khoảng cách lề khi trình chiếu ở khoảng cách xa.',
      ],
      deliverables: [
        'Poster A2 xuất bản PDF độ phân giải in ấn.',
        'Bộ slide thuyết trình 10 trang kèm ghi chú người trình bày.',
      ],
      reflection:
        'Cắt bỏ chữ thừa trên slide giúp phần thuyết trình tự nhiên hơn hẳn. Khán giả lắng nghe người nói thay vì cố đọc một bức tường văn bản.',
      externalUrl: '',
    },
    {
      id: 'ung-dung-ai-co-trach-nhiem',
      index: '04',
      title: 'Quy trình ứng dụng AI tạo sinh có trách nhiệm trong học tập',
      subtitle: 'Dự án chuyên đề tuần 11–12 · Kiểm chứng & minh bạch trích dẫn',
      category: 'ai-an-toan-so',
      weekLabel: 'Tuần 11–12',
      completedDate: '11/2026',
      tools: ['Prompt Engineering', 'NotebookLM', 'Nhật ký đối chiếu'],
      artworkVariant: 'photo',
      imageUrl: '/src/assets/images/project_ai_collaboration_1798123041465.jpg',
      imageAlt: 'Máy tính bảng hiển thị sơ đồ luồng hệ thống cạnh tai nghe và sổ ghi chú trên bàn xám sáng',
      objective:
        'Phân biệt rõ phạm vi được phép dùng AI hỗ trợ (gợi ý dàn ý, phản biện lập luận) và nghĩa vụ tự kiểm chứng thông tin gốc.',
      summary:
        'Thử nghiệm thiết kế câu lệnh có cấu trúc theo vai trò, ngữ cảnh và ràng buộc đầu ra, sau đó lập bảng kiểm chứng các thông tin dễ sai lệch.',
      processSteps: [
        'Ghi lại câu lệnh gốc và câu lệnh đã cải tiến để đánh giá chất lượng câu trả lời.',
        'Đối chiếu toàn bộ số liệu và trích dẫn AI gợi ý với tài liệu gốc của môn học.',
        'Viết phần công bố minh bạch (AI Disclosure) nêu rõ mức độ sử dụng công cụ.',
      ],
      deliverables: [
        'Sổ tay 15 mẫu prompt học thuật kèm ví dụ đối chứng trước/sau.',
        'Bảng quy tắc tự kiểm soát đạo đức khi sử dụng AI trong nhóm bài tập.',
      ],
      reflection:
        'AI hữu ích nhất khi đóng vai trò người phản biện câu hỏi, không phải người viết thay bài. Tư duy phản biện và trách nhiệm học thuật vẫn thuộc về người học.',
      externalUrl: '',
    },
    {
      id: 'soan-thao-trich-dan-apa',
      index: '05',
      title: 'Chuẩn hóa tiểu luận & quản lý tài liệu tham khảo tự động',
      subtitle: 'Bài tập thực hành tuần 4 · Định dạng văn bản học thuật',
      category: 'thong-tin-tai-lieu',
      weekLabel: 'Tuần 04',
      completedDate: '09/2026',
      tools: ['Microsoft Word', 'Zotero', 'Chuẩn APA 7th'],
      artworkVariant: 'citation-grid',
      imageAlt: 'Minh họa bố cục trang tài liệu học thuật và hệ thống chỉ mục trích dẫn tự động',
      objective:
        'Tạo mẫu tài liệu dài với mục lục tự động, đánh số hình bảng liên kết chéo và đồng bộ trích dẫn qua thư viện Zotero.',
      summary:
        'Xây dựng bộ mẫu báo cáo khoa học chuẩn cho sinh viên VNU gồm trang bìa, danh mục chữ viết tắt, Heading Styles và trích dẫn tự động.',
      processSteps: [
        'Thiết lập Styles cho Heading 1–3, nội dung chính và chú thích bảng biểu.',
        'Nhập nguồn tài liệu từ trình duyệt vào Zotero và kiểm tra đủ trường tác giả, năm.',
        'Xuất mục lục và danh mục tài liệu tham khảo tự động không chỉnh tay.',
      ],
      deliverables: [
        'Mẫu tài liệu .docx tái sử dụng cho nhiều học phần.',
        'Thư viện Zotero mẫu gồm 10 nguồn có chú thích đọc nhanh.',
      ],
      reflection:
        'Chỉ mất 20 phút thiết lập Styles ban đầu nhưng tiết kiệm hàng giờ mỗi khi thêm hoặc xóa một mục trong báo cáo dài.',
      externalUrl: '',
    },
    {
      id: 'an-toan-thong-tin-ca-nhan',
      index: '06',
      title: 'Kiểm toán bảo mật tài khoản & vệ sinh số cá nhân',
      subtitle: 'Chuyên đề tuần 13–14 · Quyền riêng tư & an toàn mạng',
      category: 'ai-an-toan-so',
      weekLabel: 'Tuần 13–14',
      completedDate: '12/2026',
      tools: ['Bitwarden', '2FA Authenticator', 'Google Privacy'],
      artworkVariant: 'security-grid',
      imageAlt: 'Minh họa kiến trúc bảo mật nhiều lớp gồm mật khẩu mạnh và xác thực hai yếu tố',
      objective:
        'Rà soát rủi ro lộ lọt thông tin cá nhân, nhận diện thư lừa đảo (phishing) và thiết lập thói quen sao lưu dữ liệu 3-2-1.',
      summary:
        'Hoàn thiện bảng kiểm tra an toàn số cá nhân bao gồm quản lý mật khẩu duy nhất, kích hoạt xác thực hai lớp và phân quyền chia sẻ tệp đám mây.',
      processSteps: [
        'Kiểm tra các tài khoản dùng chung mật khẩu và chuyển sang trình quản lý mật khẩu.',
        'Bật xác thực hai bước bằng ứng dụng sinh mã cho email trường và GitHub.',
        'Thiết lập quy trình sao lưu học liệu theo nguyên tắc 3 bản sao, 2 phương tiện, 1 bản đám mây.',
      ],
      deliverables: [
        'Bảng danh mục kiểm tra an toàn số cá nhân 18 tiêu chí.',
        'Infographic hướng dẫn nhận biết email giả mạo cho sinh viên năm nhất.',
      ],
      reflection:
        'Bảo mật cá nhân không phải việc của riêng chuyên gia an ninh mạng; vài thói quen nhỏ như kiểm tra tên miền liên kết và dùng 2FA giảm phần lớn rủi ro thường ngày.',
      externalUrl: '',
    },
  ],
  skills: [
    {
      id: 'core-digital',
      title: 'Năng lực thông tin & học thuật',
      subtitle: 'Tổ chức tri thức, tra cứu và trích dẫn chuẩn mực.',
      items: [
        {
          name: 'Tìm kiếm & kiểm chứng nguồn tin',
          level: 'Thành thạo',
          note: 'Toán tử logic, Google Scholar, tiêu chí CRAAP.',
        },
        {
          name: 'Soạn thảo tài liệu dài & trích dẫn',
          level: 'Thành thạo',
          note: 'Word Styles, mục lục tự động, Zotero (APA 7th).',
        },
        {
          name: 'Hợp tác trực tuyến & quản lý tệp',
          level: 'Khá',
          note: 'Google Workspace, phân quyền Drive, quy tắc đặt tên.',
        },
      ],
    },
    {
      id: 'data-media',
      title: 'Dữ liệu & đa phương tiện',
      subtitle: 'Biến số liệu và ý tưởng thành sản phẩm trực quan.',
      items: [
        {
          name: 'Xử lý & trực quan hóa bảng tính',
          level: 'Khá',
          note: 'Hàm điều kiện, Pivot Table, thiết kế biểu đồ.',
        },
        {
          name: 'Thiết kế slide & poster hệ lưới',
          level: 'Thành thạo',
          note: 'Figma, Canva, phân cấp chữ và tương phản màu.',
        },
        {
          name: 'Xây dựng portfolio web cơ bản',
          level: 'Đang rèn luyện',
          note: 'Cấu trúc HTML ngữ nghĩa, thiết kế đáp ứng di động.',
        },
      ],
    },
    {
      id: 'ai-safety',
      title: 'AI tạo sinh & an toàn số',
      subtitle: 'Khai thác công nghệ hiệu quả, minh bạch và an toàn.',
      items: [
        {
          name: 'Thiết kế câu lệnh (Prompting)',
          level: 'Khá',
          note: 'Cấu trúc vai trò, ngữ cảnh, ràng buộc và kiểm chứng.',
        },
        {
          name: 'Đánh giá đạo đức & trích dẫn AI',
          level: 'Thành thạo',
          note: 'Công bố minh bạch AI, phát hiện thông tin sai lệch.',
        },
        {
          name: 'Bảo mật tài khoản & quyền riêng tư',
          level: 'Khá',
          note: 'Trình quản lý mật khẩu, 2FA, sao lưu 3-2-1.',
        },
      ],
    },
  ],
  timeline: [
    {
      week: 'Tuần 01–04',
      title: 'Nền tảng công dân số & tra cứu học thuật',
      description:
        'Làm quen khung năng lực số ĐHQGHN, thực hành tìm kiếm nâng cao, đánh giá nguồn tin và chuẩn hóa báo cáo với Zotero.',
    },
    {
      week: 'Tuần 05–07',
      title: 'Tư duy dữ liệu & cộng tác đám mây',
      description:
        'Thu thập và làm sạch dữ liệu khảo sát, trực quan hóa bằng bảng tính và phối hợp làm việc nhóm minh bạch trên đám mây.',
    },
    {
      week: 'Tuần 08–10',
      title: 'Sáng tạo nội dung đa phương tiện',
      description:
        'Áp dụng nguyên tắc bố cục thị giác, hoàn thiện poster A2 và bộ slide thuyết trình ngắn gọn, rõ trọng tâm.',
    },
    {
      week: 'Tuần 11–15',
      title: 'Ứng dụng AI có trách nhiệm & hoàn thiện hồ sơ',
      description:
        'Xây dựng quy trình kiểm chứng thông tin từ AI, rà soát an toàn tài khoản cá nhân và xuất bản portfolio tổng kết học phần.',
    },
  ],
  feedbacks: [
    {
      id: 'fb-sample-1',
      authorName: 'Trần Minh Anh',
      authorEmail: 'minhanh.uet@vnu.edu.vn',
      role: 'Bạn cùng nhóm học phần',
      message:
        'Bố cục rõ ràng, phần bảng tính khảo sát và poster hệ lưới trình bày mạch lạc, rất dễ theo dõi khi thuyết trình trên lớp.',
      createdAt: '12/2026',
    },
  ],
};
