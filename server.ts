import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Vietnamese simulation generator when Gemini key is empty
function simulateGeminiResponse(message: string, docContext?: { title: string; text: string }) {
  const msgLower = message.toLowerCase();
  const docTitle = docContext?.title || "";
  
  if (msgLower.includes("tóm tắt") || msgLower.includes("tom tat") || msgLower.includes("tóm lươc") || msgLower.includes("summary")) {
    if (docTitle.includes("Tài chính") || docTitle.includes("tai chinh") || docTitle.includes("bao-cao")) {
      return `### 📊 TÓM TẮT BÁO CÁO TÀI CHÍNH QUÝ 1/2026 - CÁNH CHIM VIỆT

Báo cáo tài chính này phản ánh một quý kinh doanh phát triển rất ấn tượng của Tập đoàn Cánh Chim Việt:
1. **Kết quả hoạt động đột phá:** Doanh thu thuần đạt **1.280 tỷ VNĐ** (tăng trưởng **18.5%** so với Q1/2025). Lợi nhuận sau thuế của công ty mẹ đạt **145 tỷ VNĐ** (vượt 12% so với chỉ tiêu kế hoạch quý).
2. **Điểm sáng phân khúc:** Mảng vận chuyển khách dẫn đầu doanh số với **640 tỷ VNĐ**, tiếp đến là Du lịch & Lữ hành đạt **380 tỷ VNĐ**. Cả hai mảng đều tăng trưởng vững vàng trên 22%.
3. **Cơ cấu chi phí:** Chi phí nhiên liệu Jet A1 chiếm phần lớn nhất với **35.7%** (320 tỷ VNĐ). Nhờ thực hiện phòng vệ giá tốt nên giảm tải được rủi ro biến động giá dầu thế giới.
4. **Sức khỏe tài chính vững mạnh:** Tổng tài sản đạt **6.570 tỷ VNĐ**, tỷ lệ Nợ/Vốn chủ sở hữu lý tưởng ở ngưỡng **1.08 lần**.

*Bạn có muốn phân tích sâu thêm mảng lương nhân sự hay kế hoạch mở rộng các tuyến bay quốc tế của Q2 không?*`;
    }
    
    if (docTitle.includes("Hướng dẫn") || docTitle.includes("huong-dan") || docTitle.includes("Foxit")) {
      return `### 📖 TÓM TẮT CẨM NANG HƯỚNG DẪN SỬ DỤNG FOXIT DESKTOP

Tài liệu này cung cấp hướng dẫn làm chủ phiên bản máy tính được tối ưu hóa cho môi trường làm việc Windows chuyên nghiệp:
1. **Bố cục Ribbon chuẩn:** Phân bố dải ruy-băng thông minh bao gồm các Tab: Trang chủ (Home), Chuyển đổi (Convert), Chỉnh sửa (Edit), Nhận xét (Comment), Bảo vệ (Protect).
2. **Chế độ đa tab tiện lợi:** Cho phép mở và làm việc cùng lúc với nhiều tài liệu PDF trên thanh Tab bar, dễ dàng chuyển đổi qua lại.
3. **Chức năng bút vẽ & Đóng dấu:** Hỗ trợ vẽ tự do nguệch ngoạc bằng công cụ Vẽ (Color Pens), tẩy bôi nét vẽ và đóng dấu tức thì các Stamp đỏ như "ĐÃ PHÊ DUYỆT", "KHẨN".
4. **Chữ ký điện tử & Che đỏ mật:** Hướng dẫn chi tiết cách che bôi đen thông tin mật và ký số bảo mật tuyệt đối với thông tin mốc thời gian UTC thực tế.

*Tôi có thể giúp bạn giải thích chi tiết hơn về cách sử dụng công cụ nào ở trên không?*`;
    }

    if (docTitle.includes("Hợp đồng") || docTitle.includes("hop-dong") || docTitle.includes("thiet-ke")) {
      return `### 📜 TÓM TẮT HỢP ĐỒNG DỊCH VỤ THIẾT KẾ WEBSITE

Hợp đồng số 2406/HĐ-FOXIT-2026 pháp lý thỏa thuận thiết kế giao diện:
- **Hai bên tham gia:** 
  + **Bên A (VietMedia):** Đại diện là Ông Nguyễn Văn Quyết (Giám đốc Điều hành).
  + **Bên B (Foxit Studio):** Đại diện là Bà Trần Thu Trang (Giám đốc Thiết kế Sáng tạo).
- **Phạm vi & Tiến độ:** Thiết kế toàn diện UI/UX cho ứng dụng di động và hệ thống Foxit Portal trong vòng **45 ngày làm việc**.
- **Giá trị kinh tế:** Tổng trị giá hợp đồng trọn gói là **350.000.000 VNĐ** (đã bao gồm thuế).
- **Phương thức thanh toán:** Chia làm 3 đợt thuận tiện (Tạm ứng 40%, Trả tiếp 40% sau khi xong bản vẽ chính, 20% tất toán khi bàn giao nghiệm thu).
- **Yêu cầu phê duyệt:** Đang chờ thực hiện ký xác nhận ở Trang 2. 

*Mẹo: Bạn có thể chọn Tab **Bảo vệ** trên Ribbon, chọn **Chữ ký số** và nhấp vào vùng cần ký ở trang 2 để thử ký mô phỏng.*`;
    }

    return `Văn bản đang mở là **"${docTitle || "Tài liệu trống"}"**. 
Dưới đây là một số dòng tóm tắt tệp nhanh:
- Tài liệu chứa thông tin được chia theo các phần trang chuyên biệt.
- Bạn có thể hỏi bất kỳ thắc mắc sâu hơn nào, tôi sẽ bóc tách văn bản thô để trả lời chuẩn xác nhất cho bạn.`;
  }

  if (msgLower.includes("doanh thu") || msgLower.includes("tăng trưởng") || msgLower.includes("lợi nhuận") || msgLower.includes("tiền")) {
    if (docTitle.includes("Tài chính")) {
      return `Dựa vào số liệu chi tiết ở **Trang 2** của báo cáo tài chính:
- **Tổng doanh thu thuần Q1/2026:** Đạt **1.280 tỷ VNĐ**, tăng trưởng xuất sắc **18.5%** so với 1.080 tỷ VNĐ của Q1/2025.
- Chi tiết tăng trưởng từng phân mảng chính:
  1. *Vận chuyển khách:* **640 tỷ VNĐ** (tăng mạnh nhất: **+23.1%**).
  2. *Du lịch & Lữ hành:* **380 tỷ VNĐ** (tăng trưởng rất cao: **+22.5%**).
  3. *Vận tải Logistics:* **150 tỷ VNĐ** (tăng trưởng vững định: **+15.4%**).
  4. *Đại lý & Phụ trợ:* **110 tỷ VNĐ** (giảm nhẹ: **-8.3%** do xu hướng chuyển sang giao dịch số qua app/web).

Bạn có thể quan sát biểu đồ doanh thu chi tiết trực tiếp ngay tại trang này để thấy rõ tỷ trọng của từng phân khúc!`;
    }
  }

  if (msgLower.includes("chi phí") || msgLower.includes("nhiên liệu") || msgLower.includes("xăng")) {
    if (docTitle.includes("Tài chính")) {
      return `Theo bảng phân tích chi phí ở **Trang 3** của tài liệu:
- Chi phí lớn nhất thuộc về **Nhiên liệu (Jet A1)** chiếm tới **35.7%** tổng chi phí, tương đương **320 tỷ VNĐ**. Do vậy biến động giá xăng dầu quốc tế ảnh hưởng lớn đến biên lợi nhuận của tập đoàn.
- Tập đoàn Cánh Chim Việt đã xử lý rủi ro này xuất sắc bằng cách ứng dụng chiến lược phòng vệ giá (fuel hedging).
- Các chi phí bổ trợ khác gồm:
  + *Lương & Phụ cấp nhân viên:* **220 tỷ VNĐ** (chiếm 24.6%, ổn định).
  + *Khấu hao thiết bị & Thuê tàu bay:* **150 tỷ VNĐ** (chiếm 16.7%).
  + *Chi phí quản lý & Bán hàng:* **120 tỷ VNĐ** (chiếm 13.4%, đang giảm 3% nhờ chuyển đổi số).
  + *Chi phí cầu cảng & Mặt đất:* **86 tỷ VNĐ** (chiếm 9.6%).`;
    }
  }

  if (msgLower.includes("ký") || msgLower.includes("signature") || msgLower.includes("chữ ký") || msgLower.includes("hợp đồng")) {
    if (docTitle.includes("Hợp đồng")) {
      return `Trong hợp đồng thiết kế giao diện, hai bên đã thiết lập khung chữ ký ở **Trang 2**:
- Bên A: Ông Nguyễn Văn Quyết (Đại diện VietMedia).
- Bên B: Bà Trần Thu Trang (Đại diện Foxit Studio).

Ở phiên bản Windows Desktop của chúng tôi, bạn có thể thực hiện việc này vô cùng mượt mà:
1. Nhấp trực tiếp vào dải ruy-băng **Bảo vệ (Protect Tab)** phía trên.
2. Chọn biểu tượng **Chữ ký số** (hoặc nút **Ký tên**).
3. Sau đó, nhấp trỏ chuột vào vùng trống ký duyệt ở cuối Trang 2.
4. Một hộp thoại chuyên nghiệp sẽ xuất hiện cho phép bạn: Vẽ chữ ký tay tự do bằng chuột/bút cảm ứng HOẶC nhập Họ tên của mình để Foxit Reader tự biến đổi thành một nét chữ ký nghệ thuật tinh tế nét mực xanh sang trọng, kèm nhãn bảo mật UTC xác nhận chính chủ!`;
    }
  }

  // General assistant response
  return `Chào bạn! Tôi là **Trợ lý Trí tuệ Nhân tạo Foxit AI** hoạt động dựa trên mô hình ngôn ngữ lớn Google Gemini 3.5-flash.
Tôi đã đọc và ghi nhớ toàn bộ nội dung của tài liệu **"${docTitle || "Không có tệp mở"}"** hiện hành.

Tôi có thể hỗ trợ đắc lực cho bạn trong các tác vụ:
- **Tóm tắt & Tạo bản phân tích nhanh** từng trang cụ thể hoặc toàn bộ báo cáo.
- **Tính toán, so sánh, đối chiếu số liệu tài chính** của các mảng kinh doanh.
- **Giải đáp thắc mắc, phân tích tính pháp lý** của các điều khoản hợp đồng.
- **Hướng dẫn phím tắt & Thao tác sử dụng** thanh công cụ Ribbon mới của Foxit Reader Desktop.

Mời bạn nhập câu hỏi cụ thể, tôi sẽ hồi đáp chi tiết bằng tiếng Việt ngay lập tức! 🚀`;
}

