import type { ZineState } from '../types/zine';
import {
  WEEK4_EVIDENCE_PAGES,
  WEEK5_EVIDENCE_PAGES,
  WEEK6_EVIDENCE_PAGES,
  WEEK7_EVIDENCE_PAGES,
} from './evidenceWeeks4to7';

export const SEED_ZINE: ZineState = {
  profile: {
    studioName: 'Portfolio cá nhân',
    fullName: 'Nguyễn Tuấn Hưng',
    studentId: '26042489',
    major: 'Tâm lý học giáo dục liên văn hóa',
    school: 'Trường Đại học Ngoại ngữ — ĐHQGHN (ULIS-VNU)',
    courseName: 'Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo',
    issueNumber: '26',
    bioPara1:
      'Mình là Nguyễn Tuấn Hưng, sinh viên ngành Tâm lý học giáo dục liên văn hóa tại ULIS-VNU. Mình luôn tò mò cách ngôn ngữ, bối cảnh văn hóa và trải nghiệm sống tạo nên cách mỗi người hiểu một thông điệp — và khi học các công cụ số, mình nhận ra việc tổ chức ý tưởng rõ ràng cũng ảnh hưởng mạnh mẽ đến cảm giác của người đọc.',
    bioPara2:
      'Xuyên suốt học phần này, mình rèn thói quen làm việc có hệ thống hơn: biết chọn lọc nguồn học thuật đáng tin, đặt yêu cầu mạch lạc khi trao đổi với AI và giữ lại trọn vẹn dấu vết từng lần chỉnh sửa để tự nhìn lại quá trình tiến bộ.',
    stickyNoteQuote: 'Quan sát chậm một chút.\nHiểu sâu thêm một tầng.',
    closingQuote: '“Lưu giữ lại các phiên bản cũ là cách tốt nhất để thấy tư duy mình đã rõ ràng hơn ra sao.”',
    photoUrl: '/assets/aistudio/image_b7a0bdcf.png',
  },
  closerLookTabs: [
    {
      id: 'hobbies',
      index: '01',
      label: 'Sở thích',
      title: 'Chụp phim & quan sát đời sống thường nhật',
      body: 'Khi không ngồi trước màn hình, mình thích cầm chiếc máy phim dạo quanh phố và ghi lại những khoảnh khắc giao tiếp nhỏ giữa con người với nhau. Thói quen quan sát chi tiết ánh sáng, cử chỉ và không gian cũng giúp mình nhạy hơn khi thiết kế một trang nội dung dễ chịu cho mắt người xem.',
      accentHex: '#E11D2E',
      surfaceHex: '#FFFFFF',
      tabBgHex: '#FEE2E2',
      textHex: '#0B0F17',
      stampIcon: 'heart',
    },
    {
      id: 'skills',
      index: '02',
      label: 'Kỹ năng',
      title: 'Kiểm tra sắc thái trước khi kết luận',
      body: 'Khi đọc tài liệu nghiên cứu bằng tiếng Anh, mình luôn đối chiếu câu gốc với bản rút gọn xem có vô tình biến giả thuyết thành sự thật hay không. Trong tâm lý học và giáo dục, chỉ một từ chỉ mức độ thôi cũng có thể làm thay đổi hoàn toàn ý nghĩa kết quả khảo sát.',
      accentHex: '#0284C7',
      surfaceHex: '#E0F2FE',
      tabBgHex: '#BAE6FD',
      textHex: '#0B0F17',
      stampIcon: 'quill',
    },
    {
      id: 'goals',
      index: '03',
      label: 'Mục tiêu',
      title: 'Kết nối đa nguồn thành góc nhìn rõ ràng',
      body: 'Điều mình hướng tới trong học kỳ này là có thể đặt hai nghiên cứu khác bối cảnh văn hóa cạnh nhau, rồi tự viết thành một đoạn phân tích súc tích. Người đọc cần nhận ra điểm giao thoa, chỗ khác biệt và phạm vi bằng chứng mà từng tác giả thực sự đề cập.',
      accentHex: '#38BDF8',
      surfaceHex: '#0B0F17',
      tabBgHex: '#1E293B',
      textHex: '#FFFFFF',
      stampIcon: 'target',
    },
    {
      id: 'portfolio',
      index: '04',
      label: 'Portfolio',
      title: 'Ghi chép cả chặng đường thử sai',
      body: 'Thay vì chỉ trưng bày thành phẩm cuối cùng, không gian này lưu lại cả các câu hỏi chưa trọn vẹn, những lượt prompt chưa ổn và cách mình đối chiếu tài liệu. Nhờ vậy, khi quay lại ở các môn chuyên ngành sau, mình biết chính xác mình từng điều chỉnh điều gì và vì sao.',
      accentHex: '#E11D2E',
      surfaceHex: '#FEE2E2',
      tabBgHex: '#FECACA',
      textHex: '#0B0F17',
      stampIcon: 'folder',
    },
  ],
  projects: [
    {
      id: 'bai-01-archive',
      index: '01',
      posterWord: 'Archive',
      artId: 'archive',
      categoryLabel: 'QUẢN LÝ TỆP TIN',
      title: 'Thực hành quản lý tệp tin và thư mục trên Windows',
      subtitle:
        'Thực hiện trọn vẹn 12 thao tác cơ bản trong File Explorer: tạo, đổi tên, sao chép, di chuyển, xóa và khôi phục tệp tin từ Thùng rác.',
      accentHex: '#0284C7',
      bannerBgHex: '#E0F2FE',
      bannerBorderHex: '#7DD3FC',
      questionHeadline: 'Thao tác tệp tin trên File Explorer thế nào cho đúng và tránh mất dữ liệu?',
      taskDescription:
        'Bài tập tuần 1 thực hành trực tiếp trên Windows File Explorer (mở bằng Windows + E), truy cập thư mục Tài liệu (Documents) để tạo thư mục Thuchanh_NguyenTuanHung, tạo và đổi tên tệp văn bản, tạo thư mục con TaiLieu, phân biệt Sao (Copy) với Cắt (Cut), thực hiện xóa thường (Delete), xóa hẳn (Shift + Delete) và Khôi phục (Restore) từ Thùng rác.',
      keywords: ['File Explorer', 'Copy vs Cut', 'Thùng rác'],
      readingSteps: [
        {
          num: '01',
          label: 'Mở File Explorer & vào Documents',
          detail: 'Nhấn Windows + E (hoặc chọn biểu tượng thư mục vàng), mở mục Tài liệu (Documents) để tạo nơi lưu bài thực hành.',
        },
        {
          num: '02',
          label: 'Tạo thư mục, tệp tin & đổi tên',
          detail: 'Tạo thư mục Thuchanh_NguyenTuanHung, tạo tệp GhiChu.txt rồi đổi tên thành GhiChuQuanTrong.txt và tạo thư mục con TaiLieu.',
        },
        {
          num: '03',
          label: 'Phân biệt Sao (Copy) và Cắt (Cut)',
          detail: 'Sao chép GhiChuQuanTrong.txt (Ctrl + C → Ctrl + V) vào TaiLieu; tạo DiChuyen.txt và di chuyển hẳn (Ctrl + X → Ctrl + V) vào TaiLieu.',
        },
        {
          num: '04',
          label: 'Xóa thường, xóa hẳn & khôi phục',
          detail: 'Xóa GhiChuQuanTrong.txt vào Thùng rác, dùng Shift + Delete xác nhận xóa vĩnh viễn DiChuyen.txt, sau đó vào Thùng rác chọn Khôi phục.',
        },
      ],
      resultNote:
        'Hoàn thành trọn vẹn 12 bước kèm 16 ảnh chụp màn hình thực tế (ngày 17/10/2026), phân biệt rõ thao tác sao chép/di chuyển và hai mức độ xóa tệp.',
      obstacleNote:
        'Người mới rất dễ nhầm giữa Copy (giữ lại bản gốc) và Cut (dời hẳn tệp khỏi chỗ cũ), hoặc nhấn Shift + Delete mà chưa đọc kỹ hộp thoại cảnh báo.',
      handlingNote:
        'Ưu tiên dùng Delete thông thường để tệp còn nằm trong Thùng rác có thể Khôi phục khi cần, và đặt tên thư mục không dấu kèm họ tên sinh viên.',
      transferLabel: 'Nền tảng cho các học phần tiếp theo',
      transferBody:
        'Quản lý thư mục dữ liệu tách khỏi ổ hệ thống và dùng thành thạo phím tắt (Windows + E, Ctrl + C/X/V) giúp giảm rủi ro thất lạc bài làm khi học nhiều môn cùng lúc.',
      evidenceDocLabel: 'Bài tập tuần 1 - Nguyễn Tuấn Hưng.docx',
      evidencePdfUrl: '/assets/aistudio/B_i_t_p_tu_n_1__Nguy_n_Tu_n_H_ng_aa0bf5c4.pdf',
      evidencePdfName: 'Bài tập tuần 1 - Nguyễn Tuấn Hưng.pdf',
      evidencePages: [
        {
          pageNumber: 1,
          heading: 'Bước 1–4',
          lines: [
            '1.         Mở File Explorer: Nhấn tổ hợp phím Windows + E hoặc nhấp vào biểu tượng thư mục màu vàng trên thanh tác vụ.',
            '2.         Truy cập ổ đĩa/thư mục: Ở cột bên trái, nhấp vào This PC, sau đó nhấp đúp vào một ổ đĩa không phải ổ hệ thống (ví dụ: ổ D: hoặc E:). Nếu chỉ có ổ C:, hãy vào thư mục Documents.',
            '3.         Tạo thư mục mới: Nhấp chuột phải vào một khoảng trống -> chọn New -> Folder. Đặt tên thư mục là ThucHanh_hotensinhvien (ví dụ: ThucHanh_NguyenVanA). Nhấn Enter.',
            '4.         Vào thư mục vừa tạo: Nhấp đúp vào thư mục ThucHanh_NguyenVanA.',
          ],
          note: '',
          items: [
            {
              text: '1.         Mở File Explorer: Nhấn tổ hợp phím Windows + E hoặc nhấp vào biểu tượng thư mục màu vàng trên thanh tác vụ.',
              images: [{ src: '/assets/evidence/week1/step01_open_explorer.png' }],
            },
            {
              text: '2.         Truy cập ổ đĩa/thư mục: Ở cột bên trái, nhấp vào This PC, sau đó nhấp đúp vào một ổ đĩa không phải ổ hệ thống (ví dụ: ổ D: hoặc E:). Nếu chỉ có ổ C:, hãy vào thư mục Documents.',
              images: [{ src: '/assets/evidence/week1/step02_open_documents.png' }],
            },
            {
              text: '3.         Tạo thư mục mới: Nhấp chuột phải vào một khoảng trống -> chọn New -> Folder. Đặt tên thư mục là ThucHanh_hotensinhvien (ví dụ: ThucHanh_NguyenVanA). Nhấn Enter.',
              images: [{ src: '/assets/evidence/week1/step03_create_folder.png' }],
            },
            {
              text: '4.         Vào thư mục vừa tạo: Nhấp đúp vào thư mục ThucHanh_NguyenVanA.',
              images: [{ src: '/assets/evidence/week1/step04_enter_folder.png' }],
            },
          ],
        },
        {
          pageNumber: 2,
          heading: 'Bước 5–7',
          lines: [
            '5.         Tạo tệp tin văn bản: Nhấp chuột phải vào khoảng trống -> New -> Text Document. Đặt tên là GhiChu.txt. Nhấn Enter.',
            '6.         Đổi tên tệp tin: Nhấp chuột phải vào tệp GhiChu.txt -> chọn Rename. Đổi tên thành GhiChuQuanTrong.txt. Nhấn Enter.',
            '7.         Tạo thư mục con: Trong thư mục ThucHanh_NguyenVanA, nhấp chuột phải -> New -> Folder. Đặt tên là TaiLieu.',
          ],
          note: '',
          items: [
            {
              text: '5.         Tạo tệp tin văn bản: Nhấp chuột phải vào khoảng trống -> New -> Text Document. Đặt tên là GhiChu.txt. Nhấn Enter.',
              images: [{ src: '/assets/evidence/week1/step05_create_ghichu.png' }],
            },
            {
              text: '6.         Đổi tên tệp tin: Nhấp chuột phải vào tệp GhiChu.txt -> chọn Rename. Đổi tên thành GhiChuQuanTrong.txt. Nhấn Enter.',
              images: [{ src: '/assets/evidence/week1/step06_rename_ghichuquantrong.png' }],
            },
            {
              text: '7.         Tạo thư mục con: Trong thư mục ThucHanh_NguyenVanA, nhấp chuột phải -> New -> Folder. Đặt tên là TaiLieu.',
              images: [{ src: '/assets/evidence/week1/step07_create_tailieu.png' }],
            },
          ],
        },
        {
          pageNumber: 3,
          heading: 'Bước 8–9',
          lines: [
            '8.         Sao chép tệp tin (Copy & Paste):',
            '* Nhấp chuột phải vào tệp GhiChuQuanTrong.txt -> chọn Copy (hoặc chọn tệp rồi nhấn Ctrl + C).',
            '* Nhấp đúp vào thư mục TaiLieu, nhấp chuột phải vào khoảng trống bên trong -> chọn Paste (hoặc nhấn Ctrl + V). Bây giờ bạn có một bản sao của tệp trong thư mục TaiLieu.',
            '9.         Di chuyển tệp tin (Cut & Paste):',
            '* Quay lại thư mục ThucHanh_NguyenVanA. Tạo một tệp mới tên là DiChuyen.txt.',
            '* Nhấp chuột phải vào tệp DiChuyen.txt -> chọn Cut (hoặc chọn tệp rồi nhấn Ctrl + X).',
            '* Nhấp đúp vào thư mục TaiLieu, nhấp chuột phải vào khoảng trống bên trong -> chọn Paste (hoặc nhấn Ctrl + V). Tệp gốc đã biến mất khỏi vị trí cũ và chỉ còn ở vị trí mới.',
          ],
          note: '',
          items: [
            {
              text: '8.         Sao chép tệp tin (Copy & Paste):',
              subLines: [
                '* Nhấp chuột phải vào tệp GhiChuQuanTrong.txt -> chọn Copy (hoặc chọn tệp rồi nhấn Ctrl + C).',
                '* Nhấp đúp vào thư mục TaiLieu, nhấp chuột phải vào khoảng trống bên trong -> chọn Paste (hoặc nhấn Ctrl + V). Bây giờ bạn có một bản sao của tệp trong thư mục TaiLieu.',
              ],
              images: [
                { src: '/assets/evidence/week1/step08a_copy_file.png' },
                { src: '/assets/evidence/week1/step08b_paste_tailieu.png' },
              ],
            },
            {
              text: '9.         Di chuyển tệp tin (Cut & Paste):',
              subLines: [
                '* Quay lại thư mục ThucHanh_NguyenVanA. Tạo một tệp mới tên là DiChuyen.txt.',
                '* Nhấp chuột phải vào tệp DiChuyen.txt -> chọn Cut (hoặc chọn tệp rồi nhấn Ctrl + X).',
                '* Nhấp đúp vào thư mục TaiLieu, nhấp chuột phải vào khoảng trống bên trong -> chọn Paste (hoặc nhấn Ctrl + V). Tệp gốc đã biến mất khỏi vị trí cũ và chỉ còn ở vị trí mới.',
              ],
              images: [
                { src: '/assets/evidence/week1/step09a_cut_dichuyen.png' },
                { src: '/assets/evidence/week1/step09b_paste_dichuyen.png' },
              ],
            },
          ],
        },
        {
          pageNumber: 4,
          heading: 'Bước 10–12',
          lines: [
            '10. Xóa tệp tin: Trong thư mục TaiLieu, nhấp chuột phải vào tệp GhiChuQuanTrong.txt -> chọn Delete. Tệp sẽ được chuyển vào Thùng rác (Recycle Bin).',
            '11. Xóa vĩnh viễn: Chọn tệp DiChuyen.txt, nhấn giữ phím Shift và nhấn phím Delete. Một cảnh báo sẽ hiện ra. Nếu đồng ý, tệp sẽ bị xóa vĩnh viễn mà không qua Thùng rác.',
            '12. Khôi phục từ Thùng rác (Tùy chọn): Tìm biểu tượng Recycle Bin trên màn hình nền, nhấp đúp để mở. Tìm tệp GhiChuQuanTrong.txt đã xóa, nhấp chuột phải vào nó và chọn Restore. Tệp sẽ quay trở lại vị trí ban đầu.',
          ],
          note: '',
          items: [
            {
              text: '10. Xóa tệp tin: Trong thư mục TaiLieu, nhấp chuột phải vào tệp GhiChuQuanTrong.txt -> chọn Delete. Tệp sẽ được chuyển vào Thùng rác (Recycle Bin).',
              images: [{ src: '/assets/evidence/week1/step10_delete_copy.png' }],
            },
            {
              text: '11. Xóa vĩnh viễn: Chọn tệp DiChuyen.txt, nhấn giữ phím Shift và nhấn phím Delete. Một cảnh báo sẽ hiện ra. Nếu đồng ý, tệp sẽ bị xóa vĩnh viễn mà không qua Thùng rác.',
              images: [
                { src: '/assets/evidence/week1/step11a_select_dichuyen.png' },
                { src: '/assets/evidence/week1/step11b_confirm_perm_delete.png' },
              ],
            },
            {
              text: '12. Khôi phục từ Thùng rác (Tùy chọn): Tìm biểu tượng Recycle Bin trên màn hình nền, nhấp đúp để mở. Tìm tệp GhiChuQuanTrong.txt đã xóa, nhấp chuột phải vào nó và chọn Restore. Tệp sẽ quay trở lại vị trí ban đầu.',
              images: [
                { src: '/assets/evidence/week1/step12a_recycle_bin_restore.png' },
                { src: '/assets/evidence/week1/step12b_restored_file.png' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'bai-02-sources',
      index: '02',
      posterWord: 'Sources',
      artId: 'sources',
      categoryLabel: 'TRA CỨU',
      title: 'Báo cáo tìm kiếm và đánh giá thông tin học thuật',
      subtitle:
        'Chủ đề: Thách thức tâm lý và sự thích nghi xã hội - cảm xúc của học sinh trong môi trường giáo dục liên văn hóa (giai đoạn 2021–2026).',
      accentHex: '#0B0F17',
      bannerBgHex: '#FFFFFF',
      bannerBorderHex: '#0B0F17',
      questionHeadline: 'Tài liệu nào đủ vững để đưa vào bài phân tích tâm lý giáo dục liên văn hóa?',
      taskDescription:
        'Tìm kiếm, tổng hợp 10 tài liệu thuộc 3 nhóm nguồn (bài báo khoa học chuyên ngành, sách chuyên khảo/cơ sở dữ liệu học thuật và nguồn mở quốc tế) trong giai đoạn 2021–2026, lập bảng đánh giá độ tin cậy 8 cột và chuẩn hóa danh mục tài liệu tham khảo theo định dạng Harvard.',
      keywords: ['10 tài liệu', 'Đánh giá nguồn', 'Chuẩn Harvard'],
      readingSteps: [
        {
          num: '01',
          label: 'Xác định chủ đề & phạm vi (2021–2026)',
          detail: 'Tập trung vào sốc văn hóa học đường, rào cản giao tiếp và cơ chế điều hòa cảm xúc của học sinh, sinh viên trong môi trường đa văn hóa.',
        },
        {
          num: '02',
          label: 'Thu thập 10 tài liệu theo 3 nhóm nguồn',
          detail: '5 bài báo khoa học chuyên ngành, 3 sách chuyên khảo / cơ sở dữ liệu học thuật và 2 nguồn mở quốc tế (UNESCO, OECD).',
        },
        {
          num: '03',
          label: 'Lập bảng đánh giá độ tin cậy (8 cột)',
          detail: 'Soát loại nguồn, uy tín tác giả, cơ quan xuất bản, phương pháp nghiên cứu, tính cập nhật và xếp hạng Mức 3 (Cao) – Mức 4 (Rất cao).',
        },
        {
          num: '04',
          label: 'Trình bày danh mục theo chuẩn Harvard',
          detail: 'Sắp xếp thứ tự bảng chữ cái theo họ tác giả, bổ sung thông tin nơi xuất bản và ngày truy cập (24 October 2026) cho nguồn trực tuyến.',
        },
      ],
      resultNote:
        'Tổng hợp được 10 nguồn có độ tin cậy từ Cao (Mức 3) đến Rất cao (Mức 4), bao gồm các tạp chí quốc tế (APA, Elsevier, Taylor & Francis, SAGE), Springer, VNU-LIC, UNESCO và OECD.',
      obstacleNote:
        'Mỗi loại nguồn có cấu trúc thông tin khác nhau (bài báo, sách chuyên khảo, báo cáo tổ chức quốc tế) nên dễ thiếu đồng nhất khi chuyển sang chuẩn Harvard.',
      handlingNote:
        'Gom toàn bộ thông tin về bảng 8 cột để đối chiếu trực quan trước khi chuẩn hóa từng mục tài liệu tham khảo ở phần IV.',
      transferLabel: 'Kết nối sang môn chuyên ngành',
      transferBody:
        'Cách phân loại nguồn học thuật và kiểm tra uy tín cơ quan xuất bản áp dụng trực tiếp cho các bài tiểu luận Tâm lý học giáo dục liên văn hóa tại ULIS-VNU.',
      evidenceDocLabel: 'Bài tập tuần 2 - Nguyễn Tuấn Hưng.docx',
      evidencePdfUrl: '/assets/aistudio/B_i_t_p_tu_n_2__Nguy_n_Tu_n_H_ng_f5d2db2e.pdf',
      evidencePdfName: 'Bài tập tuần 2 - Nguyễn Tuấn Hưng.pdf',
      evidencePages: [
        {
          pageNumber: 1,
          heading: 'Phần I–II',
          lines: [
            'BÁO CÁO TÌM KIẾM VÀ ĐÁNH GIÁ THÔNG TIN HỌC THUẬT',
            'Chủ đề: Thách thức tâm lý và sự thích nghi xã hội - cảm xúc của học sinh trong môi trường giáo dục liên văn hóa.',
            'I. Lựa chọn chủ đề và phạm vi tìm kiếm',
            '* Chủ đề: Thách thức tâm lý và sự thích nghi xã hội - cảm xúc của học sinh trong môi trường giáo dục liên văn hóa',
            'Phạm vi tìm kiếm: Tập trung vào học sinh, sinh viên trong môi trường học tập đa văn hóa, giai đoạn từ năm 2021 đến 2026, đi sâu phân tích các yếu tố sốc văn hóa học đường, rào cản giao tiếp và cơ chế điều hòa cảm xúc.',
            'II. Danh mục 10 tài liệu tham khảo',
          ],
          note: '',
          items: [
            {
              text: 'BÁO CÁO TÌM KIẾM VÀ ĐÁNH GIÁ THÔNG TIN HỌC THUẬT',
              bold: true,
              subLines: [
                'Chủ đề: Thách thức tâm lý và sự thích nghi xã hội - cảm xúc của học sinh trong môi trường giáo dục liên văn hóa.',
              ],
            },
            {
              text: 'I. Lựa chọn chủ đề và phạm vi tìm kiếm',
              bold: true,
              subLines: [
                '* Chủ đề: Thách thức tâm lý và sự thích nghi xã hội - cảm xúc của học sinh trong môi trường giáo dục liên văn hóa ',
                'Phạm vi tìm kiếm: Tập trung vào học sinh, sinh viên trong môi trường học tập đa văn hóa, giai đoạn từ năm 2021 đến 2026, đi sâu phân tích các yếu tố sốc văn hóa học đường, rào cản giao tiếp và cơ chế điều hòa cảm xúc.',
              ],
            },
            {
              text: 'II. Danh mục 10 tài liệu tham khảo ',
              bold: true,
              subLines: [
                'A. Bài báo khoa học chuyên ngành',
                '   1. Nguyen, H. T., & Smith, J. A. (2023). Acculturative stress and emotional adjustment among international students in multicultural educational settings. Journal of Educational Psychology, 115(4), 512–528.',
                '   2. Tran, M. D., & Liu, Y. (2024). Intercultural competence and psychological well-being in diverse classrooms: A cross-cultural study. International Journal of Intercultural Relations, 98, 101890.',
                '   3. Phan, L. Q. (2022). Sốc văn hóa học tập và sự thích nghi tâm lý của sinh viên trao đổi quốc tế. Tạp chí Tâm lý học, số 3(280), trang 34–48.',
                '   4. Berry, J. W., & Sam, D. L. (2021). Acculturation and adaptation in educational environments: New theoretical perspectives. European Journal of Developmental Psychology, 18(2), 150–168.',
                '   5. Kashima, E. C., & Loh, J. M. (2025). Social connectedness, cultural identity, and mental health in multicultural schools. Journal of Cross-Cultural Psychology, 56(1), 75–92.',
                'B. Sách chuyên khảo và Cơ sở dữ liệu học thuật ',
                '   6. Mestenmakers, J., et al. (2021). Intercultural Education and Psychological Adaptation in Global Schools. Springer Academic. ',
                '   7. Google Scholar Database (2025). Bộ sưu tập chuyên đề về tâm lý học giáo dục liên văn hóa và hành vi ứng xử đa văn hóa.',
                '   8. Thư viện Đại học Quốc gia Hà Nội (VNU-LIC). (2023). Tuyển tập nghiên cứu khoa học: Giáo dục và Tâm lý học hội nhập quốc tế. Nhà xuất bản Đại học Quốc gia Hà Nội.',
                'C. Các nguồn mở trên internet (2 tài liệu)',
                '   9. UNESCO. (2024). Intercultural education: Guidelines for promoting mental well-being and social inclusion.',
                '   10. OECD. (2025). Education at a Glance 2025: Equity, Inclusion and Diversity in Schools. ',
              ],
            },
          ],
        },
        {
          pageNumber: 2,
          heading: 'Phần III',
          lines: [
            'III. Bảng tổng hợp và đánh giá độ tin cậy của nguồn',
          ],
          note: '',
          items: [
            {
              text: 'III. Bảng tổng hợp và đánh giá độ tin cậy của nguồn',
              bold: true,
              table: {
                headers: [
                  'STT',
                  'Tên tài liệu / Tác giả',
                  'Loại nguồn',
                  'Tác giả (Uy tín)',
                  'Cơ quan xuất bản',
                  'Phương pháp nghiên cứu',
                  'Trích dẫn & Tính cập nhật',
                  'Xếp hạng độ tin cậy',
                ],
                rows: [
                  [
                    '1',
                    'Nguyen & Smith (2023)',
                    'Tạp chí khoa học',
                    'Giáo sư Tâm lý học giáo dục',
                    'APA (J. Educational Psychology)',
                    'Nghiên cứu định lượng ()',
                    'Trích dẫn quốc tế cao, chuẩn mực học thuật',
                    'Rất cao (Mức 4)',
                  ],
                  [
                    '2',
                    'Tran & Liu (2024)',
                    'Tạp chí quốc tế',
                    'Chuyên gia tâm lý liên văn hóa',
                    'Elsevier (IJIR)',
                    'Khảo sát chéo & Phân tích thống kê',
                    'Cập nhật năm 2024, phương pháp chặt chẽ',
                    'Rất cao (Mức 4)',
                  ],
                  [
                    '3',
                    'Phan L. Q. (2022)',
                    'Tạp chí khoa học',
                    'Tiến sĩ tâm lý học trường ĐH',
                    'Tạp chí Tâm lý học (Viện Hàn lâm)',
                    'Nghiên cứu định tính & phỏng vấn sâu',
                    'Bám sát thực tiễn giáo dục tại Việt Nam',
                    'Cao (Mức 3)',
                  ],
                  [
                    '4',
                    'Berry & Sam (2021)',
                    'Tạp chí quốc tế',
                    'Học giả hàng đầu về lý thuyết hội nhập',
                    'Taylor & Francis',
                    'Phân tích lý luận tổng quan (Review)',
                    'Tài liệu nền tảng kinh điển trong ngành',
                    'Rất\ncao (Mức 4)',
                  ],
                  [
                    '5',
                    'Kashima & Loh (2025)',
                    'Tạp chí quốc tế',
                    'Nhóm nghiên cứu tâm lý đa văn hóa',
                    'SAGE (JCCP)',
                    'Khảo sát dọc (Longitudinal)',
                    'Dữ liệu cập nhật mới nhất năm 2025',
                    'Rất cao (Mức 4)',
                  ],
                  [
                    '6',
                    'Mestenmakers et al. (2021)',
                    'Sách chuyên khảo',
                    'Các nhà khoa học quốc tế uy tín',
                    'Springer Academic',
                    'Tổng hợp chuyên sâu lý thuyết & thực tiễn',
                    'Sách chuyên khảo có phản biện khắt khe',
                    'Rất cao (Mức 4)',
                  ],
                  [
                    '7',
                    'Google Scholar (2025)',
                    'CSDL học thuật',
                    'Đa dạng tác giả học thuật',
                    'Google LLC',
                    'Công cụ chỉ mục nghiên cứu học thuật',
                    'Độ phủ thông tin rộng, lọc tài liệu chuyên sâu',
                    'Cao (Mức 3)',
                  ],
                  [
                    '8',
                    'VNU-LIC (2023)',
                    'CSDL thư viện trường',
                    'Hội đồng khoa học ĐHQGHN',
                    'NXB Đại học Quốc gia Hà Nội',
                    'Tuyển tập công trình nghiên cứu cấp trường',
                    'Nguồn chính thống phục vụ đào tạo tại ĐHQGHN',
                    'Cao (Mức 3)',
                  ],
                  [
                    '9',
                    'UNESCO (2024)',
                    'Nguồn mở internet',
                    'Tổ chức Giáo dục, Khoa học và Văn hóa LHQ',
                    'UNESCO Official',
                    'Báo cáo chính sách và khảo sát toàn cầu',
                    'Tiêu chuẩn quốc tế về giáo dục và tâm lý',
                    'Rất cao (Mức 4)',
                  ],
                  [
                    '10',
                    'OECD (2025)',
                    'Nguồn mở internet',
                    'Tổ chức Hợp tác và Phát triển Kinh tế',
                    'OECD Publishing',
                    'Thống kê giáo dục & phân tích đa quốc gia',
                    'Dữ liệu quy mô lớn, độ tin cậy tuyệt đối',
                    'Rất cao \n\n(Mức 4)',
                  ],
                ],
              },
            },
          ],
        },
        {
          pageNumber: 3,
          heading: 'Phần IV',
          lines: [
            'IV. Danh mục tài liệu tham khảo (Định dạng chuẩn Harvard)',
            '   * Berry, J. W., & Sam, D. L. (2021). Acculturation and adaptation in educational environments: New theoretical perspectives. European Journal of Developmental Psychology, 18(2), pp. 150–168.',
            '   * Kashima, E. C., & Loh, J. M. (2025). Social connectedness, cultural identity, and mental health in multicultural schools. Journal of Cross-Cultural Psychology, 56(1), pp. 75–92.',
            '   * Mestenmakers, J., et al. (2021). Intercultural Education and Psychological Adaptation in Global Schools. Springer Academic.',
            '   * Nguyen, H. T., & Smith, J. A. (2023). Acculturative stress and emotional adjustment among international students in multicultural educational settings. Journal of Educational Psychology, 115(4), pp. 512–528.',
            '   * OECD. (2025). Education at a Glance 2025: Equity, Inclusion and Diversity in Schools. Paris: OECD Publishing. Available at: OECD Publishing [Accessed 24 October 2026].',
            '   * Phan, L. Q. (2022). Sốc văn hóa học tập và sự thích nghi tâm lý của sinh viên trao đổi quốc tế. Tạp chí Tâm lý học, 3(280), pp. 34–48.',
            '   * Tran, M. D., & Liu, Y. (2024). Intercultural competence and psychological well-being in diverse classrooms: A cross-cultural study. International Journal of Intercultural Relations, 98, p. 101890.',
            '   * Thư viện Đại học Quốc gia Hà Nội (VNU-LIC). (2023). Tuyển tập nghiên cứu khoa học: Giáo dục và Tâm lý học hội nhập quốc tế. Hà Nội: NXB Đại học Quốc gia Hà Nội.',
            '   * UNESCO. (2024). Intercultural education: Guidelines for promoting mental well-being and social inclusion. Geneva: UNESCO. Available at: UNESCO Digital Library [Accessed 24 October 2026].',
          ],
          note: '',
          items: [
            {
              text: 'IV. Danh mục tài liệu tham khảo (Định dạng chuẩn Harvard)',
              bold: true,
              subLines: [
                '   * Berry, J. W., & Sam, D. L. (2021). Acculturation and adaptation in educational environments: New theoretical perspectives. European Journal of Developmental Psychology, 18(2), pp. 150–168.',
                '   * Kashima, E. C., & Loh, J. M. (2025). Social connectedness, cultural identity, and mental health in multicultural schools. Journal of Cross-Cultural Psychology, 56(1), pp. 75–92.',
                '   * Mestenmakers, J., et al. (2021). Intercultural Education and Psychological Adaptation in Global Schools. Springer Academic.',
                '   * Nguyen, H. T., & Smith, J. A. (2023). Acculturative stress and emotional adjustment among international students in multicultural educational settings. Journal of Educational Psychology, 115(4), pp. 512–528.',
                '   * OECD. (2025). Education at a Glance 2025: Equity, Inclusion and Diversity in Schools. Paris: OECD Publishing. Available at: OECD Publishing [Accessed 24 October 2026].',
                '   * Phan, L. Q. (2022). Sốc văn hóa học tập và sự thích nghi tâm lý của sinh viên trao đổi quốc tế. Tạp chí Tâm lý học, 3(280), pp. 34–48.',
                '   * Tran, M. D., & Liu, Y. (2024). Intercultural competence and psychological well-being in diverse classrooms: A cross-cultural study. International Journal of Intercultural Relations, 98, p. 101890.',
                '   * Thư viện Đại học Quốc gia Hà Nội (VNU-LIC). (2023). Tuyển tập nghiên cứu khoa học: Giáo dục và Tâm lý học hội nhập quốc tế. Hà Nội: NXB Đại học Quốc gia Hà Nội.',
                '   * UNESCO. (2024). Intercultural education: Guidelines for promoting mental well-being and social inclusion. Geneva: UNESCO. Available at: UNESCO Digital Library [Accessed 24 October 2026].',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'bai-03-prompt',
      index: '03',
      posterWord: 'Prompt',
      artId: 'prompt',
      categoryLabel: 'KỸ NĂNG PROMPT',
      title: 'Báo cáo thực hành: Viết Prompt hiệu quả cho các tác vụ học tập',
      subtitle:
        'Thử nghiệm 3 cấp độ câu lệnh (Cơ bản, Cải tiến, Nâng cao) trên 3 tác vụ Tâm lý học đại cương và đúc kết 4 nguyên tắc R-C-T-E (08/11/2026).',
      accentHex: '#0B0F17',
      bannerBgHex: '#F0F9FF',
      bannerBorderHex: '#0B0F17',
      questionHeadline: 'Cách viết prompt nào giúp LLMs trả lời đúng chiều sâu học thuật?',
      taskDescription:
        'Xây dựng và thử nghiệm lần lượt 3 phiên bản prompt (Cơ bản, Cải tiến, Nâng cao) trên 3 tác vụ học tập môn Tâm lý học: tóm tắt Chương 1 Giáo trình Tâm lý học đại cương (Nguyễn Quang Uẩn chủ biên, NXB Đại học Sư phạm, 2018), giải thích khái niệm Tính toàn vẹn của nhân cách và tạo bộ câu hỏi ôn tập chủ đề Làm quen với tâm lý học.',
      keywords: ['Role Prompting', 'Chain-of-Thought', 'Nguyên tắc R-C-T-E'],
      readingSteps: [
        {
          num: '01',
          label: 'Thử nghiệm Phiên bản Cơ bản',
          detail: 'Đặt câu lệnh đơn giản, ngắn gọn cho từng tác vụ để quan sát độ bao quát ban đầu của đầu ra AI.',
        },
        {
          num: '02',
          label: 'Bổ sung cấu trúc ở Phiên bản Cải tiến',
          detail: 'Thêm vai trò sinh viên/trợ giảng, giới hạn nội dung trọng tâm, độ dài và định dạng gạch đầu dòng hoặc bảng đáp án.',
        },
        {
          num: '03',
          label: 'Áp dụng Prompt Engineering nâng cao',
          detail: 'Kết hợp Role Prompting, Chain-of-Thought và Few-shot examples, sau đó phân tích nguyên nhân hiệu quả và đúc kết mô hình R-C-T-E.',
        },
      ],
      resultNote:
        'Phiên bản Nâng cao cho chất lượng cao nhất với bảng tổng hợp, ví dụ thực tiễn và thang chấm chi tiết; báo cáo lưu lại đủ 24 ảnh chụp màn hình thử nghiệm cho cả 3 tác vụ.',
      obstacleNote:
        'Phiên bản Cơ bản trả kết quả rất nhanh nhưng mang tính đại trà, dàn trải, thiếu luận điểm chuyên sâu và không tuân theo khung cấu trúc rõ ràng.',
      handlingNote:
        'Thiết lập ngữ cảnh và vai trò cụ thể để thu hẹp "không gian xác suất", yêu cầu suy nghĩ từng bước (Chain-of-Thought) để hạn chế ảo giác thông tin và đặt ràng buộc định dạng đầu ra.',
      transferLabel: '4 nguyên tắc vàng R - C - T - E',
      transferBody:
        'Mỗi khi làm việc với AI trong học tập, áp dụng khung Role (vai trò cụ thể) – Context (bối cảnh, tài liệu) – Task & Constraints (hành động và giới hạn kiểm soát) – Examples (ví dụ mẫu Few-shot).',
      evidenceDocLabel: 'Bài tập tuần 3 - Nguyễn Tuấn Hưng.docx',
      evidencePdfUrl: '/assets/aistudio/B_i_t_p_tu_n_3__Nguy_n_Tu_n_H_ng.docx_a256f957.pdf',
      evidencePdfName: 'Bài tập tuần 3 - Nguyễn Tuấn Hưng.pdf',
      evidencePages: [
        {
          pageNumber: 1,
          heading: '1. Tóm tắt tài liệu học thuật',
          lines: [],
          note: '',
          items: [
            {
              text: 'BÁO CÁO THỰC HÀNH',
              bold: true,
              subLines: [
                'Viết Prompt hiệu quả cho các tác vụ học tập',
                'Sinh viên thực hiện: Nguyễn Tuấn Hưng',
                'Mã sinh viên: 26042489',
                'Lớp: QH.2026.F.1.P.1',
                'Ngày nộp: 08/11/2026',
              ],
            },
            {
              text: 'I. Mục tiêu bài thực hành',
              bold: true,
              subLines: [
                '- Nắm vững và phát triển kỹ năng kỹ thuật viết prompt (Prompt Engineering) nhằm tối ưu hóa hiệu quả sử dụng các mô hình ngôn ngữ lớn (LLMs) trong quá trình nghiên cứu và học tập đại học.',
              ],
            },
            {
              text: 'II. Xây dựng và thử nghiệm Prompt cho các tác vụ học tập',
              bold: true,
              subLines: [
                '1. Tóm tắt tài liệu học thuật: Chương 1 Giáo trình Tâm lý học đại cương, Nguyễn Quang Uẩn chủ biên, NXB Đại học Sư phạm, 2018',
              ],
            },
            {
              images: [
                {
                  src: '/assets/evidence/week3/task1_hinh1.png',
                  caption: 'Hình 1. Prompt cơ bản (đơn giản, ngắn gọn)',
                },
                {
                  src: '/assets/evidence/week3/task1_hinh2.png',
                  caption: 'Hình 2. Prompt cải tiến (Chi tiết hơn, có cấu trúc)',
                },
                {
                  src: '/assets/evidence/week3/task1_hinh3a.png',
                },
                {
                  src: '/assets/evidence/week3/task1_hinh3b.png',
                  caption:
                    'Hình 3. Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
              ],
            },
          ],
        },
        {
          pageNumber: 2,
          heading: '2. Giải thích khái niệm phức tạp (Cơ bản & Cải tiến)',
          lines: [],
          note: '',
          items: [
            {
              text: '2. Giải thích một khái niệm phức tạp: Tính toàn vẹn của nhân cách trong tâm lý học',
            },
            {
              images: [
                {
                  src: '/assets/evidence/week3/task2_hinh1.png',
                  caption: 'Hình 1. Prompt cơ bản (đơn giản, ngắn gọn)',
                },
                {
                  src: '/assets/evidence/week3/task2_hinh2_1.png',
                  caption: 'Hình 2.1 Prompt cải tiến (chi tiết hơn, có cấu trúc)',
                },
                {
                  src: '/assets/evidence/week3/task2_hinh2_2.png',
                  caption: 'Hình 2.2 Prompt cải tiến (chi tiết hơn, có cấu trúc)',
                },
                {
                  src: '/assets/evidence/week3/task2_hinh2_3.png',
                  caption: 'Hình 2.3 Prompt cải tiến (chi tiết hơn, có cấu trúc)',
                },
              ],
            },
          ],
        },
        {
          pageNumber: 3,
          heading: '2. Giải thích khái niệm phức tạp (Nâng cao)',
          lines: [],
          note: '',
          items: [
            {
              images: [
                {
                  src: '/assets/evidence/week3/task2_hinh3_1.png',
                  caption:
                    'Hình 3.1 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
                {
                  src: '/assets/evidence/week3/task2_hinh3_2.png',
                  caption:
                    'Hình 3.2 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
                {
                  src: '/assets/evidence/week3/task2_hinh3_3.png',
                  caption:
                    'Hình 3.3 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
              ],
            },
          ],
        },
        {
          pageNumber: 4,
          heading: '3. Tạo bộ câu hỏi ôn tập (Cơ bản & Cải tiến)',
          lines: [],
          note: '',
          items: [
            {
              text: '3. Tạo bộ câu hỏi ôn tập cho một chủ đề: Làm quen với tâm lý học',
            },
            {
              images: [
                {
                  src: '/assets/evidence/week3/task3_hinh1_1.png',
                  caption: 'Hình 1.1 Prompt cơ bản (đơn giản, ngắn gọn)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh1_2.png',
                  caption: 'Hình 1.2 Prompt cơ bản (đơn giản, ngắn gọn)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh2_1.png',
                  caption: 'Hình 2.1 Prompt cải tiến (chi tiết hơn, có cấu trúc)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh2_2.png',
                  caption: 'Hình 2.2 Prompt cải tiến (chi tiết hơn, có cấu trúc)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh2_3.png',
                  caption: 'Hình 2.3 Prompt cải tiến (chi tiết hơn, có cấu trúc)',
                },
              ],
            },
          ],
        },
        {
          pageNumber: 5,
          heading: '3. Tạo bộ câu hỏi ôn tập (Nâng cao)',
          lines: [],
          note: '',
          items: [
            {
              images: [
                {
                  src: '/assets/evidence/week3/task3_hinh3_1.png',
                  caption:
                    'Hình 3.1 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh3_2.png',
                  caption:
                    'Hình 3.2 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh3_3.png',
                  caption:
                    'Hình 3.3 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh3_4.png',
                  caption:
                    'Hình 3.4 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh3_5.png',
                  caption:
                    'Hình 3.5 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh3_6.png',
                  caption:
                    'Hình 3.6 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh3_7.png',
                  caption:
                    'Hình 3.7 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
                {
                  src: '/assets/evidence/week3/task3_hinh3_8.png',
                  caption:
                    'Hình 3.8 Prompt nâng cao (áp dụng các kỹ thuật prompt engineering như role prompting, chain-of-thought, few-shot examples)',
                },
              ],
            },
          ],
        },
        {
          pageNumber: 6,
          heading: 'III–V. Phân tích và nguyên tắc viết prompt',
          lines: [],
          note: '',
          items: [
            {
              text: 'III. Phân tích kết quả thử nghiệm các prompt',
              bold: true,
              subLines: [
                'Sau khi thực hiện thử nghiệm lần lượt 3 phiên bản prompt từ cơ bản đến nâng cao trên công cụ AI, ta thu được các nhận định sau:',
                '- Phiên bản Cơ bản: Kết quả trả về rất nhanh nhưng mang tính đại trà, dàn trải, thiếu các luận điểm chuyên sâu và không tuân theo một khung cấu trúc rõ ràng nào. Người đọc phải tự tổng hợp lại từ đầu.',
                '- Phiên bản Cải tiến: Đầu ra đã có cấu trúc tốt hơn (sử dụng gạch đầu dòng, giới hạn từ ngữ và tập trung trực tiếp vào các ý chính được yêu cầu), giúp tiết kiệm đáng kể thời gian đọc hiểu và ghi chép.',
                '- Phiên bản Nâng cao: Đạt chất lượng cao nhất nhờ kết hợp kỹ thuật đóng vai (Role Prompting) và chuỗi suy luận (Chain-of-Thought). AI không chỉ tóm tắt lý thuyết mà còn phân tích mối liên hệ và ý nghĩa thực tiễn dưới góc độ của một nhà nghiên cứu chuyên nghiệp.',
              ],
            },
            {
              text: 'IV. Phân tích nguyên nhân hiệu quả',
              bold: true,
              subLines: [
                'Sự chênh lệch rõ rệt về chất lượng giữa các đầu ra đến từ các yếu tố kỹ thuật cốt lõi trong Prompt Engineering:',
                '1. Thiết lập ngữ cảnh và vai trò rõ ràng: Giúp mô hình thu hẹp "không gian xác suất" của từ ngữ, kích hoạt các dữ liệu chuyên ngành phù hợp thay vì đưa ra câu trả lời mang tính phổ thông.',
                '2. Kỹ thuật chia nhỏ tư duy (Chain-of-Thought): Yêu cầu AI "suy nghĩ từng bước" giúp hạn chế tối đa hiện tượng ảo giác thông tin (hallucination), đồng thời sắp xếp các luận điểm theo một logic chặt chẽ từ khái quát đến chi tiết.',
                '3. Ràng buộc định dạng đầu ra (Output constraints): Việc chỉ định trước số lượng từ, cấu trúc bảng biểu hoặc danh sách giúp kiểm soát hoàn toàn lượng thông tin trả về, tránh tình trạng văn bản quá dài dòng hoặc lan man.',
              ],
            },
            {
              text: 'V. Tổng hợp nguyên tắc và mẹo viết prompt hiệu quả',
              bold: true,
              subLines: [
                'Dựa trên quá trình thực hành thực tế, có thể đúc kết 4 nguyên tắc vàng sau khi làm việc với AI trong học tập:',
                '- Nguyên tắc 1 (R - Role): Luôn giao vai trò cụ thể cho AI (ví dụ: Chuyên gia tâm lý, Trợ lý nghiên cứu, Biên tập viên).',
                '- Nguyên tắc 2 (C - Context): Cung cấp đầy đủ bối cảnh (môn học, cấp độ người học, tài liệu cụ thể).',
                '- Nguyên tắc 3 (T - Task & Constraints): Định nghĩa chính xác hành động cần làm và các giới hạn kiểm soát (độ dài, văn phong, định dạng trình bày).',
                '- Nguyên tắc 4 (E - Examples): Áp dụng kỹ thuật học ít mẫu (Few-shot) bằng cách đưa ra một đoạn văn mẫu nếu muốn AI viết theo đúng văn phong cá nhân của bạn.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'bai-04-together',
      index: '04',
      posterWord: 'Together',
      artId: 'together',
      categoryLabel: 'CỘNG TÁC SỐ',
      title: 'Trải nghiệm thiết lập và sử dụng công cụ hợp tác trực tuyến',
      subtitle:
        'Báo cáo cá nhân Bài tập bắt buộc Chương 4 (Nhóm số 38 — 6 sinh viên): phối hợp trên Messenger, Google Docs và Google Drive (15/11/2026).',
      accentHex: '#0284C7',
      bannerBgHex: '#E0F2FE',
      bannerBorderHex: '#0284C7',
      questionHeadline: 'Phối hợp nhóm 6 thành viên trực tuyến thế nào để rõ đầu việc và không thất lạc tệp?',
      taskDescription:
        'Trong dự án nhóm “Lợi ích của việc sử dụng AI trong quá trình học ngoại ngữ Anh của học sinh, sinh viên” (1/11/2026–7/12/2026), thiết lập và vận hành bộ 3 công cụ: Messenger/Facebook để trao đổi và giao việc, Google Docs để cùng biên soạn kèm Version History và Google Drive để tổ chức thư mục 2 cấp và phân quyền.',
      keywords: ['Messenger', 'Google Docs', 'Google Drive'],
      readingSteps: [
        {
          num: '01',
          label: 'Điều phối nhiệm vụ qua Messenger',
          detail: 'Tạo nhóm chat riêng cho Nhóm 38, ghim đầu việc kèm deadline, dùng Poll thống nhất lịch họp và cập nhật tiến độ tối thiểu 3 lần/tuần.',
        },
        {
          num: '02',
          label: 'Cộng tác văn bản trên Google Docs',
          detail: 'Soạn thảo trực tiếp trên bản chung, đối chiếu đóng góp qua Lịch sử phiên bản (Version History) và góp ý bằng Comment / Suggesting.',
        },
        {
          num: '03',
          label: 'Tổ chức & phân quyền Google Drive',
          detail: 'Xây dựng thư mục 2 cấp (01_DeCuong, 02_TaiLieu_KhaoSat, 03_BanThao_NoiDung), đặt tên [MãNhóm]_[TênĐầuViệc]_[Ngày] và phân quyền Editor / Viewer.',
        },
      ],
      resultNote:
        'Hoàn thành 100% cả 5 nhiệm vụ cá nhân đúng hạn trong tuần, duy trì hơn 10 lượt tương tác hỗ trợ nhóm và lưu đủ 11 ảnh minh chứng (Hình 1–9).',
      obstacleNote:
        'Khó thống nhất khung giờ họp chung, dễ chồng chéo khi nhiều người sửa Google Docs cùng lúc và giai đoạn đầu tên tệp trên Drive còn thiếu nhất quán.',
      handlingNote:
        'Dùng Poll chốt khung 21h30–22h30 kèm ghim tóm tắt cuộc họp, phân rõ phạm vi từng mục + trao đổi qua Comment/Suggesting và chuyển tệp cũ vào thư mục Archive.',
      transferLabel: 'Kinh nghiệm học tập và cộng tác số',
      transferBody:
        'Hiệu quả làm việc nhóm không chỉ nằm ở công cụ mà ở quy ước sử dụng rõ ràng, giúp chủ động quản lý thời gian, theo sát deadline và trao đổi có trách nhiệm.',
      evidenceDocLabel: 'Bài tập tuần 4 - Nguyễn Tuấn Hưng.docx',
      evidencePdfUrl: '/assets/aistudio/B_i_t_p_tu_n_4__Nguy_n_Tu_n_H_ng_1d0e476e.pdf',
      evidencePdfName: 'Bài tập tuần 4 - Nguyễn Tuấn Hưng.pdf',
      evidencePages: WEEK4_EVIDENCE_PAGES,
    },
    {
      id: 'bai-05-create',
      index: '05',
      posterWord: 'Create',
      artId: 'create',
      categoryLabel: 'SÁNG TẠO SỐ',
      title: 'Ứng dụng AI tạo sinh trong thiết kế Infographic sức khỏe tinh thần',
      subtitle:
        'Quy trình kết hợp ChatGPT, DALL·E / Canva AI Image Generator và Canva Magic Design cho ấn phẩm “5 Thói Quen Bảo Vệ Sức Khỏe Tinh Thần Cho Học Sinh”.',
      accentHex: '#E11D2E',
      bannerBgHex: '#FFFFFF',
      bannerBorderHex: '#0284C7',
      questionHeadline: 'Phối hợp nhiều công cụ AI tạo sinh thế nào để sản phẩm vừa trực quan vừa giữ chiều sâu?',
      taskDescription:
        'Triển khai dự án thiết kế infographic “5 Thói Quen Bảo Vệ Sức Khỏe Tinh Thần Cho Học Sinh” (5 Habits to Protect Students’ Mental Health) theo chuỗi 3 phân hệ: biên tập thông điệp với ChatGPT, tạo minh họa flat vector pastel bằng DALL·E / Canva AI Image và dựng bố cục 5 phân vùng với Canva Magic Design.',
      keywords: ['ChatGPT', 'Canva AI', 'Infographic'],
      readingSteps: [
        {
          num: '01',
          label: 'Biên tập & rút gọn thông điệp',
          detail: 'Dùng ChatGPT đề xuất 5 thói quen khoa học rồi tinh lọc thành các mô tả tiếng Anh dưới 15 từ mỗi ý để tối ưu không gian hiển thị.',
        },
        {
          num: '02',
          label: 'Sinh hình ảnh & xử lý hậu kỳ',
          detail: 'Tạo bộ minh họa flat vector tông pastel ấm áp, sau đó tách nền, cắt gọn chi tiết thừa và đồng bộ tỷ lệ với khung thiết kế.',
        },
        {
          num: '03',
          label: 'Dàn trang & kiểm duyệt cuối cùng',
          detail: 'Dùng Canva Magic Design gợi ý lưới bố cục, rồi thủ công chuẩn hóa phông chữ không chân, khoảng đệm và độ tương thích nội dung sức khỏe.',
        },
      ],
      resultNote:
        'Hoàn thiện báo cáo 6 mục, bảng so sánh 3 công cụ AI và 4 ảnh minh chứng quá trình tạo thông điệp, hình minh họa và dàn trang.',
      obstacleNote:
        'Văn bản AI ban đầu dễ sáo rỗng hoặc dài dòng; ảnh minh họa hay dính chi tiết thừa ở viền và bố cục tự động dễ mang tính khuôn mẫu.',
      handlingNote:
        'Rà soát chuẩn hóa câu từ, cắt tỉa chi tiết gây nhiễu trên ảnh, tinh chỉnh thủ công hệ phông chữ và kiểm chứng nội dung tâm lý bằng nguồn khoa học.',
      transferLabel: 'Vai trò giám tuyển của người sáng tạo',
      transferBody:
        'AI đóng vai trò đòn bẩy kỹ thuật giúp khởi động nhanh; giá trị cốt lõi vẫn đến từ tư duy đặt vấn đề, khả năng thẩm định thẩm mỹ và trách nhiệm xã hội.',
      evidenceDocLabel: 'Bài tập tuần 5 - Nguyễn Tuấn Hưng.docx',
      evidencePdfUrl: '/assets/aistudio/B_i_t_p_tu_n_5__Nguy_n_Tu_n_H_ng_9b5b9d3a.pdf',
      evidencePdfName: 'Bài tập tuần 5 - Nguyễn Tuấn Hưng.pdf',
      evidencePages: WEEK5_EVIDENCE_PAGES,
    },
    {
      id: 'bai-06-ethics',
      index: '06',
      posterWord: 'Ethics',
      artId: 'ethics',
      categoryLabel: 'AI CÓ TRÁCH NHIỆM',
      title: 'Sử dụng Trí tuệ nhân tạo có trách nhiệm trong học tập và nghiên cứu',
      subtitle:
        'Đối chiếu bối cảnh ULIS với hướng dẫn University of Sydney, thử nghiệm quy trình 6 bước kiểm chứng, 7 nguyên tắc cá nhân và infographic “AI CÓ TRÁCH NHIỆM”.',
      accentHex: '#E11D2E',
      bannerBgHex: '#FEE2E2',
      bannerBorderHex: '#FCA5A5',
      questionHeadline: 'Đâu là ranh giới giữa hỗ trợ học tập hợp lý và việc phó mặc tư duy cho AI?',
      taskDescription:
        'Phân tích việc sử dụng AI có trách nhiệm trong bối cảnh ULIS (đối chiếu cách phân loại đánh giá của University of Sydney), thực hành xây dựng bài luận tiếng Anh “Responsible Use of Artificial Intelligence in University Learning” với nhật ký prompt theo từng công đoạn và đúc kết 7 nguyên tắc cá nhân.',
      keywords: ['Liêm chính học thuật', '7 nguyên tắc', 'Minh bạch AI'],
      readingSteps: [
        {
          num: '01',
          label: 'Phạm vi chính sách & góc nhìn quốc tế',
          detail: 'Phân biệt rõ nguyên tắc học thuật tại ULIS với hướng dẫn cụ thể của University of Sydney về bài cấm AI, bài được phép và yêu cầu khai báo.',
        },
        {
          num: '02',
          label: 'Thực hành bài luận qua quy trình 6 bước',
          detail: 'Dùng AI hỗ trợ dàn ý, ý tưởng và rà lỗi câu chữ; tự thực hiện Đọc phân loại → Kiểm chứng → Đánh giá → Viết lại → Rà soát → Công khai.',
        },
        {
          num: '03',
          label: 'Đúc kết 7 nguyên tắc & Infographic',
          detail: 'Hệ thống hóa 7 cam kết thực hành cá nhân (đúng mục đích, tự tư duy trước, kiểm chứng, minh bạch, quyền tác giả, bảo vệ dữ liệu, chịu trách nhiệm cuối cùng).',
        },
      ],
      resultNote:
        'Hoàn thành báo cáo đầy đủ gồm nhật ký 5 prompt, quy trình 6 bước xử lý đầu ra, bảng 7 nguyên tắc cá nhân và infographic “AI CÓ TRÁCH NHIỆM”.',
      obstacleNote:
        'Đầu ra AI có thể trôi chảy nhưng sai dữ kiện, tự tạo nguồn tham khảo không tồn tại, thiên lệch hoặc vô tình lộ thông tin cá nhân nếu tải dữ liệu nhạy cảm.',
      handlingNote:
        'Chỉ nhờ AI hỗ trợ từng công đoạn có giới hạn rõ, truy tìm và xác minh nguồn gốc độc lập trước khi trích dẫn, kèm mẫu khai báo AI minh bạch.',
      transferLabel: 'Nguyên tắc an toàn cho sinh viên ULIS',
      transferBody:
        'Luôn kiểm tra hướng dẫn từng học phần trước khi dùng AI, giữ quyền chủ động lập luận và công khai trung thực công cụ cùng phạm vi AI đã hỗ trợ.',
      evidenceDocLabel: 'Bài tập tuần 6 - Nguyễn Tuấn Hưng.docx',
      evidencePdfUrl: '/assets/aistudio/B_i_t_p_tu_n_6__Nguy_n_Tu_n_H_ng_a1d127de.pdf',
      evidencePdfName: 'Bài tập tuần 6 - Nguyễn Tuấn Hưng.pdf',
      evidencePages: WEEK6_EVIDENCE_PAGES,
    },
    {
      id: 'bai-07-learn',
      index: '07',
      posterWord: 'Learn',
      artId: 'learn',
      categoryLabel: 'HỌC LIỆU AI',
      title: 'Ứng dụng AI trong tạo học liệu cá nhân hóa cho học ngoại ngữ',
      subtitle:
        'Bài tập 2 – Bài 7C (Tuần 11): xây dựng bộ 4 học liệu CEFR B1+ chủ đề Sustainable Urban Mobility & Green Commuting, thử nghiệm người học và 6 prompt mẫu.',
      accentHex: '#0284C7',
      bannerBgHex: '#F0F9FF',
      bannerBorderHex: '#0284C7',
      questionHeadline: 'Thiết kế bộ học liệu ngoại ngữ cá nhân hóa với AI thế nào để vừa sát trình độ vừa tin cậy?',
      taskDescription:
        'Khái quát mô hình 4 tầng học tập cá nhân hóa dựa trên AI, so sánh học liệu AI với học liệu truyền thống và xây dựng trọn bộ 4 học liệu tiếng Anh B1+ (Reading ~280 từ, Grammar & Vocabulary, Speaking role-play, Writing 150–180 từ) chủ đề “Sustainable Urban Mobility & Green Commuting”.',
      keywords: ['CEFR B1+', 'Học liệu 4 kỹ năng', 'Human-in-the-loop'],
      readingSteps: [
        {
          num: '01',
          label: 'Xác định hồ sơ & mục tiêu người học',
          detail: 'Chốt trình độ CEFR B1+ / Intermediate, chủ đề giao thông xanh gần gũi với bối cảnh Hà Nội và tiêu chí đầu ra cho đủ 4 kỹ năng.',
        },
        {
          num: '02',
          label: 'Sinh bộ 4 học liệu & lưu nhật ký prompt',
          detail: 'Triển khai 5 prompt có hệ thống để tạo bài đọc, bài tập từ vựng/ngữ pháp, tình huống tranh luận role-play và đề viết kèm bảng kiểm tự rà soát.',
        },
        {
          num: '03',
          label: 'Thử nghiệm người học & đúc kết prompt mẫu',
          detail: 'Thu thập phản hồi ẩn danh từ 2 người học (B1 và B1+/B2), điều chỉnh câu hỏi suy luận/bẫy lỗi Việt và đóng gói 6 prompt mẫu cho giáo viên.',
        },
      ],
      resultNote:
        'Hoàn thiện đầy đủ bộ 4 học liệu kèm đáp án, nhật ký prompt, ảnh chụp phản hồi ẩn danh từ 2 người học, bộ 6 prompt mẫu giáo viên và infographic tổng hợp.',
      obstacleNote:
        'Một số câu hỏi đọc hiểu ban đầu còn bám từ khóa, bài ngữ pháp chưa tách riêng lỗi mạo từ/giới từ thường gặp của người Việt và phần viết thiếu câu chủ đề mẫu.',
      handlingNote:
        'Bổ sung câu hỏi suy luận thái độ tác giả, thêm hộp “Bẫy thường gặp” cho người học Việt và cung cấp ví dụ câu mở đoạn trong phần hướng dẫn viết.',
      transferLabel: 'Giám sát sư phạm Human-in-the-loop',
      transferBody:
        'Học liệu AI tạo ra chỉ đạt giá trị sư phạm bền vững khi đi kèm khâu kiểm chứng độ chính xác ngôn ngữ, thử nghiệm trên người học thật và điều phối của giáo viên.',
      evidenceDocLabel: 'Bài tập tuần 7 - Nguyễn Tuấn Hưng.docx',
      evidencePdfUrl: '/assets/aistudio/B_i_t_p_tu_n_7__Nguy_n_Tu_n_H_ng_daf764de.pdf',
      evidencePdfName: 'Bài tập tuần 7 - Nguyễn Tuấn Hưng.pdf',
      evidencePages: WEEK7_EVIDENCE_PAGES,
    },
  ],
  conclusionCards: [
    {
      id: 'c1',
      index: '01',
      kicker: 'KIẾN THỨC',
      title: 'Chất lượng hơn số lượng nguồn',
      body: 'Ban đầu mình cứ tưởng gom thật nhiều đường dẫn là bài sẽ thuyết phục hơn. Tới khi đưa vào bảng so sánh, mình mới thấy một vài nguồn uy tín đúng trọng tâm có giá trị hơn hẳn hàng loạt bài tổng hợp không rõ bối cảnh.',
      targetProjectId: 'bai-02-sources',
      targetProjectIndex: '02',
      surfaceHex: '#E0F2FE',
      accentHex: '#0284C7',
      iconKey: 'search',
    },
    {
      id: 'c2',
      index: '02',
      kicker: 'KỸ NĂNG',
      title: 'Đặt câu hỏi có chủ đích',
      body: 'Muốn nhận câu trả lời hữu ích, trước hết mình phải biết mình đang cần gì: gợi ý phản biện, kiểm tra ngữ pháp hay giải thích dễ hiểu. Khi nói rõ bối cảnh và giới hạn nguồn, kết quả trả về bớt lan man đi rất nhiều.',
      targetProjectId: 'bai-03-prompt',
      targetProjectIndex: '03',
      surfaceHex: '#FFFFFF',
      accentHex: '#0B0F17',
      iconKey: 'sparkles',
    },
    {
      id: 'c3',
      index: '03',
      kicker: 'HẠN CHẾ',
      title: 'Dễ phân tán khi mở quá nhiều kênh',
      body: 'Trong giai đoạn chạy tiến độ nhóm, việc nhắn tin ở một app nhưng sửa bài và lưu hạn nộp ở hai nơi khác khiến mình từng bỏ lỡ một nhận xét quan trọng ngay sát ngày tổng duyệt.',
      targetProjectId: 'bai-04-together',
      targetProjectIndex: '04',
      surfaceHex: '#FEE2E2',
      accentHex: '#E11D2E',
      iconKey: 'alert',
    },
    {
      id: 'c4',
      index: '04',
      kicker: 'KHẮC PHỤC',
      title: 'Gom mọi thứ về một luồng cố định',
      body: 'Mình bắt đầu từ thao tác cơ bản trong File Explorer: lưu bài vào thư mục riêng ngoài ổ hệ thống, đặt tên rõ ràng không dấu và cẩn trọng giữa Delete thường với Shift + Delete, đồng thời giữ góp ý nhóm ngay trên Google Docs để ai đọc cũng theo kịp mạch.',
      targetProjectId: 'bai-01-archive',
      targetProjectIndex: '01',
      surfaceHex: '#0B0F17',
      accentHex: '#38BDF8',
      dark: true,
      iconKey: 'wrench',
    },
    {
      id: 'c5',
      index: '05',
      kicker: 'ỨNG DỤNG',
      title: 'Trình bày thoáng cho người đọc',
      body: 'Cách tiết chế chữ thừa và giữ khoảng nghỉ rõ ràng không chỉ làm bài slide đẹp hơn mà còn rất hợp với cách làm tài liệu ôn tập. Cứ mỗi ý chính đi kèm một ví dụ cụ thể là dễ nhớ hơn hẳn.',
      targetProjectId: 'bai-05-create',
      targetProjectIndex: '05',
      surfaceHex: '#FFFFFF',
      accentHex: '#E11D2E',
      iconKey: 'book',
    },
    {
      id: 'c6',
      index: '06',
      kicker: 'ĐỊNH HƯỚNG',
      title: 'Giữ tiếng nói riêng khi học cùng AI',
      body: 'Ở các môn chuyên ngành sắp tới tại ULIS-VNU, mình sẽ luôn tự phác thảo suy nghĩ trước khi dùng AI hỗ trợ, đồng thời ghi chú ngắn những gì mình đã chỉnh sửa để bảo toàn tính minh bạch và chiều sâu cá nhân.',
      targetProjectId: 'bai-06-ethics',
      targetProjectIndex: '06',
      surfaceHex: '#E0F2FE',
      accentHex: '#0B0F17',
      iconKey: 'compass',
    },
  ],
};
