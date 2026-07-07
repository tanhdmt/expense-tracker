import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { extractVoiceResponse } from "@/lib/parse-response";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
  // Verify user is authenticated
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let audioBase64: string;
  let mimeType: string;
  let categories: { id: string; name_vi: string }[];

  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File | null;
    const categoriesJson = formData.get("categories") as string | null;

    if (!audioFile || !categoriesJson) {
      return NextResponse.json(
        { error: "Thiếu audio hoặc categories" },
        { status: 400 }
      );
    }

    categories = JSON.parse(categoriesJson);
    if (!categories?.length) {
      return NextResponse.json(
        { error: "Danh sách categories trống" },
        { status: 400 }
      );
    }

    // Convert audio file to base64
    const arrayBuffer = await audioFile.arrayBuffer();
    audioBase64 = Buffer.from(arrayBuffer).toString("base64");
    mimeType = audioFile.type || "audio/webm";
  } catch {
    return NextResponse.json(
      { error: "Invalid form data" },
      { status: 400 }
    );
  }

  const now = new Date();
  const today = now.toISOString().split("T")[0];
  const currentTime = now.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const prompt = `Bạn là một trợ lý phân tích chi tiêu. Nghe đoạn audio tiếng Việt và phân tích nội dung.

BƯỚC 1: Nghe và chuyển đổi audio thành văn bản (transcript).
BƯỚC 2: Phân tích transcript và trả về JSON.

Ngày hôm nay: ${today}
Giờ hiện tại: ${currentTime}

Danh mục có sẵn:
${categories.map((c) => `- id: "${c.id}", name: "${c.name_vi}"`).join("\n")}

Quy tắc phân tích số tiền:
- "k" hoặc "ngàn" hoặc "nghìn" = x1,000 (ví dụ: "45k" = 45000)
- "triệu" = x1,000,000 (ví dụ: "2 triệu" = 2000000)
- "rưỡi" sau "triệu" = +500,000 (ví dụ: "1 triệu rưỡi" = 1500000)
- "rưỡi" sau "ngàn/k" = +500
- "chục" hoặc "chục ngàn" = x10,000 (ví dụ: "5 chục" = 50000)

Quy tắc phân tích ngày và giờ:
- "hôm nay" = ${today}
- "hôm qua" = ngày hôm qua
- "hôm kia" = 2 ngày trước
- Nếu không nói ngày → dùng hôm nay
- Phân tích giờ từ câu nói:
  - "19h", "7h tối", "19 giờ" → transaction_time: "19:00"
  - "sáng" không có giờ cụ thể → transaction_time: "08:00"
  - "trưa" → transaction_time: "12:00"
  - "chiều" → transaction_time: "15:00"
  - "tối" không có giờ cụ thể → transaction_time: "19:00"
  - "đêm" → transaction_time: "22:00"
  - Nếu không nói giờ → transaction_time: null

Quy tắc phân loại type (RẤT QUAN TRỌNG):
Type "income" khi câu nói chứa các từ/ngữ cảnh sau:
- "lương", "nhận lương", "thu nhập"
- "thưởng", "bonus", "tiền thưởng"
- "trả lại tiền", "hoàn tiền", "refund"
- "chuyển khoản đến", "nhận chuyển khoản", "được chuyển"
- "tiết kiệm", "gửi tiết kiệm", "rút tiết kiệm"
- "lãi", "lãi suất", "cổ tức"
- "bán", "bán được", "thu được"
- "cho thuê", "tiền thuê nhận"
- "nhận", "được", "ai đó trả", "ai đó gửi"
- "chứng khoán", "crypto", "bitcoin", "vàng", "đầu tư"
- Bất kỳ ngữ cảnh nào thể hiện TIỀN VÀO

Type "expense" cho tất cả các trường hợp tiền đi ra:
- Mua sắm, ăn uống, di chuyển, thanh toán, trả nợ, v.v.

Nếu không rõ ràng, dùng "expense".

Quy tắc chọn category_id (RẤT QUAN TRỌNG):
- PHẢI chọn category phù hợp nhất từ danh sách ở trên
- Với income: ưu tiên các category thu nhập/đầu tư (Tiết kiệm, Chứng khoán, Crypto, Vàng, Tiền lương, Thưởng, Lãi suất, Cho thuê, Bán hàng, Đầu tư khác)
- Với expense: chọn category chi tiêu phù hợp (Đồ ăn, Di chuyển, Mua sắm, v.v.)
- Chỉ dùng "Khác" khi KHÔNG CÓ category nào phù hợp

Quy tắc phương thức thanh toán:
- "momo", "MoMo" → payment_method: "MoMo"
- "zalopay", "ZaloPay" → payment_method: "ZaloPay"
- "grabpay", "grab" → payment_method: "GrabPay"
- "tiền mặt", "cash" → payment_method: "Tiền mặt"
- "chuyển khoản", "banking" → payment_method: "Chuyển khoản"
- "thẻ", "visa", "mastercard", "tín dụng" → payment_method: "Thẻ"
- Nếu không đề cập → payment_method: null

Quy tắc số tiền (BỔ SUNG):
- Số tiền giao dịch thường từ 1,000đ trở lên. Nếu kết quả dưới 1,000đ (ví dụ: 220), rất có thể người dùng nói "k" mà hệ thống không nhận ra — nhân với 1,000
- Ví dụ: "220" mà không có đơn vị → có thể là 220,000đ

QUY TẮC TÁCH NHIỀU GIAO DỊCH (RẤT QUAN TRỌNG):
- Nếu đoạn audio chứa NHIỀU giao dịch (phân cách bởi "+", ",", "và", "rồi", hoặc liệt kê nhiều khoản), PHẢI tách thành nhiều item riêng biệt trong mảng transactions.
- TUYỆT ĐỐI KHÔNG gộp nhiều giao dịch thành một. KHÔNG cộng dồn số tiền của các giao dịch khác nhau.
- Mỗi khoản chi/thu là MỘT item riêng, giữ NGUYÊN số tiền gốc của từng khoản.
- Ví dụ SAI (KHÔNG được làm): "ăn dimsum 200k, đổ xăng 50k" → 1 giao dịch 250,000đ.
- Ví dụ ĐÚNG: "tối qua ăn dimsum 200k lúc 20h thanh toán momo, 23h đổ xăng 50k tiền mặt" → 2 giao dịch riêng biệt:
  1. ăn dimsum 200,000đ (tối qua 20h, MoMo)
  2. đổ xăng 50,000đ (tối qua 23h, Tiền mặt)
- Ví dụ: "chiều hôm qua uống cf 45k + tối qua 19h mua thuốc 98k ck" → 2 giao dịch riêng biệt
- Ví dụ: "ăn sáng 50k, grab 30k, cà phê 25k" → 3 giao dịch riêng biệt
- Mỗi giao dịch có thể có ngày/giờ/phương thức thanh toán RIÊNG
- Luôn trả về mảng, kể cả chỉ có 1 giao dịch.

ĐỊNH DẠNG KẾT QUẢ:
Chỉ trả về JSON thuần (không markdown, không giải thích) theo đúng cấu trúc sau:
{"transcript":"<văn bản nghe được>","transactions":[{"type":"expense","amount":200000,"category_id":"<uuid>","note":"ăn dimsum","merchant":null,"payment_method":"MoMo","transaction_date":"${today}","transaction_time":"20:00"},{"type":"expense","amount":50000,"category_id":"<uuid>","note":"đổ xăng","merchant":null,"payment_method":"Tiền mặt","transaction_date":"${today}","transaction_time":"23:00"}]}

Nghe audio và phân tích. Trả về JSON.`;

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType,
          data: audioBase64,
        },
      },
    ]);

    const { transcript, transactions } = extractVoiceResponse(
      result.response.text()
    );

    return NextResponse.json({ transcript, transactions });
  } catch (e) {
    console.error("Gemini voice-parse error:", e);
    return NextResponse.json(
      { error: "Không thể phân tích. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