// core server endpoint for PDF chatbot using Gemini 3.5-flash
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, docContext } = req.body;
    
    const client = getGeminiClient();
    
    if (!client) {
      // Prompt warning is handled elegantly, we simulate a very good answer based on context
      const text = simulateGeminiResponse(message, docContext);
      return res.json({ text, isSimulated: true });
    }

    const docTitle = docContext ? docContext.title : "Chưa có tài liệu nào";
    const docText = docContext ? docContext.text : "Trống";

    const systemInstruction = `Bạn là Trợ lý AI tích hợp trong phần mềm Foxit Reader Windows Desktop chuyên nghiệp.
Nhiệm vụ của bạn là giải thích, tóm tắt và trả lời mọi thắc mắc của người dùng về tài liệu PDF đang được mở trong phần mềm.

Thông tin về tài liệu hiện tại đang mở:
- Tiêu đề tệp: ${docTitle}
- Nội dung văn bản khai thác từ PDF:
"""
${docText}
"""

HƯỚNG DẪN TRẢ LỜI:
- Luôn trả lời bằng tiếng Việt lịch sự, gãy gọn, tập trung và cực kỳ chuyên nghiệp.
- Nếu người dùng yêu cầu tóm tắt, hãy xây dựng một bản tóm tắt bốc cục bento rõ ràng, có tiêu điểm, bổ sung các biểu tượng (emoji) thích hợp.
- Trích dẫn chính xác các con số hoặc thuật ngữ xuất hiện trực tiếp trong văn bản tài liệu đã cung cấp phía trên để chứng minh câu trả lời.
- Tuyệt đối tự tin, không lặp lại các chi tiết không có hoặc từ chối trả lời nếu nằm ngoài tài liệu, thay vào đó hãy liên hệ suy luận chặt chẽ với văn cảnh.`;

    // Construct request properties
    // Format contents as required by GoogleGenAI generateContent
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.3,
      }
    });

    return res.json({ text: response.text || "Xin lỗi, tôi chưa giải mã được yêu cầu của bạn." });

  } catch (error: any) {
    console.error("Gemini server error:", error);
    // Graceful fallback during error or missing keys
    const fallbackText = simulateGeminiResponse(req.body.message, req.body.docContext);
    return res.json({ text: fallbackText, error: error.message, isSimulated: true });
  }
});

