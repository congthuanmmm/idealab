# Kiểm kê văn bản trước khi rút gọn

Phạm vi gồm tệp được Git theo dõi tại `origin/main`, tệp cục bộ trong checkout gốc và chỉ dẫn do người dùng cung cấp trong phiên. Không có tệp Cursor Rules, `CLAUDE.md`, `.github/copilot-instructions.md` hay tài liệu spec/kiến trúc Markdown viết tay khác. Các bài Cẩm nang JSON là nội dung xuất bản của sản phẩm. Số byte là kích thước tệp trong checkout Windows. Hai blob Git tương ứng của README và runbook là 2.269 và 2.255 byte sau khi chuẩn hóa xuống dòng. Số dòng áp dụng cho ảnh chụp ban đầu.

| Tệp | Byte ban đầu | Loại |
| --- | ---: | --- |
| `README.md` | 2,311 | Theo dõi trong Git |
| `scripts/idea-metrics.md` | 2,294 | Theo dõi trong Git |
| `bto-researchmarket/SKILL.md` | 7,318 | Skill cục bộ |
| `seo-geo-web/SKILL.md` | 3,414 | Skill cục bộ |
| `seo-geo-web/agents/openai.yaml` | 305 | Metadata skill cục bộ |
| `seo-geo-web/references/auth-du-lieu-admin.md` | 5,742 | Tham chiếu cục bộ |
| `seo-geo-web/references/seo-geo.md` | 4,096 | Tham chiếu cục bộ |
| `seo-geo-web/references/ten-mien.md` | 5,952 | Tham chiếu cục bộ |
| `seo-geo-web/references/trang-tu-sinh.md` | 3,243 | Tham chiếu cục bộ |
| `graphify-out/GRAPH_REPORT.md` | 6,763 | Báo cáo sinh tự động |
| `graphify-out/2026-12-04/GRAPH_REPORT.md` | 6,725 | Báo cáo sinh tự động |
| `graphify-out/graph.html` | 406,559 | Trình nhìn đồ thị sinh tự động |
| `AGENTS.md` | 0 | Không có tệp trong checkout. Xem bản phục dựng từ phiên ở điều kiện A. |
| `~/.codex/AGENTS.md` | 1,074 | Chỉ dẫn cấp tài khoản nằm ngoài repo. Codex nạp cùng một bản vào các điều kiện. |

## Phân loại theo tuyên bố

**Lặp** là nội dung đọc được từ code, kiểu, cấu hình hoặc dữ liệu sinh. **Thi hành** là quy tắc có thể kiểm tra bằng máy. **Phán đoán** cần dữ liệu bên ngoài, lựa chọn sản phẩm hoặc quyền của con người. Mỗi hàng nêu từng nhóm tuyên bố cùng cách xử lý. Các ví dụ cho tính năng repo chưa có được đánh dấu là ngoài phạm vi thi hành hiện tại.

