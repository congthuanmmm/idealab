type SourcedFeature = string | readonly [sourceUrl: string, text: string];
type Evidence = readonly [sourceUrl: string, ...features: SourcedFeature[]];

// Mỗi dòng tóm tắt mô tả của nhà phát triển trên URL đi kèm.
const checkedAt = "2026-12-02";
const evidence: Readonly<Record<string, Evidence>> = {
  "studley": ["https://www.studley.ai/", "Chuyển PDF, bài ghi âm và ghi chú thành bộ tài liệu học.", "Tạo thẻ ghi nhớ, câu hỏi luyện tập và theo dõi tiến độ ôn thi."],
  "focumon": ["https://www.focumon.com/about", "Bắt đầu phiên tập trung và nghỉ giải lao linh hoạt.", "Tích lũy phần thưởng và kinh nghiệm để thu thập, nâng cấp nhân vật."],
  "t3-chat": ["https://t3.chat/faq", "Trò chuyện với các mô hình AI khác nhau trong cùng giao diện.", "Quản lý hạn mức sử dụng và dùng khóa API riêng khi cần."],
  "kuse": ["https://www.kuse.ai/", "Gom tài liệu và ghi chú trên bảng làm việc AI.", "Dùng nguồn trong dự án để tạo báo cáo, tài liệu và bản trình bày."],
  "storyshort": ["https://storyshort.ai/about", "Tạo video ngắn hoàn chỉnh từ ý tưởng.", "Lên lịch để vận hành kênh video ngắn với các mẫu nội dung."],
  "laper": ["https://laper.ai/our-story", "Soạn kịch bản với định dạng cảnh và lời thoại.", "Quản lý nội dung theo nhân vật, địa điểm và sử dụng AI trong bản thảo."],

  "autoshorts": ["https://www.producthunt.com/products/autoshorts-ai", "Sinh video riêng từ chủ đề hoặc mô tả đã chọn.", "Hẹn lịch và đăng video lên tài khoản mạng xã hội kết nối."],
  "superx": ["https://www.producthunt.com/products/superx?launch=superx", "Soạn và xếp lịch bài viết cho X.", "Tìm cảm hứng theo nội dung thịnh hành và theo dõi phân tích."],
  "raphael-ai": ["https://raphael.app/about", "Nhập mô tả để sinh hình ảnh từ các mô hình AI.", "Chọn mô hình và dùng credit để truy cập các tùy chọn cao cấp."],
  "cap": ["https://cap.so/blog/cap-public-beta-launch", "Ghi màn hình, webcam và mic ngay từ trình duyệt.", "Tạo link chia sẻ và nhận bình luận hoặc phản ứng của người xem."],
  "unicorn-studio": ["https://www.unicorn.studio/", "Thiết kế đồ họa chuyển động và hiệu ứng tương tác trực quan.", "Xuất cảnh đồ họa để nhúng vào website hoặc làm nội dung hình ảnh."],

  "openalternative": [
    "https://openalternative.co/",
    "Tìm công cụ mã nguồn mở thay thế phần mềm quen thuộc.",
    "Duyệt theo danh mục và xác minh thông tin của công cụ.",
  ],
  "bentopdf": [
    "https://www.producthunt.com/products/bentopdf",
    "Ghép, tách và chú thích tài liệu PDF.",
    "Xử lý tệp ngay trên thiết bị, không cần tải lên máy chủ.",
  ],
  "trupeer": [
    "https://www.producthunt.com/products/trupeer?launch=1025617",
    "Tạo video giới thiệu sản phẩm từ bản ghi màn hình.",
    "Chuyển lời nói và thao tác thành tài liệu hướng dẫn.",
  ],
  "react-bits": [
    "https://dev.to/davidhaz/introducing-react-bits-a-library-of-beautifully-animated-react-ui-components-kcm",
    "Xem trước các thành phần React có hiệu ứng chuyển động.",
    "Tùy chỉnh thuộc tính và sao chép mã thành phần vào dự án.",
  ],
  "outrank": [
    "https://www.outrank.so/about",
    "Tìm từ khóa và tạo lịch nội dung theo chủ đề.",
    "Soạn bài SEO và kết nối CMS để đưa nội dung lên blog.",
  ],

  youform: [
    "https://youform.com/",
    "Tạo form từng câu, cho nhúng lên website hoặc chia sẻ qua liên kết.",
    "Đặt điều kiện để dẫn người điền tới câu hỏi phù hợp với lựa chọn trước đó.",
  ],
  "napkin-ai": [
    "https://www.napkin.ai/",
    "Chuyển một đoạn văn thành biểu đồ hoặc hình minh họa để chọn và chỉnh sửa.",
    "Xuất hình ra định dạng phù hợp để dùng trong slide hoặc tài liệu.",
  ],
  wanderboat: [
    "https://www.prnewswire.com/news-releases/wanderboat-launches-the-ultimate-ai-travel-companion-302216693.html",
    "Tìm nhà hàng, điểm tham quan và sự kiện theo sở thích và điểm đến.",
    "Lên lịch trình cá nhân dựa trên những gợi ý tìm được.",
  ],
  shadcnblocks: [
    "https://www.shadcnblocks.com/",
    ["https://www.producthunt.com/products/shadcnblocks-2", "Xem và chọn các khối giao diện đáp ứng cho React, Tailwind và shadcn/ui."],
    ["https://www.producthunt.com/products/shadcnblocks-2", "Sao chép mã hoặc cài khối qua shadcn CLI để dùng trong dự án."],
  ],
  datafast: [
    "https://datafa.st/",
    "Theo dõi lượt truy cập và so sánh các kênh mang khách đến website.",
    ["https://datafa.st/changelog", "Liên kết dữ liệu thanh toán để xem doanh thu và tỷ lệ chuyển đổi theo nguồn."],
  ],
  dzine: [
    "https://www.dzine.ai/tools/generative-fill/",
    "Khoanh vùng một phần của ảnh rồi mô tả chi tiết muốn thêm hoặc thay thế.",
    ["https://www.dzine.ai/tools/combine-images-with-ai/", "Ghép các ảnh tham chiếu thành một bố cục mới."],
  ],
  "humanize-ai-text": [
    "https://humanizeaitext.ai/",
    "Dán văn bản và tạo bản viết lại với giọng văn tự nhiên hơn.",
    "Cho phép chọn thiết lập viết lại để phù hợp với ngữ cảnh của văn bản.",
  ],
  "poppy-ai": [
    "https://getpoppy.ai/",
    "Gom video, tài liệu và ghi chú tham chiếu vào một bảng trực quan.",
    "Dùng AI để viết nội dung và kịch bản dựa trên tài liệu trong bảng.",
  ],
  arcads: [
    "https://www.arcads.ai/",
    "Tạo quảng cáo theo phong cách UGC với diễn viên AI đọc kịch bản.",
    "Tạo nhiều biến thể để thử các cách mở đầu và thông điệp quảng cáo.",
  ],
  topview: [
    "https://www.topview.ai/",
    "Tạo video quảng cáo từ ảnh hoặc link sản phẩm.",
    "Dùng avatar AI để trình bày và giới thiệu sản phẩm.",
  ],
  joggai: [
    "https://www.jogg.ai/",
    "Tạo video từ link sản phẩm và tài nguyên hình ảnh.",
    "Dùng avatar AI và giọng đọc để trình bày nội dung theo kịch bản.",
  ],
  "vid-ai": [
    "https://vid.ai/",
    ["https://vid.ai/", "Từ ý tưởng hoặc kịch bản đến video có hình minh họa và giọng đọc."],
    ["https://vid.ai/changelog", "Chỉnh từng cảnh trong trình biên tập và tạo phụ đề cho video ngắn."],
  ],
  crayo: [
    "https://crayo.ai/",
    "Tạo kịch bản và giọng đọc cho video ngắn.",
    "Thêm phụ đề tự động và chọn video nền trước khi xuất.",
  ],
  mindtrip: [
    "https://mindtrip.ai/press/ai-powered-trip-planner-mindtrip-officially-launches-2024-05-01",
    "Gợi ý lịch trình và điểm đến theo sở thích của khách du lịch.",
    "Hiển thị địa điểm trên bản đồ cùng thông tin để lên kế hoạch chuyến đi.",
  ],
  trackai: [
    "https://trackai.app/",
    "Phân tích ảnh bữa ăn — Chụp món ăn để nhận diện thành phần và xem ước tính calo, đạm, chất béo và carb.",
    "Sửa kết quả nhận diện — Đổi thành phần hoặc khẩu phần của món để app tính lại lượng dinh dưỡng.",
  ],
  "nutria-9e3eaa": [
    "https://apps.apple.com/ca/app/calyra-ai-calorie-tracker/id6748324995",
    "Phân tích dinh dưỡng từ ảnh bữa ăn hoặc mã vạch sản phẩm.",
    "Xem thống kê cân nặng và BMI. Ứng dụng Nutria hiện có tên Calyra.",
    "Nhật ký vận động — Ghi hoạt động thể chất cùng với dữ liệu bữa ăn để theo dõi tiến độ theo ngày.",
    "Theo dõi vi chất — Xem lượng vi chất từ thức ăn bên cạnh thống kê cân nặng và BMI.",
  ],
  mahlzait: [
    "https://www.mahlzait.de/#features",
    "Ghi bữa ăn từ ảnh, văn bản hoặc mã vạch.",
    "Nhập công thức từ trang web và lưu lại để ghi những bữa ăn lặp lại.",
    "Tra cứu giá trị dinh dưỡng — Khi dữ liệu của một món chưa rõ, app tra cứu trên web và hiển thị nguồn cho mục đã ghi.",
    "Gợi ý bữa ăn — Dùng AI để đề xuất món, ngoài luồng nhập bữa ăn bằng ảnh, văn bản và mã vạch.",
  ],
  fitcal: [
    "https://apps.apple.com/ca/app/fitcal-calorie-counter/id6739812257",
    "Ghi món ăn bằng giọng nói hoặc văn bản.",
    "Thêm hoặc bỏ nguyên liệu khỏi món đã quét để app tính lại calo.",
    "Mục tiêu calo và macro — Đặt mục tiêu theo cơ thể, thói quen và mục đích như tăng cơ hoặc giảm cân. Nhật ký hiển thị phần còn lại trong ngày.",
    "Tra thực phẩm đóng gói — Quét mã vạch hoặc tìm trong cơ sở dữ liệu, rồi chỉnh lượng ăn trước khi lưu.",
  ],
  chefgpt: [
    "https://apps.apple.com/us/app/chefgpt-ai-calories-tracker/id6449961549",
    "PantryChef gợi ý công thức dựa trên nguyên liệu đang có.",
    "MealPlanChef lên thực đơn tuần và tổng hợp danh sách mua sắm.",
    "MasterChef — Tìm món theo sở thích ăn uống rồi đổi nguyên liệu, khẩu phần và cách nấu.",
    "MacrosChef — Nhập mục tiêu đạm, carb và chất béo để tạo công thức theo các chỉ số đó.",
    "Nhật ký calo — Chụp món đã ăn để xem thành phần dinh dưỡng và ghi vào tổng calo trong ngày.",
  ],
  goldipal: [
    "https://apps.apple.com/us/app/goldion-ai-calorie-tracker/id6738281529",
    "Ghi món ăn bằng ảnh và xem ước tính calo, dinh dưỡng.",
    "Theo dõi bữa ăn và calo cùng bạn bè. Ứng dụng Goldi hiện có tên Goldion.",
    "Theo dõi vi chất — Xem vi chất, đường và natri bên cạnh calo và các nhóm chất chính.",
  ],
  fpp: [
    "https://www.fastpassphoto.com/",
    "Tự chỉnh kích thước, phông và ánh sáng của ảnh hộ chiếu tải lên.",
    "Cung cấp file JPG độ phân giải cao và mẫu in 4×6.",
    "Kiểm tra trước khi xuất — Hệ thống kiểm tra ảnh đầu vào theo yêu cầu ảnh hộ chiếu Mỹ trước khi tạo file.",
    "Nhận ảnh in — Có thể đặt giao ảnh giấy, ngoài lựa chọn tải bản JPG hoặc mẫu tự in.",
  ],
  "ai-suitup": [
    "https://www.aisuitup.com/",
    "Tạo bộ ảnh chân dung công việc từ selfie để dùng cho LinkedIn, CV hoặc hồ sơ nhóm.",
    "Bộ ảnh nhiều biến thể — Tạo các phiên bản khác nhau về trang phục, biểu cảm và phông để chọn ảnh dùng cho CV, LinkedIn hoặc hồ sơ đội ngũ.",
  ],
  looktara: [
    "https://www.looktara.com/",
    "Tạo ảnh chân dung cá nhân bằng AI và phối phong cách cho LinkedIn, Instagram hoặc các hồ sơ mạng xã hội khác.",
    "Ảnh cho từng kênh — Tạo các phiên bản phong cách khác nhau để dùng cho hồ sơ nghề nghiệp và tài khoản mạng xã hội.",
  ],
  "aiselfi-es": [
    "https://aiselfi.es/en",
    "Tạo ảnh chân dung nghề nghiệp từ các ảnh selfie do người dùng tải lên.",
    "Xuất bộ chân dung — Nhận bộ ảnh đã tạo từ selfie để chọn ảnh cho LinkedIn, CV hoặc hồ sơ thương hiệu cá nhân.",
  ],
  "photo-studio": [
    "https://photostudiogen.com/",
    "Thử đồ ảo — Tải ảnh trang phục để xem nó trông thế nào trên người trong ảnh.",
    "Đổi cảnh — Giữ chủ thể, chuyển ảnh sang bối cảnh khác như studio hoặc ngoài trời.",
    "Chuyển tư thế — Dùng ảnh mẫu làm tham chiếu để dựng tư thế hoặc góc chụp mới.",
    "Ảnh thành video — Chuyển ảnh đã tạo thành clip bằng công cụ Image to Video.",
  ],
  novaheadshot: [
    "https://www.novaheadshot.com/",
    "Tạo ảnh hồ sơ từ selfie và chọn phong cách chân dung theo ngành nghề.",
    "Ảnh theo nhu cầu nghề nghiệp — Tạo chân dung để dùng cho hồ sơ cá nhân, LinkedIn và trang giới thiệu công ty.",
  ],
  "house-goals": [
    "https://apps.apple.com/ca/app/ai-room-design-house-goals/id6758757448",
    "Tạo bản hình dung lại căn phòng hiện có để thử ý tưởng trang trí hoặc cải tạo.",
    "Thử bố trí và phối màu — Xem phương án thay đồ nội thất, bố cục hoặc bảng màu trên ảnh căn phòng trước khi sửa thật.",
    "Gợi ý theo loại phòng — Xem ý tưởng riêng cho các không gian như phòng khách, bếp, phòng ngủ và phòng làm việc.",
  ],
  "ai-kitchendesign": [
    "https://kitchendesign.io/",
    "Tải ảnh gian bếp để thử tủ, màu, mặt bàn và phong cách khác nhau.",
    "Có công cụ lập sơ đồ bếp 2D.",
    "Thử vật liệu — Dùng ảnh bếp để xem trước các phương án thay tủ và mặt bàn theo màu hoặc phong cách đã chọn.",
  ],
  moodboardly: [
    "https://myroomdesigner.ai/",
    "Tải ảnh phòng, chọn loại phòng, phong cách và màu để tạo phương án thiết kế.",
    "Thiết lập phương án — Chọn loại phòng, phong cách và bảng màu trước khi tạo hình thiết kế từ ảnh gốc.",
  ],
  "instantinterior-ai": [
    "https://instantinteriorai.com/",
    "Tải ảnh không gian và chọn phong cách để tạo bản thiết kế nội thất bằng AI.",
    "Xuất thiết kế 4K — Tải ảnh thiết kế ở độ phân giải tối đa 4K theo thông tin nhà phát triển.",
    "Dàn dựng nội thất ảo — Có luồng riêng cho ảnh bất động sản cần dựng nội thất để minh họa.",
  ],
  decoratly: [
    "https://www.decoratly.com/",
    "Tạo hình thiết kế nội thất mới từ ảnh căn phòng của người dùng.",
    "Thay nội thất theo phong cách — Đổi đồ đạc, màu và vật liệu trên ảnh trong khi giữ vị trí tường và cửa sổ.",
    "So sánh nhiều phương án — Tạo sáu kiểu nội thất trong một lượt để chọn cách phối phù hợp.",
  ],
  "ai-interior-design-homeaura": [
    "https://apps.apple.com/us/app/ai-interior-design-homeaura/id6747737105",
    "Chọn phong cách và tạo ảnh bố trí nội thất dựa trên ảnh, mặt bằng và ánh sáng của phòng.",
    "Thư viện phong cách — Chọn trong hơn 40 kiểu thiết kế, gồm tối giản, ven biển và công nghiệp.",
  ],
  "natively-ai": [
    "https://heynatively.com/",
    "Ghi chú cuộc họp và tóm tắt nội dung.",
    "Đề xuất câu trả lời và câu hỏi tiếp theo trong thời gian thực.",
    "Hỏi trong cuộc họp — Yêu cầu trợ lý giải thích hoặc tóm tắt ngay khi cuộc họp đang diễn ra.",
  ],
  aarivi: [
    "https://aarivi.com/",
    "Tìm việc theo hồ sơ và theo dõi từng đơn ứng tuyển.",
    "Soạn email giới thiệu hồ sơ tới nhà tuyển dụng.",
    "Quản lý hồ sơ ứng tuyển — Tìm việc theo hồ sơ, theo dõi các đơn đã gửi và soạn email tiếp cận nhà tuyển dụng.",
  ],
  "resumax-ai": [
    "https://www.resumax.ai/",
    "Đánh giá hồ sơ ứng tuyển và gợi ý chỉnh các mục kinh nghiệm.",
    "Điều chỉnh CV theo vị trí và hỗ trợ chuẩn bị phỏng vấn.",
    "Tìm việc ngành công nghệ — Gợi ý vai trò công nghệ phù hợp và dùng tin tuyển dụng để điều chỉnh CV, chuẩn bị phỏng vấn.",
  ],
  "rezly-ai": [
    "https://www.rezly.ai/",
    "Tạo hoặc nhập CV, chỉnh nội dung theo mẫu với hỗ trợ AI.",
    "Có công cụ tạo thư xin việc.",
    "Thư viện mẫu và ví dụ — Chọn mẫu bố cục rồi tham khảo CV theo chức danh hoặc ngành trước khi tùy chỉnh.",
  ],
  "resumehog-com": [
    "https://resumehog.com/",
    "Nhập CV hoặc hồ sơ LinkedIn và chỉnh CV theo mô tả công việc.",
    "Gợi ý vị trí tuyển dụng theo vai trò và địa điểm đã chọn.",
    "Chỉnh CV bằng câu lệnh — Sau khi tạo bản CV theo tin tuyển dụng, nhập yêu cầu thay đổi trực tiếp bằng văn bản.",
  ],
  "elevate-ai": [
    "https://www.elev-ai.com/",
    "Dùng một hồ sơ gốc để tạo CV và thư xin việc riêng cho từng vị trí.",
    "Xuất hồ sơ — Tải CV dưới dạng PDF hoặc Word theo gói đang dùng.",
    "Chuẩn bị phỏng vấn — Có công cụ luyện phỏng vấn theo vị trí trong các gói trả phí.",
  ],
  indilingo: [
    "https://www.indilingo.ai/",
    "Chọn ngôn ngữ đang nói và ngôn ngữ muốn học.",
    "Bắt đầu học qua các bài luyện giao tiếp theo từng đơn vị.",
    "Luyện nói có phản hồi — Trả lời thành tiếng khi gia sư đưa câu hỏi hoặc mẫu câu.",
    "Học hệ chữ — Xem từng ký tự và cách đọc trước khi đưa từ vào bài hội thoại.",
  ],
  hsklord: [
    "https://hsklord.com/",
    "Ôn từ vựng HSK theo lặp lại ngắt quãng và danh sách theo cấp.",
    "Tra từ điển tiếng Trung và nghe phát âm từ.",
    "Lịch ôn tự điều chỉnh — Chấm mức nhớ sau mỗi thẻ để thay đổi thời điểm từ đó xuất hiện lại.",
  ],
  "gold-list": [
    "https://apps.apple.com/us/app/gold-list-vocabulary-builder/id6754531426",
    "Lưu và ôn từ vựng bằng phương pháp lặp lại ngắt quãng và chắt lọc từ chưa nhớ.",
    "Chắt lọc danh sách — Sau thời gian nghỉ giữa hai vòng ôn, giữ các từ chưa nhớ trong danh sách ngắn hơn.",
  ],
  "language-learning-lingobot": [
    "https://apps.apple.com/us/app/language-learning-lingobot/id6759276996",
    "Hội thoại có phản hồi — Luyện nói hoặc viết với AI bằng ngôn ngữ đang học và nhận góp ý về diễn đạt, phát âm.",
    "Luyện từ vựng — Mở rộng vốn từ qua bài tập tương tác.",
    "Theo dõi quá trình học — Xem tiến độ các hoạt động nói, đọc và viết.",
  ],
  verbpal: [
    "https://www.verbpal.com/",
    "Luyện dùng động từ và cách chia động từ qua ngữ cảnh giao tiếp.",
    "Ôn cách quãng — Thuật toán SM-2 đặt lịch ôn cho động từ đã luyện, dựa trên khả năng nhớ.",
    "Theo dõi tiến độ — Xem các mốc đã đạt trong quá trình luyện tập.",
  ],
  brill: [
    "https://www.brillapp.com/",
    "Hiển thị từ vựng và bản dịch trên widget màn hình chính iPhone.",
    "Nghĩa trên widget — Xem từ gốc và bản dịch ngay trên màn hình chính iPhone, cùng với ví dụ từ vựng theo ngôn ngữ đang học.",
  ],
  shipfast: [
    "https://shipfa.st/",
    "Cung cấp mã khởi đầu Next.js có sẵn tích hợp thanh toán Stripe và xác thực.",
    "Email giao dịch — Có cấu hình gửi email và hướng dẫn thiết lập DNS.",
    "SEO trong mã mẫu — Đi kèm thẻ SEO cho trang Next.js để dùng khi xây landing page.",
  ],
  mksaas: [
    "https://mksaas.com/",
    "Cung cấp bộ khởi đầu Next.js có đăng nhập, thanh toán và đa ngôn ngữ.",
    "Tích hợp sẵn dashboard, blog và khu vực tài liệu.",
    "Quản trị và nội dung — Có dashboard, blog, tài liệu và thành phần đăng ký newsletter sẵn trong bộ khởi tạo.",
  ],
  "native-templates": [
    "https://www.native-templates.com/",
    "Cung cấp mẫu React Native dùng Expo và TypeScript, có luồng sử dụng, giao diện và logic cho iOS và Android.",
    "Mẫu theo nghiệp vụ — Có các mẫu đặt chỗ, học trực tuyến và cửa hàng, với điều hướng và giao diện dựng sẵn.",
  ],
  supastack: [
    "https://www.supastack.dev/",
    "Cung cấp ứng dụng mẫu web, mobile và desktop trong một monorepo.",
    "Tích hợp xác thực dùng chung và thanh toán.",
    "Một repo cho nhiều nền tảng — Đi kèm mẫu Expo cho mobile và Tauri cho desktop bên cạnh phần web.",
    "Công cụ cho coding agent — Có cấu hình MCP để agent làm việc với mã nguồn.",
  ],
  nativelaunch: [
    "https://nativelaunch.dev/",
    "Cung cấp app mẫu Expo và các luồng trợ lý AI.",
    "Cho xem trước mẫu giao diện bằng playground Expo Go.",
    "Xác thực và thu phí — Mẫu Expo có sẵn luồng tài khoản, phần thiết lập lưu trữ và tích hợp thanh toán.",
  ],
  launchrepo: [
    "https://launchrepo.dev/",
    "Cung cấp danh mục nền tảng launch và hướng dẫn để agent hỗ trợ gửi hồ sơ sản phẩm.",
    "Danh bạ có hướng dẫn riêng — Mỗi nền tảng có playbook để agent biết thông tin cần chuẩn bị và các bước gửi hồ sơ qua trình duyệt.",
  ],
  "chatdash-llc": [
    "https://chat-dash.com/",
    ["https://help.chat-dash.com/en/help/articles/1385792-client-dashboard-overview", "Cổng riêng cho khách hàng — Agency thiết lập menu và trang theo từng khách, rồi cấp quyền cho họ dùng các phần phù hợp."],
    ["https://help.chat-dash.com/en/help/articles/1385792-client-dashboard-overview", "Lịch sử hội thoại — Xem, tìm kiếm và lọc hội thoại của trợ lý. Dùng thẻ chủ đề để nhóm các cuộc trao đổi cùng loại."],
    ["https://help.chat-dash.com/en/help/articles/1385792-client-dashboard-overview", "Số liệu và báo cáo — Xem hiệu suất của trợ lý, chọn dữ liệu cần đo và tạo biểu đồ với bộ lọc tùy chỉnh."],
    ["https://help.chat-dash.com/en/help/articles/1385792-client-dashboard-overview", "Kho tri thức — Khách được phép có thể xem và quản lý nguồn dữ liệu trợ lý sử dụng. Tài liệu ghi rõ mục này không hỗ trợ n8n."],
    ["https://help.chat-dash.com/en/help/articles/1385792-client-dashboard-overview", "Cài đặt trợ lý OpenAI — Chỉnh cấu hình Assistant, trò chuyện thử trong dashboard và xem lại lịch sử chat."],
    ["https://help.chat-dash.com/en/help/articles/1385792-client-dashboard-overview", "Chiến dịch gọi ra — Với Retell hoặc Vapi, nhập và phân nhóm liên hệ, đặt lịch gọi hàng loạt, chỉnh nhịp gọi và xem tiến độ."],
    ["https://help.chat-dash.com/en/help/articles/1385792-client-dashboard-overview", "Số điện thoại gọi ra — Cấp và quản lý số riêng dùng làm số hiển thị cho các cuộc gọi của trợ lý Retell hoặc Vapi."],
  ],
  "czat-ai": [
    "https://czat.ai/",
    "Trò chuyện với AI bằng tiếng Ba Lan và đính kèm tệp trong cuộc trò chuyện.",
    "Trợ lý theo chủ đề — Chọn phiên trò chuyện dành cho các chủ đề như học tập, tâm lý hoặc tra cứu pháp luật.",
    "Đính kèm ảnh và tài liệu — Gửi tệp cùng câu hỏi trực tiếp trong hộp chat tiếng Ba Lan.",
  ],
  coralflavor: [
    "https://coralflavor.com/",
    "Có chế độ Burn cho cuộc trò chuyện không lưu và mục lịch sử khi người dùng bật lưu.",
    "Tìm trên web — Tra cứu thông tin trực tuyến từ giao diện chat.",
    "Tạo ảnh — Mở công cụ tạo ảnh bằng nút riêng trong giao diện trò chuyện.",
  ],
  chatwith: [
    "https://chatwith.tools/",
    "Kết nối website, tài liệu và tệp làm nguồn dữ liệu của bot hỗ trợ.",
    "Triển khai qua widget website hoặc các kênh nhắn tin như WhatsApp và Telegram.",
    "Tác vụ theo hệ thống kết nối — Bot có thể tìm sản phẩm hoặc tra tình trạng đơn hàng khi đã được nối với dữ liệu của cửa hàng.",
  ],
  coco: [
    "https://textcoco.com/",
    "Tạo lời nhắc một lần hoặc lặp lại bằng tin nhắn trên WhatsApp và Telegram.",
    "Thêm và đổi lịch cuộc hẹn trong hội thoại.",
    "Cuộc họp định kỳ — Tạo lịch theo chu kỳ và hủy một buổi riêng lẻ bằng tin nhắn.",
    "Mời người tham dự — Gửi địa chỉ email trong hội thoại để thêm khách vào lịch.",
    "Danh sách mua sắm — Tạo, thêm mục và xem lại danh sách qua tin nhắn.",
  ],
  bubblav: [
    "https://www.bubblav.com/",
    "Chatbot trả lời câu hỏi của khách trên website.",
    "AI Copilot soạn nháp phản hồi cho đội hỗ trợ.",
    "Trình dựng luồng — Dùng canvas trực quan để thiết kế các bước hội thoại cho chatbot.",
    "Tra đơn và hóa đơn — Bot lấy thông tin đơn hàng hoặc thanh toán sau khi kết nối hệ thống của cửa hàng.",
    "Tạo ticket — Mở yêu cầu hỗ trợ từ cuộc trò chuyện để đội ngũ xử lý.",
  ],
  postiz: [
    "https://postiz.com/",
    "Lên lịch đăng đa nền tảng trong một lịch và xem trước nội dung theo kênh.",
    "Xem số liệu theo bài và kênh khi mạng xã hội cung cấp.",
    ["https://postiz.com/privacy-policy", "Thư viện media — Tải và quản lý ảnh, video để dùng lại khi soạn nội dung."],
    ["https://postiz.com/privacy-policy", "Cộng tác theo workspace — Quản lý thành viên và nội dung trong không gian làm việc chung."],
  ],
  "post-bridge": [
    "https://www.post-bridge.com/",
    "Soạn, lên lịch và đăng lên nhiều tài khoản mạng xã hội từ cùng một dashboard.",
    "Xếp lịch theo kênh — Đưa bài vào hàng đợi theo thời gian đã chọn và sửa phiên bản nội dung riêng trước khi lên từng nền tảng.",
  ],
  podawaa: [
    "https://www.podawaa.com/",
    "Lưu bản nháp và lên lịch đăng bài LinkedIn.",
    "Xuất dữ liệu lượt thích và bình luận của chiến dịch ra CSV.",
  ],
  liinks: [
    "https://www.liinks.co/",
    "Tạo và tuỳ chỉnh một trang link-in-bio để tập hợp liên kết và nội dung.",
    "Điều hướng bằng tab — Chia nội dung thành các tab để khách tìm nhanh nhóm liên kết cần xem.",
    "Phân tích — Theo dõi hiệu suất của trang và của từng khối nội dung.",
    "Mã QR — Tạo mã dẫn về trang link-in-bio để dùng trên tài liệu hoặc hình ảnh.",
    "Tên miền riêng — Gắn domain của bạn vào hồ sơ với gói Pro.",
  ],
  vsub: [
    "https://vsub.io/",
    "Tạo video không lộ mặt bằng AI qua các mẫu như stickman, hoạt hình và giải thích giáo dục.",
    "Mẫu video theo thể loại — Chọn bộ mẫu dựng sẵn như stickman, hoạt hình 3D, mô hình giấy hoặc video giải thích.",
  ],
  "saikyo-llc": [
    "https://www.clipster.com/",
    ["https://www.clipster.com/", "Tạo chiến dịch — Chọn dạng clipping, nhạc hoặc UGC. Nhãn hàng nhập brief, ngân sách và đơn giá để creator biết cần làm nội dung gì và cách tính tiền."],
    ["https://app.clipster.com/help-centre/campaigns-and-rules/how-do-campaigns-work", "Quy định theo chiến dịch — Brief có thể quy định nền tảng đăng, lượt xem tối thiểu, giới hạn bài nộp và mức chi tối đa cho một bài hoặc một creator."],
    ["https://www.clipster.com/help-centre/getting-started/how-does-clipster-work", "Nộp và duyệt video — Creator liên kết tài khoản mạng xã hội, đăng video rồi gửi URL. Creator có thể xem lý do khi bài bị từ chối."],
    ["https://www.clipster.com/", "Đo và xác minh lượt xem — Clipster kiểm tra bài lúc nộp và trong lúc chiến dịch chạy. Số lượt xem hợp lệ dùng để tính chi phí theo quy tắc chiến dịch."],
    ["https://www.clipster.com/", "Báo cáo chiến dịch — Dashboard tổng hợp số bài và lượt xem. Với chiến dịch âm nhạc, nhãn hàng có thể theo dõi lượt dùng âm thanh TikTok và lượt nghe Spotify."],
    ["https://www.clipster.com/help-centre/getting-started/how-does-clipster-work", "Thanh toán creator — Thu nhập từ bài đã duyệt vào số dư Clipster sau khi chiến dịch kết thúc. Creator có thể rút tiền khi đạt ngưỡng."],
  ],
  "rank-prompt": [
    "https://rankprompt.com/platform/",
    "Theo dõi câu hỏi — Chạy bộ câu hỏi của khách trên nhiều công cụ AI và xem thương hiệu xuất hiện ở đâu.",
    "So sánh đối thủ — Đối chiếu tần suất được nhắc và vị trí theo công cụ.",
    "Phân tích nguồn — Xem trang nào được trích dẫn và dùng dữ liệu đó để ưu tiên nội dung.",
  ],
  "era-ai": [
    "https://app.tryera.ai/docs",
    "Đo theo lịch — Chạy câu hỏi qua nhiều công cụ AI và tổng hợp độ hiện diện, vị trí, sắc thái và nguồn trích dẫn.",
    "So sánh đối thủ — Tra tỷ lệ xuất hiện và các câu trả lời đứng sau chỉ số.",
    "Truy cập dữ liệu — Đọc kết quả theo thương hiệu, câu hỏi và nguồn trích dẫn qua API.",
  ],
  "promptmonitor-ai-visibility-geo-tracker": [
    "https://help.promptmonitor.io/en/articles/6344845-how-to-get-started-with-promptmonitor",
    "Theo dõi câu hỏi — Chọn câu hỏi, tên thương hiệu và biến thể để phát hiện lượt nhắc.",
    "Xem câu trả lời và nguồn — Kiểm tra kết quả theo câu hỏi, các đối thủ được nhắc và trang AI dẫn nguồn.",
    "Đề xuất việc cần làm — Xem danh sách cải thiện có thứ tự ưu tiên theo tuần.",
  ],
  "getmentioned": [
    "https://www.getmentioned.co/",
    "So sánh theo chủ đề — Xem câu hỏi và chủ đề nào tạo ra lượt nhắc cho từng thương hiệu.",
    "Kiểm tra nguồn — Xem URL mà AI trích dẫn, công cụ AI nào dẫn chúng và thay đổi theo thời gian.",
    "Phân tích khoảng trống — Tìm nội dung hoặc nguồn xuất hiện ở câu trả lời của đối thủ.",
  ],
  "airanq": [
    "https://www.airanq.com/",
    "Quét theo lịch — Chạy bộ câu hỏi trên nhiều mô hình, phát hiện tên thương hiệu và liên kết được dẫn.",
    "Đọc báo cáo — Xem điểm theo tuần, câu trả lời gốc và thương hiệu cạnh tranh.",
    "Ưu tiên cải thiện — Phân loại khoảng trống theo phạm vi nội dung, chất lượng hoặc độ uy tín.",
  ],
  "showyourbrand": [
    "https://showyourbrand.app/",
    "Theo dõi hằng tuần — Kiểm tra thương hiệu xuất hiện trong câu trả lời của ChatGPT, Claude, Perplexity và Gemini.",
    "Kiểm tra trích dẫn — Xem thương hiệu có được dẫn nguồn và nhận gợi ý cải thiện độ hiện diện.",
  ],
  "geosports": [
    "https://apps.apple.com/us/app/geogames-daily-challenges/id6783482745",
    "Đố vui hàng ngày — Đọc câu hỏi, thả ghim trên bản đồ và nhận điểm theo độ gần đáp án.",
    "Chia sẻ kết quả — So sánh điểm với bạn bè. App GeoGames bao gồm GeoSports, GeoHistory và GeoFooty; chỉ số cửa hàng là của toàn app.",
  ],
  "sheets-resume": [
    "https://sheetsresume.com/",
    "Tạo CV — Dùng bộ mẫu và AI để soạn hồ sơ dựa trên kinh nghiệm ứng viên.",
    "Thư xin việc và phỏng vấn — Dùng công cụ tạo cover letter và luyện phỏng vấn theo CV.",
  ],
  "llm-gateway": [
    "https://llmgateway.io/",
    "API thống nhất — Chuyển yêu cầu qua nhiều nhà cung cấp mô hình từ cùng giao diện tương thích.",
    "Theo dõi chi phí — Xem số token và chi phí từng yêu cầu, quản lý khóa theo dự án.",
  ],
  "voicenotes": [
    "https://voicenotes.com/",
    "Ghi và chuyển âm thanh thành chữ — Lưu ghi âm, nội dung chuyển chữ và các ý chính cùng nhau.",
    "Hỏi AI — Tìm lại chi tiết trong ghi chú hoặc chuyển chúng thành bản tóm tắt.",
  ],
  "flora-ai": [
    "https://flora.ai/",
    "Canvas theo nút — Nối các bước tạo tư liệu và tạo biến thể trên cùng một không gian.",
    "Workflow sáng tạo — Dùng nhiều mô hình tạo ảnh và video, tổ chức lại các bước tạo nội dung.",
  ],
};

export type ProductBrief = {
  checkedAt: string;
  features: Array<{ text: string; sourceUrl: string }>;
};

export function getProductBrief(slug: string): ProductBrief | null {
  if (!Object.hasOwn(evidence, slug)) return null;
  const [sourceUrl, ...features] = evidence[slug];
  const checked = ["geosports", "sheets-resume", "llm-gateway", "voicenotes", "flora-ai"].includes(slug) ? "2027-01-01" : ["studley", "focumon", "t3-chat", "kuse", "storyshort", "laper"].includes(slug) ? "2026-12-29" : ["autoshorts", "superx", "raphael-ai", "cap", "unicorn-studio"].includes(slug) ? "2026-12-26" : ["openalternative", "bentopdf", "trupeer", "react-bits", "outrank"] .includes(slug) ? "2026-12-23" : ["youform", "napkin-ai", "wanderboat"].includes(slug) ? "2026-12-20" : checkedAt;
  return { checkedAt: checked, features: features.map((feature) => (
    typeof feature === "string"
      ? { text: feature, sourceUrl }
      : { text: feature[1], sourceUrl: feature[0] }
  )) };
}