// simulate translation when API key is missing
function simulateTranslation(text: string, targetLanguage: string) {
  const isEnglish = targetLanguage.toLowerCase().includes("anh") || targetLanguage.toLowerCase().includes("english");
  const isJapanese = targetLanguage.toLowerCase().includes("nhật") || targetLanguage.toLowerCase().includes("japanese");
  const isChinese = targetLanguage.toLowerCase().includes("trung") || targetLanguage.toLowerCase().includes("chinese");
  const isFrench = targetLanguage.toLowerCase().includes("pháp") || targetLanguage.toLowerCase().includes("french");
  const isKorean = targetLanguage.toLowerCase().includes("hàn") || targetLanguage.toLowerCase().includes("korean");

  let header = `[Bản dịch sang ${targetLanguage}]\n\n`;

  if (isEnglish) {
    let EngText = text
      .replace(/BÁO CÁO TÀI CHÍNH QUÝ 1\/2026/g, "FINANCIAL REPORT Q1/2026")
      .replace(/Tập đoàn Cánh Chim Việt/g, "Viet Wing Group")
      .replace(/Doanh thu thuần/g, "Net Revenue")
      .replace(/Lợi nhuận sau thuế/g, "Net Profit After Tax")
      .replace(/HỢP ĐỒNG DỊCH VỤ THIẾT KẾ WEBSITE/g, "WEBSITE DESIGN SERVICE CONTRACT")
      .replace(/CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM/g, "SOCIALIST REPUBLIC OF VIETNAM")
      .replace(/Độc lập - Tự do - Hạnh phúc/g, "Independence - Freedom - Happiness")
      .replace(/đơn vị tiền tệ/g, "currency")
      .replace(/Hướng dẫn Sử dụng/g, "User Manual")
      .replace(/Bên A/g, "Party A")
      .replace(/Bên B/g, "Party B")
      .replace(/Cá nhân - Việt PDF/g, "Individual - Viet PDF")
      .replace(/ĐÃ PHÊ DUYỆT/g, "APPROVED")
      .replace(/CỰC KHẨN/g, "URGENT")
      .replace(/BẢN NHÁP/g, "DRAFT")
      .replace(/Chào mừng đến với/g, "Welcome to");
    
    if (EngText === text) {
      // General substitution
      return header + text.split('\n').map(line => {
        if (!line.trim()) return '';
        if (line.includes("Trang")) return line.replace("Trang", "Page");
        return line + " [EN]";
      }).join('\n');
    }
    return header + EngText;
  }

  if (isJapanese) {
    return header + text.split('\n').map(line => {
      if (!line.trim()) return '';
      return `🇯🇵 【翻訳】 ` + line;
    }).join('\n');
  }

  if (isKorean) {
    return header + text.split('\n').map(line => {
      if (!line.trim()) return '';
      return `🇰🇷 [번역] ` + line;
    }).join('\n');
  }

  if (isChinese) {
    return header + text.split('\n').map(line => {
      if (!line.trim()) return '';
      return `🇨🇳 [翻译] ` + line;
    }).join('\n');
  }

  if (isFrench) {
    return header + text.split('\n').map(line => {
      if (!line.trim()) return '';
      return `🇫🇷 [Traduction] ` + line;
    }).join('\n');
  }

  return header + text.split('\n').map(line => {
    if (!line.trim()) return '';
    return `🌐 [${targetLanguage}] ` + line;
  }).join('\n');
}