| Tệp và dòng | Tuyên bố | Loại và nguồn thực thi |
| --- | --- | --- |
| README 3, 5 | Mô tả danh mục; nguồn/ngày của số liệu; redirect đếm click | Lặp. Metadata, `content.ts`, schema và `/go/[slug]`. |
| README 10–13 | Lệnh cài, dev, test, build và cổng dev | Lặp. Lockfile, scripts và CLI. Build và test đã vào CI. |
| README 18, 20 | Tệp JSON, kiểm tra Zod, ít nhất một sản phẩm đã xuất bản, ưu tiên affiliate và `sponsored` | Lặp. `schema.ts`, `content.ts` và `content.test.ts`. CLI cập nhật từng có kiểm tra lỗi thời tham chiếu `PRODUCTS_PER_IDEA` đã bị xóa. |
| README 26–31 | Tên biến và việc ghi click, admin Basic Auth, redirect không phụ thuộc Supabase | Lặp. Điểm đọc `process.env`, migration, middleware; `content.test.ts` kiểm tra lỗi ghi click. |
| README 35 | Instance Clerk, bật Google, khóa test/live và domain production | Phán đoán. Cấu hình bên ngoài repo. |
| README 36–37 | Khóa server, redirect nội bộ, phạm vi public và yêu cầu đăng nhập | Thi hành. Bí mật đọc qua code server; test `auth-redirect`, API bộ chọn và brief; CI HTTP kiểm tra các URL công khai. |
| README 38 | Chọn dự án Supabase để áp migration | Phán đoán. Hành động vận hành cần chọn đúng dự án và quyền. |
| README 38, 42 | Bảng sự kiện, tham số referrer và liên kết tới runbook | Lặp. Migration, client và route; liên kết hết hiệu lực khi runbook được rút. |
| Metrics 3 | Feed JSON, URL HTTPS, Bearer và tên biến | Lặp. Workflow và `refresh-idea-metrics.mjs` có parser, kiểm URL và cấu hình. |
| Metrics 3 | Chọn nhà cung cấp, quyền tái xuất bản, điều khoản cụ thể | Phán đoán. Reviewer kiểm nguồn trong PR số liệu. Điều khoản thay đổi bên ngoài repo. |
| Metrics 5–28 | Slug, kiểu quan sát tùy chọn và các trường nguồn, giá, kỳ, ngày | Lặp. Zod và telemetry fixture sử dụng trực tiếp qua CLI. |
| Metrics 30–35 | Node, lệnh thử feed bằng file/cấu hình | Lặp. Node trong Actions và tham số của CLI. |
| Metrics 37 | Chỉ cập nhật kỳ hợp lệ, có nguồn/ngày; giữ dữ liệu thiếu/cũ/sai đơn vị; batch lỗi không ghi | Thi hành. `refresh-idea-metrics.test.ts` chạy CLI thật. Feed rỗng, toàn slug lạ hoặc chỉ khớp dữ liệu nháp đều dừng trước khi ghi. |
| Metrics 37, 39 | Báo cáo, lịch, dry-run, nhánh bot, quyền ghi, tên màn hình Actions | Lặp. CLI và `refresh-idea-metrics.yml`. |
| Metrics 39 | Bật quyền mở PR và duyệt quyền sử dụng nguồn | Phán đoán. Cài đặt GitHub bên ngoài và con người xác nhận nguồn. |
| Research 2–3, 8–26 | Tên, kích hoạt, chia trách nhiệm, chọn mục tiêu và phạm vi research | Phán đoán. Điều kiện sử dụng và câu hỏi thị trường phụ thuộc quyết định cần đưa ra. |
| Research 30–42, 49–50 | Phân chia agent, đánh giá thấp, nguồn gốc, dùng API GitHub | Phán đoán. Chọn nhóm so sánh, phương pháp lấy mẫu và chất lượng nguồn. Kiểm định URL và số sao có thể tự động nếu có bộ nhập báo cáo chuẩn. |
| Research 40–47, 54–68, 75–78 | Trường bằng chứng và nhãn, giả định, công thức TAM/SAM/SOM, giá, số loại bỏ, đầu ra và không tự publish | Thi hành phần cấu trúc và số học nếu repo có luồng tạo nghiên cứu tổng hợp. Repo hiện có báo cáo theo ngách với phép tính và kiểm tra riêng. Chất lượng giả định, giá đối thủ và phạm vi đối chiếu là phán đoán. |
| Research 72–73, 79–80, 84–100, 104–116 | Dùng template khóa học, ép sửa ít nhất một lỗi, chọn cách kiểm chứng, trình bày, cải thiện skill, làm mới nguồn và hỏi con người | Phán đoán. Điều kiện ngoài repo và quyết định biên tập. Không tạo chức năng nghiên cứu mới chỉ để thực thi mẹo. |
| Web skill 2–3, 10, 14–19 | Nhận diện/kích hoạt skill, kiểm stack, định tuyến theo yêu cầu và thu hẹp tài liệu | Phán đoán về phạm vi. Stack Next/Supabase/Vercel và lệnh là lặp lại manifest, config và repo. |
| Web skill 23–24 | Chọn quyết định đảo được, đích, quyền, bí mật và scope phát hành | Phán đoán đối với ủy quyền; thi hành phần bí mật và tách môi trường ở config/hợp đồng server hiện có. |
| Web skill 25–26 | Lint/build/test, kiểm HTML/HTTP/canonical, auth, staging và xác nhận production | Thi hành các kiểm tra công khai và đường dẫn đăng nhập qua CI và test hiện có. Chọn môi trường, trạng thái tài khoản và báo cáo triển khai là phán đoán. |
| Web metadata 1–4 | Tên hiển thị, mô tả ngắn và prompt mở skill | Lặp. Metadata của chính skill, không phải hành vi app. |
| SEO 5–6 | Origin duy nhất, chuẩn canonical và metadata theo route | Thi hành origin/canonical qua checker HTTP; cấu hình layout là lặp. Chọn OG/icon/manifest là phán đoán. |
| SEO 7 | HTML có nội dung, thứ bậc heading, JSON-LD phù hợp, escape `<`, tính chính xác dữ kiện | Thi hành HTML và JSON-LD có thể phân tích; helper `ldJson` đang escape. Ý nghĩa, bằng chứng và mức chi tiết là phán đoán. |
| SEO 8–9, 15, 19 | Sitemap/robots/llms HTTP 200, canonical, chỉ mục công khai, media type và bảo vệ preview | Thi hành bằng `check-seo.mjs`, CI và auth test. Tên tệp và cách sinh route là lặp. Phương thức bảo vệ preview thuộc hệ thống hosting. |
| SEO 13–15, 20, 22 | Chất lượng nội dung, URL ổn định, quyền crawler, chọn tài liệu/đại diện nội dung, hành vi Google, Search Console | Phán đoán cho chính sách hoặc quy trình bên ngoài. URL hiện có, danh sách bot cấu hình và nội dung `/llms.txt` có thể đọc trong code. |
| Auth 5–8 | Chọn luồng OAuth, dữ liệu, ý định sau OAuth, RLS, chủ thể, server secret và chống ghi lặp | Thi hành cho app hiện tại: Clerk server auth, hạn chế redirect qua test, migration RLS. Hồ sơ Supabase/OAuth thay thế, backfill, quy định dữ liệu và hành động phải trả phí là lựa chọn ngoài luồng hiện có. |
| Auth 12–15 | Hạn mức theo ngày, retry, hoàn lượt nguyên tử, xác minh RPC đặc quyền, đối soát và kiểm thử đồng thời | Thi hành nếu có chức năng đó. Repo chưa có hệ thống hạn mức AI hay RPC được mô tả. Chọn hạn mức, múi giờ, tiêu chí hoàn lượt là phán đoán. |
| Auth 19–22, 24 | Quyền admin, no-store, giới hạn trường, phân trang, CSV, đăng xuất, tài liệu nhà cung cấp | Thi hành app hiện có qua middleware, test API và kiểm sitemap. CSV/phân trang và vai trò tổ chức là đề xuất ngoài phạm vi. Cấp quyền và đảm bảo tương thích Excel cần quyết định theo nhu cầu. |
| Domain 3–7, 13 | Đích hosting/DNS/OAuth, chuyển hướng, HTTPS, metadata và kiểm tra tên miền thật | Thi hành kiểm origin và canonical qua checker chủ động, CI kiểm bản build. Đích, quyền, bản ghi phải bảo toàn, trình tự migration, cửa sổ chuyển tiếp và rollback là phán đoán. |
| Domain 9, 17–21, 25–29, 33 | Tạo/xác minh Google và Bing, TXT/CNAME, gửi sitemap, số URL phát hiện và lập chỉ mục, liên kết tài liệu | Phán đoán hoặc trạng thái bên ngoài cần quyền quản trị. HTTP và canonical sitemap có kiểm tra máy. Không tự sửa DNS/Search Console. |
| Trang sinh 5–8 | Quyền dùng nguồn, chất lượng từng trang, mô hình dữ liệu, slug, danh mục xuất bản, 404, điều hướng và bố cục | Thi hành phần schema, lọc danh mục và chỉ mục; code Cẩm nang và test tương ứng là nguồn sự thật. Quyền, ghi công, chất lượng, bố cục và model Wiki mới là phán đoán. |
| Trang sinh 12–14, 16, 18 | Sinh lô, lưu đầu ra, bí mật, schema, kiểm dữ liệu/slug, retry/resume, chi phí, duyệt mẫu và tài liệu | Thi hành kiểm dữ liệu và slug hiện có, CI kiểm công khai. Giới hạn/retry áp dụng khi có pipeline phù hợp. Quyền dùng dịch vụ, chi phí, duyệt nội dung và chọn bài mẫu là phán đoán. |
| Cả hai Graph Report và Graph HTML | Corpus, thống kê, cụm, hub, các cạnh suy diễn, trực quan hóa và câu hỏi điều hướng tự sinh | Lặp. Số liệu/quan hệ nằm trong graph JSON và công cụ `graphify query`; câu hỏi gợi ý sinh từ đồ thị không phải quy tắc repo. |
| Chỉ dẫn phiên | Query đồ thị theo phạm vi và đối chiếu source; chọn skill sinh lại graph | Phán đoán theo loại tác vụ; artifact có thể query bằng công cụ. |
| Chỉ dẫn phiên | Kiểm tra local trước khi merge; chỉ phát hành có đồng ý rõ | Thi hành việc chạy kiểm tra bằng CI. Ý định của người dùng và quyền phát hành là phán đoán; chỉ dẫn an toàn chung trong cả ba điều kiện. |
