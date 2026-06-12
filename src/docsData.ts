import { PDFDoc } from './types';

export const initialDocs: PDFDoc[] = [
  {
    id: "bao-cao-tai-chinh",
    fileTitle: "Báo cáo Tài chính Cánh Chim Việt - Q1/2026.pdf",
    fileSize: "1.4 MB",
    dateModified: "12/06/2026 09:12 AM",
    isStarred: true,
    pagesCount: 4,
    category: "recent",
    pages: [
      {
        pageNumber: 1,
        title: "Trang 1: Tóm tắt Điều hành (Executive Summary)",
        content: `CÁNH CHIM VIỆT CORPORATION - BÁO CÁO TÀI CHÍNH QUÝ 1 NĂM 2026

Báo cáo này tóm tắt kết quả hoạt động kinh doanh và tình hình tài chính của Tập đoàn Cánh Chim Việt cho giai đoạn kết thúc vào ngày 31 tháng 03 năm 2026.

1. TỔNG QUAN HOẠT ĐỘNG:
Quý 1 năm 2026 ghi nhận mức tăng trưởng vượt bậc của tất cả các mảng dịch vụ vận chuyển và du lịch của tập đoàn. Tổng doanh thu thuần đạt mức kỷ lục mới nhờ sự phục hồi mạnh mẽ của thị trường du lịch quốc tế và tối ưu hóa hạ tầng vận chuyển hàng không.

2. CÁC ĐIỂM SÁNG CHÍNH:
- Doanh thu thuần đạt 1,280 tỷ VNĐ, tăng 18.5% so với cùng kỳ năm ngoái (Q1/2025).
- Lợi nhuận gộp đạt 384 tỷ VNĐ, biên lợi nhuận gộp duy trì ổn định ở mức 30.0%.
- Lợi nhuận sau thuế của công ty mẹ đạt 145 tỷ VNĐ, vượt 12% so với chỉ tiêu kế hoạch quý.
- Số lượng hành khách phục vụ tăng 22%, đạt hơn 1.8 triệu lượt khách toàn mạng bay.`
      },
      {
        pageNumber: 2,
        title: "Trang 2: Doanh thu theo Phân khúc Kinh doanh",
        content: `PHÂN TÍCH DOANH THU THEO CÁC MẢNG DỊCH VỤ

Doanh thu hoạt động của Cánh Chim Việt được chia thành 4 phân khúc chiến lược chính: Vận chuyển hàng không, Du lịch lữ hành, Đại lý vé & Dịch vụ mặt đất, và Logistics/Chuyển phát nhanh.

Bảng số liệu doanh thu phân khúc (Đơn vị tính: Tỷ VNĐ):`,
        tableData: {
          headers: ["Phân khúc dịch vụ", "Doanh thu Q1/2025", "Doanh thu Q1/2026", "Tỷ lệ tăng trưởng"],
          rows: [
            ["Vận chuyển khách", "520", "640", "+23.1%"],
            ["Du lịch & Lữ hành", "310", "380", "+22.5%"],
            ["Đại lý & Phụ trợ", "120", "110", "-8.3%"],
            ["Vận tải Logistics", "130", "150", "+15.4%"],
            ["Tổng cộng", "1,080", "1,280", "+18.5%"]
          ]
        },
        hasChart: true,
        chartType: "revenue"
      },
      {
        pageNumber: 3,
        title: "Trang 3: Cơ cấu Chi phí Hoạt động",
        content: `PHÂN TÍCH CHI PHÍ HOẠT ĐỘNG & BIẾN ĐỘNG GIÁ NHIÊN LIỆU

Trong quý 1/2026, mặc dù đối mặt với biến động giá xăng dầu thế giới, tập đoàn đã áp dụng xuất sắc các công cụ phòng vệ giá xăng dầu (fuel hedging), giúp giảm bớt rủi ro đáng kể.

Biểu đồ cơ cấu chi phí hoạt động giúp ban lãnh đạo đưa ra các chiến lược tiết giảm chi phí sản xuất trong các quý tiếp theo.

Bảng cơ cấu chi phí chi tiết (Đơn vị tính: Tỷ VNĐ):`,
        tableData: {
          headers: ["Hạng mục chi phí", "Số tiền (Tỷ VNĐ)", "Tỷ trọng (%)", "Xu hướng"],
          rows: [
            ["Nhiên liệu (Jet A1)", "320", "35.7%", "Tăng nhẹ"],
            ["Lương & Phụ cấp nhân sự", "220", "24.6%", "Ổn định"],
            ["Khấu hao thiết bị & Thuê tàu bay", "150", "16.7%", "Không đổi"],
            ["Chi phí quản lý & Bán hàng", "120", "13.4%", "Giảm 3%"],
            ["Chi phí cầu cảng & Dịch vụ mặt đất", "86", "9.6%", "Tăng theo tần suất"],
            ["Tổng chi phí hoạt động", "896", "100%", "Hiệu quả kiểm soát"]
          ]
        },
        hasChart: true,
        chartType: "expenses"
      },
      {
        pageNumber: 4,
        title: "Trang 4: Bảng cân đối rút gọn & Khuyến nghị Ban chỉ đạo",
        content: `BẢNG CÂN ĐỐI KẾ TOÁN RÚT GỌN (Đến ngày 31/03/2026)

- Tài sản ngắn hạn: 2,450 tỷ VNĐ (Tiền và tương đương tiền chiếm 780 tỷ VNĐ).
- Tài sản dài hạn: 4,120 tỷ VNĐ (Đoàn bay và phương tiện vận tải hoạt động ổn định).
- Tổng tài sản đầu tư: 6,570 tỷ VNĐ.
- Nợ phải trả: 3,420 tỷ VNĐ (Tỷ lệ Nợ/Vốn chủ sở hữu duy trì ở ngưỡng an toàn 1.08 lần).
- Vốn chủ sở hữu: 3,150 tỷ VNĐ (Lợi nhuận giữ lại đạt 480 tỷ VNĐ).

KHUYẾN NGHỊ VÀ HOẠCH ĐỊNH TIẾP THEO:
1. Tiếp tục đẩy mạnh số hóa quy trình bán trực tuyến để giảm chi hoa hồng đại lý xuống dưới 5%.
2. Đàm phán gia hạn hợp đồng thuê tàu bay thế hệ mới tiết kiệm nhiên liệu Airbus A321neo.
3. Nghiên cứu mở rộng tuyến đường bay quốc tế trọng điểm đến thị trường Đông Á trong Q2/2026 để tận dụng mùa du lịch hè.`
      }
    ],
    annotations: {
      comments: [
        {
          id: "c1",
          author: "Nguyễn Minh Anh (Trưởng phòng Tài chính)",
          text: "Biên lợi nhuận gộp 30% là con số rất khả quan và ổn định so với trung bình ngành.",
          date: "12/06/2026 10:14 AM",
          pageIndex: 0,
          x: 20,
          y: 75,
          replies: [
            {
              id: "c1-r1",
              author: "Trần Quốc Bảo (CFO)",
              text: "Đồng ý. Cần duy trì kết quả này cho cả quý 2.",
              date: "12/06/2026 10:20 AM",
              pageIndex: 0,
              x: 20,
              y: 75
            }
          ]
        },
        {
          id: "c2",
          author: "Phạm Hải Yến (Ban Kiểm soát)",
          text: "Cần kiểm soát thêm chi phí nhiên liệu Jet A1 nếu giá thị trường biến động trên 95 USD/thùng.",
          date: "12/06/2026 11:00 AM",
          pageIndex: 2,
          x: 45,
          y: 35
        }
      ],
      highlights: [
        {
          id: "h1",
          pageIndex: 0,
          text: "Doanh thu thuần đạt 1,280 tỷ VNĐ, tăng 18.5% so với cùng kỳ năm ngoái (Q1/2025).",
          startIndex: 350,
          endIndex: 435,
          color: "bg-yellow-200"
        }
      ],
      drawings: [],
      stamps: [
        {
          id: "s1",
          pageIndex: 3,
          text: "ĐÃ PHÊ DUYỆT",
          type: "APPROVED",
          x: 70,
          y: 65
        }
      ],
      signatures: []
    }
  },
  {
    id: "huong-dan-su-dung",
    fileTitle: "Hướng dẫn Sử dụng Việt PDF Desktop - Windows.pdf",
    fileSize: "850 KB",
    dateModified: "11/06/2026 04:30 PM",
    isStarred: true,
    pagesCount: 3,
    category: "starred",
    pages: [
      {
        pageNumber: 1,
        title: "Trang 1: Bố cục Ribbon & Giao diện Trang chủ",
        content: `VIỆT PDF DESKTOP - THƯ VIỆN & CẨM NANG NGƯỜI DÙNG

Chào mừng đến với ứng dụng Việt PDF phiên bản Windows Desktop thiết kế mới, tập trung vào hiệu suất văn phòng chuyên nghiệp.

1. GIAO DIỆN TRANG CHỦ (HOME VIEW)
Bố cục lấy cảm hứng từ cấu trúc thiết kế của Windows 11 và Office Suite truyền thống:
- Thanh bên trái (Left Sidebar): Chuyển nhanh giữa Tệp gần đây (Recent), Thư mục Đã đánh dấu (Starred), Lưu trữ Đám mây (Cloud) và Thùng rác.
- Khu vực hiển thị chính: Danh sách tệp dạng lưới lớn trực quan (Thumbnail Preview), hiển thị ảnh đại diện chân thực của trang bìa tài liệu.
- Thanh tìm kiếm thông minh phía trên giúp lọc nhanh tài liệu theo tiêu đề.

2. TRÌNH XEM PDF RIÊNGBIỆT (MULTI-TAB VIEW)
Đóng vai trò là trung tâm làm việc chính. Cho phép mở nhiều tab PDF song song giúp lập kế hoạch làm việc hiệu quả.`
      },
      {
        pageNumber: 2,
        title: "Trang 2: Các tab chức năng dải Ribbon",
        content: `CHI TIẾT CÁC TAB CHỨC NĂNG TRÊN THANH CÔNG CỤ RIBBON

Mỗi tab được tách biệt thông minh theo từng mục đích công việc của người dùng văn phòng chuyên nghiệp:

1. TAB TRANG CHỦ (HOME):
- Các công cụ lựa chọn cốt lõi: Con trỏ tay điều hướng (Hand Tool), Công cụ chọn chữ (Select Text), Chọn vùng cắt (Select Area).
- Điều chỉnh tỷ lệ thu phóng: Phóng to, Thu nhỏ, Vừa khít chiều rộng trang (Fit Width), Xem nguyên bản 100%.

2. TAB CHUYỂN ĐỔI (CONVERT):
- Xuất tài liệu PDF sang định dạng Microsoft Office (Word .docx, Excel .xlsx, PowerPoint .pptx).
- Chuyển PDF thành các định dạng tệp ảnh tĩnh như JPEG, PNG vô cùng tiện lợi.

3. TAB CHỈNH SỬA (EDIT):
- Cho phép chỉnh sửa trực tiếp các khối văn bản thô ngay trong tệp PDF.
- Thêm ảnh bên ngoài, lật, thu phóng và điều khiển các thành phần trang.

4. TAB NHẬN XÉT (COMMENT):
- Công cụ vẽ tự do viết tay kỹ thuật số (Drawing Pen), tẩy xóa vẽ lỗi.
- Đóng dấu nhanh (Stamp tool): Đóng dấu phê duyệt đỏ vàng thể hiện tính chuyên nghiệp.
- Viết văn bản ghi chú riêng (Sticky Note) đè lên trang.`
      },
      {
        pageNumber: 3,
        title: "Trang 3: Tính năng Bảo mật & Trợ lý ảo AI",
        content: `BẢO VỆ CHỮ KÝ SỐ VÀ TRỢ LÝ TRÍ TUỆ NHÂN TẠO GEMINI INTELLIGENCE

1. PROTECT TAB (BẢO VỆ & KÝ SỐ)
Quản lý bảo mật là ưu tiên cốt lõi của Việt PDF Desktop:
- Che nội dung nhạy cảm (Redact): Bôi đen vĩnh viễn các dòng văn bản mật, dữ liệu mật khẩu, tài chính trước khi chia sẻ.
- Chữ ký điện tử (Digital Signature): Hỗ trợ vẽ chữ ký tươi trực tiếp hoặc điền họ tên, phần mềm sẽ tự tạo chữ ký tay thanh thoát kèm dấu thời khắc UTC bảo mật.

2. TRỢ LÝ TRÍ TUỆ NHÂN TẠO AI ASSISTANT (GEMINI CHAT INTEGRATION)
- Tích hợp sâu ở khung hỗ trợ bên phải hoặc khung dịch vụ dưới chân tài liệu.
- Kích hoạt bằng nút "Trợ lý AI" từ thanh Ribbon hoặc biểu tượng Robot ở thanh bên.
- Hỗ trợ Tóm tắt nhanh hàng trăm trang tài liệu cực kỳ chính xác.
- Giải thích thuật ngữ phức tạp, kiểm soạn lỗi pháp lý hoặc lập bảng thống kê so sánh.`
      }
    ],
    annotations: {
      comments: [
        {
          id: "c3",
          author: "Lê Tuyết Mai (Thiết kế UI)",
          text: "Thiết kế thanh Ribbon này đúng chuẩn Office, giúp người dùng quen thuộc không cần tốn thời gian học lại.",
          date: "11/06/2026 05:00 PM",
          pageIndex: 0,
          x: 10,
          y: 40
        }
      ],
      highlights: [
        {
          id: "h2",
          pageIndex: 0,
          text: "Thanh bên trái (Left Sidebar): Chuyển nhanh giữa Tệp gần đây (Recent), Thư mục Đã đánh dấu (Starred), Lưu trữ Đám mây (Cloud) và Thùng rác.",
          startIndex: 180,
          endIndex: 300,
          color: "bg-blue-100"
        }
      ],
      drawings: [],
      stamps: [],
      signatures: []
    }
  },
  {
    id: "hop-dong-thiet-ke",
    fileTitle: "Hợp đồng Dịch vụ Thiết kế Website - Việt Studio.pdf",
    fileSize: "620 KB",
    dateModified: "10/06/2026 02:15 PM",
    isStarred: false,
    pagesCount: 2,
    category: "cloud",
    pages: [
      {
        pageNumber: 1,
        title: "Trang 1: Điều khoản dịch vụ và Thông tin hai bên",
        content: `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
---

HỢP ĐỒNG DỊCH VỤ THIẾT KẾ GIAO DIỆN & NỀN TẢNG SỐ
Số: 2406/HĐ-VIET-2026

- Căn cứ Bộ luật Dân sự nước Cộng hòa Xã hội Chủ nghĩa Việt Nam số 91/2015/QH13.
- Căn cứ vào nhu cầu và năng lực thực tế của hai bên ký kết hợp đồng.

Hôm nay, ngày 10 tháng 06 năm 2026, tại Trụ sở Việt Studio, chúng tôi gồm có:

BÊN A (BÊN YÊU CẦU DỊCH VỤ): CÔNG TY CỔ PHẦN TRUYỀN THÔNG VIETMEDIA
- Đại diện: Ông Nguyễn Văn Quyết
- Chức vụ: Giám đốc Điều hành
- Địa chỉ: Tòa nhà Bitexco, Quận 1, Tp. Hồ Chí Minh

BÊN B (BÊN CUNG CẤP DỊCH VỤ): CÔNG TY TNHH PHẦN MỀM VIỆT STUDIO
- Đại diện: Bà Trần Thu Trang
- Chức vụ: Giám đốc Thiết kế sáng tạo
- Địa chỉ: Tòa nhà Keangnam, Quận Nam Từ Liêm, Tp. Hà Nội

ĐIỀU 1: PHẠM VI CÔNG VIỆC VÀ TIẾN ĐỘ
Bên B nhận thực hiện thiết kế giao diện toàn diện (UI/UX) cho Hệ thống và Ứng dụng di động Việt Portal theo đúng bản mô tả kỹ thuật đính kèm.
- Tiến độ hoàn thành: 45 ngày làm việc kể từ ngày tạm ứng hợp đồng.`
      },
      {
        pageNumber: 2,
        title: "Trang 2: Điều khoản đặt cọc, Thanh toán & Ký duyệt",
        content: `ĐIỀU 2: GIÁ TRỊ HỢP ĐỒNG VÀ PHƯƠNG THỨC THANH TOÁN
- Tổng trị giá hợp đồng là: 350.000.000 VNĐ (Ba trăm năm mươi triệu đồng chẵn). Đã bao gồm các sắc thuế liên quan.
- Phương thức thanh toán: Chuyển khoản ngân hàng chia làm 3 đợt:
  + Đợt 1: Tạm ứng 40% ngay sau khi ký hợp đồng.
  + Đợt 2: Thanh toán tiếp 40% sau khi phê duyệt bản vẽ thiết kế chính.
  + Đợt 3: Thanh toán 20% còn lại trong vòng 7 ngày sau khi bàn giao nghiệm thu.

ĐIỀU 3: CHỮ KÝ XÁC NHẬN CỦA HAI BÊN:
Vui lòng nhấp vào ô trống phía dưới ở Tab 'Bảo vệ > Chữ ký số' để thực hiện công tác ký số điện tử bảo mật của hai bên đại diện pháp lý.

ĐẠI DIỆN BÊN A (VIETMEDIA)                             ĐẠI DIỆN BÊN B (VIỆT STUDIO)


(Vui lòng ký vào đây)                                     (Vui lòng ký vào đây)`
      }
    ],
    annotations: {
      comments: [],
      highlights: [],
      drawings: [],
      stamps: [],
      signatures: []
    }
  },
  {
    id: "ban-thao-dieu-chinh",
    fileTitle: "Bản thảo Sửa đổi - Báo cáo Q1/2026.pdf",
    fileSize: "1.4 MB",
    dateModified: "12/06/2026 10:45 AM",
    isStarred: false,
    pagesCount: 4,
    category: "recent",
    pages: [
      {
        pageNumber: 1,
        title: "Trang 1: Tóm tắt Điều hành (Executive Summary)",
        content: `CÁNH CHIM VIỆT CORPORATION - BÁO CÁO TÀI CHÍNH QUÝ 1 NĂM 2026

Báo cáo này tóm tắt kết quả hoạt động kinh doanh và tình hình tài chính của Tập đoàn Cánh Chim Việt cho giai đoạn kết thúc vào ngày 31 tháng 03 năm 2026.

1. TỔNG QUAN HOẠT ĐỘNG:
Quý 1 năm 2026 ghi nhận mức tăng trưởng vượt bậc của tất cả các mảng dịch vụ vận chuyển và du lịch của tập đoàn. Tổng doanh thu thuần đạt mức kỷ lục mới nhờ sự phục hồi mạnh mẽ của thị trường du lịch quốc tế và tối ưu hóa hạ tầng vận chuyển hàng không.

2. CÁC ĐIỂM SÁNG CHÍNH:
- Doanh thu thuần đạt 1,295 tỷ VNĐ, tăng 19.2% so với cùng kỳ năm ngoái (Q1/2025). [Đã điều chỉnh hiệu chuẩn]
- Lợi nhuận gộp đạt 384 tỷ VNĐ, biên lợi nhuận gộp duy trì ổn định ở mức 30.0%.
- Lợi nhuận sau thuế của công ty mẹ đạt 145 tỷ VNĐ, vượt 12% so với chỉ tiêu kế hoạch quý.
- Số lượng hành khách phục vụ tăng 22%, đạt hơn 1.8 triệu lượt khách toàn mạng bay.`
      },
      {
        pageNumber: 2,
        title: "Trang 2: Doanh thu theo Phân khúc Kinh doanh",
        content: `PHÂN TÍCH DOANH THU THEO CÁC MẢNG DỊCH VỤ

Doanh thu hoạt động của Cánh Chim Việt được chia thành 4 phân khúc chiến lược chính: Vận chuyển hàng không, Du lịch lữ hành, Đại lý vé & Dịch vụ mặt đất, và Logistics/Chuyển phát nhanh.

Bảng số liệu doanh thu phân khúc (Đơn vị tính: Tỷ VNĐ):`,
        tableData: {
          headers: ["Phân khúc dịch vụ", "Doanh thu Q1/2025", "Doanh thu Q1/2026", "Tỷ lệ tăng trưởng"],
          rows: [
            ["Vận chuyển khách", "540", "650", "+20.3%"],
            ["Du lịch & Lữ hành", "310", "380", "+22.5%"],
            ["Đại lý & Phụ trợ", "120", "110", "-8.3%"],
            ["Vận tải Logistics", "130", "150", "+15.4%"],
            ["Tổng cộng", "1,100", "1,290", "+17.2%"]
          ]
        },
        hasChart: true,
        chartType: "revenue"
      },
      {
        pageNumber: 3,
        title: "Trang 3: Cơ cấu Chi phí Hoạt động",
        content: `PHÂN TÍCH CHI PHÍ HOẠT ĐỘNG & BIẾN ĐỘNG GIÁ NHIÊN LIỆU

Trong quý 1/2026, mặc dù đối mặt với biến động giá xăng dầu thế giới, tập đoàn đã áp dụng xuất sắc các công cụ phòng vệ giá xăng dầu (fuel hedging), giúp giảm bớt rủi ro đáng kể.

Biểu đồ cơ cấu chi phí hoạt động giúp ban lãnh đạo đưa ra các chiến lược tiết giảm chi phí sản xuất trong các quý tiếp theo.

Bảng cơ cấu chi phí chi tiết (Đơn vị tính: Tỷ VNĐ):`,
        tableData: {
          headers: ["Hạng mục chi phí", "Số tiền (Tỷ VNĐ)", "Tỷ trọng (%)", "Xu hướng"],
          rows: [
            ["Nhiên liệu (Jet A1)", "325", "36.2%", "Tăng nhẹ"],
            ["Lương & Phụ cấp nhân sự", "220", "24.6%", "Ổn định"],
            ["Khấu hao thiết bị & Thuê tàu bay", "150", "16.7%", "Không đổi"],
            ["Chi phí quản lý & Bán hàng", "120", "13.4%", "Giảm 3%"],
            ["Chi phí cầu cảng & Dịch vụ mặt đất", "86", "9.6%", "Tăng theo tần suất"],
            ["Tổng chi phí hoạt động", "901", "100%", "Hiệu quả kiểm soát"]
          ]
        },
        hasChart: true,
        chartType: "expenses"
      },
      {
        pageNumber: 4,
        title: "Trang 4: Bảng cân đối rút gọn & Khuyến nghị Ban chỉ đạo",
        content: `BẢNG CÂN ĐỐI KẾ TOÁN RÚT GỌN (Đến ngày 31/03/2026)

- Tài sản ngắn hạn: 2,450 tỷ VNĐ (Tiền và tương đương tiền chiếm 780 tỷ VNĐ).
- Tài sản dài hạn: 4,120 tỷ VNĐ (Đoàn bay và phương tiện vận tải hoạt động ổn định).
- Tổng tài sản đầu tư: 6,570 tỷ VNĐ.
- Nợ phải trả: 3,420 tỷ VNĐ (Tỷ lệ Nợ/Vốn chủ sở hữu duy trì ở ngưỡng an toàn 1.08 lần).
- Vốn chủ sở hữu: 3,150 tỷ VNĐ (Lợi nhuận giữ lại đạt 480 tỷ VNĐ).

KHUYẾN NGHỊ VÀ HOẠCH ĐỊNH TIẾP THEO:
1. Tiếp tục đẩy mạnh số hóa quy trình bán trực tuyến để giảm chi hoa hồng đại lý xuống dưới 5%.
2. Đàm phán gia hạn hợp đồng thuê tàu bay thế hệ mới tiết kiệm nhiên liệu Airbus A321neo.`
      }
    ],
    annotations: {
      comments: [],
      highlights: [],
      drawings: [],
      stamps: [],
      signatures: []
    }
  }
];