// Endpoint to translate document content using Gemini
app.post("/api/translate", async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;
    if (!text) {
      return res.status(400).json({ error: "No text provided for translation." });
    }

    const client = getGeminiClient();
    if (!client) {
      const translated = simulateTranslation(text, targetLanguage);
      return res.json({ text: translated, isSimulated: true });
    }

    const systemInstruction = `Bạn là một biên dịch viên dịch thuật chuyên nghiệp, giàu kinh nghiệm sang ngôn ngữ ${targetLanguage}.
Dịch chính xác toàn bộ đoạn văn bản PDF do người dùng cung cấp sau đây sang ${targetLanguage}.
YÊU CẦU QUAN TRỌNG:
- Giữ nguyên định dạng gốc tối đa (như chia dòng, dấu đầu dòng, cấu trúc danh mục).
- Sử dụng văn phong trang trọng, chuẩn mực, thích hợp cho tài liệu doanh nghiệp, hợp đồng pháp lý hoặc hướng dẫn kỹ thuật.
- Trả về bản dịch duy nhất, không thêm lời chào, giải thích hay bất cứ ghi chú cá nhân nào ngoài bản dịch.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: text,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2,
      }
    });

    return res.json({ text: response.text || "Xin lỗi, không có kết quả biên dịch nào." });

  } catch (error: any) {
    console.error("Gemini translation error:", error);
    const fallbackText = simulateTranslation(req.body.text, req.body.targetLanguage);
    return res.json({ text: fallbackText, error: error.message, isSimulated: true });
  }
});

// Serve frontend assets in production / development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
