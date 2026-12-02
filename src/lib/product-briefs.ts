type Evidence = readonly [sourceUrl: string, ...features: string[]];

// Mỗi dòng tóm tắt mô tả của nhà phát triển trên URL đi kèm.
const checkedAt = "2026-12-02";
const evidence: Readonly<Record<string, Evidence>> = {
  trackai: ["https://trackai.app/", "Nhận diện món từ ảnh và ước tính calo, đạm, chất béo, carb.", "Cho sửa thành phần hoặc khẩu phần và cập nhật kết quả ngay."],
  "nutria-9e3eaa": ["https://apps.apple.com/ca/app/calyra-ai-calorie-tracker/id6748324995", "Phân tích dinh dưỡng từ ảnh bữa ăn hoặc mã vạch sản phẩm.", "Xem thống kê cân nặng và BMI. Ứng dụng Nutria hiện có tên Calyra."],
  mahlzait: ["https://www.mahlzait.de/#features", "Ghi bữa ăn từ ảnh, văn bản hoặc mã vạch.", "Nhập công thức từ trang web và lưu lại để ghi những bữa ăn lặp lại."],
  fitcal: ["https://apps.apple.com/ca/app/fitcal-calorie-counter/id6739812257", "Ghi món ăn bằng giọng nói hoặc văn bản.", "Thêm hoặc bỏ nguyên liệu khỏi món đã quét để app tính lại calo."],
  chefgpt: ["https://apps.apple.com/us/app/chefgpt-ai-calories-tracker/id6449961549", "PantryChef gợi ý công thức dựa trên nguyên liệu đang có.", "MealPlanChef lên thực đơn tuần và tổng hợp danh sách mua sắm."],
  goldipal: ["https://apps.apple.com/us/app/goldion-ai-calorie-tracker/id6738281529", "Ghi món ăn bằng ảnh và xem ước tính calo, dinh dưỡng.", "Theo dõi bữa ăn và calo cùng bạn bè. Ứng dụng Goldi hiện có tên Goldion."],
  fpp: ["https://www.fastpassphoto.com/", "Tự chỉnh kích thước, phông và ánh sáng của ảnh hộ chiếu tải lên.", "Cung cấp file JPG độ phân giải cao và mẫu in 4×6."],
  "ai-suitup": ["https://www.aisuitup.com/", "Tạo bộ ảnh chân dung công việc từ selfie để dùng cho LinkedIn, CV hoặc hồ sơ nhóm."],
  looktara: ["https://www.looktara.com/", "Tạo ảnh chân dung cá nhân bằng AI và phối phong cách cho LinkedIn, Instagram hoặc các hồ sơ mạng xã hội khác."],
  "aiselfi-es": ["https://aiselfi.es/en", "Tạo ảnh chân dung nghề nghiệp từ các ảnh selfie do người dùng tải lên."],
  "photo-studio": ["https://photostudiogen.com/", "Thử trang phục và đổi bối cảnh trên một ảnh tải lên.", "Chuyển tư thế từ ảnh tham chiếu hoặc tạo video từ ảnh đã sinh."],
  novaheadshot: ["https://www.novaheadshot.com/", "Tạo ảnh hồ sơ từ selfie và chọn phong cách chân dung theo ngành nghề."],
  "house-goals": ["https://apps.apple.com/ca/app/ai-room-design-house-goals/id6758757448", "Tạo bản hình dung lại căn phòng hiện có để thử ý tưởng trang trí hoặc cải tạo."],
  "ai-kitchendesign": ["https://kitchendesign.io/", "Tải ảnh gian bếp để thử tủ, màu, mặt bàn và phong cách khác nhau.", "Có công cụ lập sơ đồ bếp 2D."],
  moodboardly: ["https://myroomdesigner.ai/", "Tải ảnh phòng, chọn loại phòng, phong cách và màu để tạo phương án thiết kế."],
  "instantinterior-ai": ["https://instantinteriorai.com/", "Tải ảnh không gian và chọn phong cách để tạo bản thiết kế nội thất bằng AI."],
  decoratly: ["https://www.decoratly.com/", "Tạo hình thiết kế nội thất mới từ ảnh căn phòng của người dùng."],
  "ai-interior-design-homeaura": ["https://apps.apple.com/us/app/ai-interior-design-homeaura/id6747737105", "Chọn phong cách và tạo ảnh bố trí nội thất dựa trên ảnh, mặt bằng và ánh sáng của phòng."],
  "natively-ai": ["https://heynatively.com/", "Ghi chú cuộc họp và tóm tắt nội dung.", "Đề xuất câu trả lời và câu hỏi tiếp theo trong thời gian thực."],
  aarivi: ["https://aarivi.com/", "Tìm việc theo hồ sơ và theo dõi từng đơn ứng tuyển.", "Soạn email giới thiệu hồ sơ tới nhà tuyển dụng."],
  "resumax-ai": ["https://www.resumax.ai/", "Đánh giá hồ sơ ứng tuyển và gợi ý chỉnh các mục kinh nghiệm.", "Điều chỉnh CV theo vị trí và hỗ trợ chuẩn bị phỏng vấn."],
  "rezly-ai": ["https://www.rezly.ai/", "Tạo hoặc nhập CV, chỉnh nội dung theo mẫu với hỗ trợ AI.", "Có công cụ tạo thư xin việc."],
  "resumehog-com": ["https://resumehog.com/", "Nhập CV hoặc hồ sơ LinkedIn và chỉnh CV theo mô tả công việc.", "Gợi ý vị trí tuyển dụng theo vai trò và địa điểm đã chọn."],
  "elevate-ai": ["https://www.elev-ai.com/", "Dùng một hồ sơ gốc để tạo CV và thư xin việc riêng cho từng vị trí."],
  indilingo: ["https://www.indilingo.ai/", "Chọn ngôn ngữ đang nói và ngôn ngữ muốn học.", "Bắt đầu học qua các bài luyện giao tiếp theo từng đơn vị."],
  hsklord: ["https://hsklord.com/", "Ôn từ vựng HSK theo lặp lại ngắt quãng và danh sách theo cấp.", "Tra từ điển tiếng Trung và nghe phát âm từ."],
  "gold-list": ["https://apps.apple.com/us/app/gold-list-vocabulary-builder/id6754531426", "Lưu và ôn từ vựng bằng phương pháp lặp lại ngắt quãng và chắt lọc từ chưa nhớ."],
  "language-learning-lingobot": ["https://apps.apple.com/us/app/language-learning-lingobot/id6759276996", "Luyện ngoại ngữ với gia sư AI trong ứng dụng."],
  verbpal: ["https://www.verbpal.com/", "Luyện dùng động từ và cách chia động từ qua ngữ cảnh giao tiếp."],
  brill: ["https://www.brillapp.com/", "Hiển thị từ vựng và bản dịch trên widget màn hình chính iPhone."],
  shipfast: ["https://shipfa.st/", "Cung cấp mã khởi đầu Next.js có sẵn tích hợp thanh toán Stripe và xác thực."],
  mksaas: ["https://mksaas.com/", "Cung cấp bộ khởi đầu Next.js có đăng nhập, thanh toán và đa ngôn ngữ.", "Tích hợp sẵn dashboard, blog và khu vực tài liệu."],
  "native-templates": ["https://www.native-templates.com/", "Cung cấp mẫu React Native dùng Expo và TypeScript, có luồng sử dụng, giao diện và logic cho iOS và Android."],
  supastack: ["https://www.supastack.dev/", "Cung cấp ứng dụng mẫu web, mobile và desktop trong một monorepo.", "Tích hợp xác thực dùng chung và thanh toán."],
  nativelaunch: ["https://nativelaunch.dev/", "Cung cấp app mẫu Expo và các luồng trợ lý AI.", "Cho xem trước mẫu giao diện bằng playground Expo Go."],
  launchrepo: ["https://launchrepo.dev/", "Cung cấp danh mục nền tảng launch và hướng dẫn để agent hỗ trợ gửi hồ sơ sản phẩm."],
  "chatdash-llc": ["https://chat-dash.com/", "Quản lý và cung cấp trợ lý thoại AI cho khách hàng dưới thương hiệu của agency."],
  "czat-ai": ["https://czat.ai/", "Trò chuyện với AI bằng tiếng Ba Lan và đính kèm tệp trong cuộc trò chuyện."],
  coralflavor: ["https://coralflavor.com/", "Có chế độ Burn cho cuộc trò chuyện không lưu và mục lịch sử khi người dùng bật lưu."],
  chatwith: ["https://chatwith.tools/", "Kết nối website, tài liệu và tệp làm nguồn dữ liệu của bot hỗ trợ.", "Triển khai qua widget website hoặc các kênh nhắn tin như WhatsApp và Telegram."],
  coco: ["https://textcoco.com/", "Tạo lời nhắc một lần hoặc lặp lại bằng tin nhắn trên WhatsApp và Telegram.", "Thêm và đổi lịch cuộc hẹn trong hội thoại."],
  bubblav: ["https://www.bubblav.com/", "Chatbot trả lời câu hỏi của khách trên website.", "AI Copilot soạn nháp phản hồi cho đội hỗ trợ."],
  postiz: ["https://postiz.com/", "Lên lịch đăng đa nền tảng trong một lịch và xem trước nội dung theo kênh.", "Xem số liệu theo bài và kênh khi mạng xã hội cung cấp."],
  "post-bridge": ["https://www.post-bridge.com/", "Soạn, lên lịch và đăng lên nhiều tài khoản mạng xã hội từ cùng một dashboard."],
  podawaa: ["https://www.podawaa.com/", "Lưu bản nháp và lên lịch đăng bài LinkedIn.", "Xuất dữ liệu lượt thích và bình luận của chiến dịch ra CSV."],
  liinks: ["https://www.liinks.co/", "Tạo và tuỳ chỉnh một trang link-in-bio để tập hợp liên kết và nội dung."],
  vsub: ["https://vsub.io/", "Tạo video không lộ mặt bằng AI qua các mẫu như stickman, hoạt hình và giải thích giáo dục."],
  "saikyo-llc": ["https://www.clipster.com/", "Tạo chiến dịch clipping hoặc UGC và theo dõi bài đăng do creator gửi.", "Quản lý ngân sách theo lượt xem đã xác minh."],
};

export type ProductBrief = {
  checkedAt: string;
  features: Array<{ text: string; sourceUrl: string }>;
};

export function getProductBrief(slug: string): ProductBrief | null {
  if (!Object.hasOwn(evidence, slug)) return null;
  const [sourceUrl, ...features] = evidence[slug];
  return { checkedAt, features: features.map((text) => ({ text, sourceUrl })) };
}
