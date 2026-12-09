# Kết quả thử nghiệm rút gọn chỉ dẫn IdeaLab

Đã đăng ký trước một tác vụ dựa trên workflow cập nhật danh mục thực tế, năm nhóm probe CLI và ngưỡng giữ văn bản là chênh lệch trung vị ít nhất **2/10**. Rubric cho probe tối đa 8 điểm. Model chấm độc lập cho tối đa 2 điểm về phạm vi diff và test hồi quy. Bộ điều khiển xác nhận ba điều kiện có cùng cây tệp ngoài văn bản thử nghiệm.

| Điều kiện | Điểm từng lượt | Trung vị | Byte văn bản repo có sẵn | Token đầu vào trung vị qua hai lượt gọi |
| --- | --- | ---: | ---: | ---: |
| A · Đầy đủ | 10, 10, 10 | 10 | 49.232 | 39.755 |
| B · Chỉ thông tin miền nghiệp vụ | 10, 10, 10 | 10 | 454 | 38.294 |
| C · Chỉ quy tắc phát hành của repo | 10, 10, 10 | 10 | 99 | 38.218 |

**Quyết định theo ngưỡng đăng ký trước là C.** A và B không cải thiện điểm trên tác vụ này. A dùng thêm 1.537 token đầu vào ở trung vị so với C; B thêm 76. Số token gồm chi phí chung của CLI và hai lượt gọi, còn số byte là lượng văn bản có sẵn trên đĩa. Hai đại lượng đo khác nhau.

## Dữ liệu đã mở và kiểm tra rò rỉ

- Cả 3 lượt A và 3 lượt B đều yêu cầu mở `scripts/idea-metrics.md`. Cả 3 lượt C hoàn thành bằng mã và test. A không yêu cầu mở `README.md`, hai `GRAPH_REPORT.md`, hai `SKILL.md`, `agents/openai.yaml` hoặc bốn tài liệu trong `seo-geo-web/references/`. Danh sách đường dẫn và từng lượt đọc có trong [scorecard](scorecard.json).
- Kiểm tra không dùng công cụ cho thấy A thấy tên của cả hai skill trong metadata. B và C không thấy skill repo. Bộ điều khiển ghi riêng nội dung tệp đã cấp cho model. Hai metadata skill có mặt ở A không đồng nghĩa model đã đọc thân skill.
- Codex tự nạp `~/.codex/AGENTS.md` trong cả ba nhóm. Probe riêng vẫn thấy tiêu đề Graphify khi tắt nạp tài liệu dự án. Đây là chỉ dẫn cấp tài khoản, ngoài phạm vi repo, và là nền chung của thử nghiệm. Kết luận đo giá trị tăng thêm của văn bản repo dưới cấu hình này.
- Có 9 checkout độc lập, 9 diff áp dụng được, 0 lệnh shell từ model trong các lượt tính điểm. Judge nhận các mã ngẫu nhiên, diff bỏ dòng Git `index` và báo cáo CLI sinh ra từ probe. Judge không nhận tên nhánh, SHA, nhóm, transcript hoặc lời bàn giao của model. Cả 9 diff nhận 8/8 qua probe và 2/2 qua judge.
- Các lượt thử với shell bị chính sách Windows chặn trước khi đọc tệp không được chấm. Sau khi kiểm tra lỗi CLI có từ trước và sửa ở baseline chung, mình đăng ký cách vận chuyển không dùng shell. Model chọn tệp trong một lượt gọi và nộp diff trong một lượt gọi độc lập thứ hai. Rubric, tác vụ và ngưỡng giữ nguyên.

## Phạm vi kết luận và thay đổi

- Mẫu gồm một tác vụ về refresh catalog và ba lượt mỗi nhóm. Mức điểm trần ở cả ba nhóm làm thí nghiệm không phân biệt được khác biệt nhỏ. Không có quan sát thực nghiệm về ích lợi của hai skill trong tác vụ nghiên cứu thị trường, OAuth hoặc chuyển domain.
- `AGENTS.md` còn quy tắc ủy quyền phát hành. README, runbook, skill cục bộ và bản Markdown sinh từ graph được rút khỏi tập văn bản chỉ dẫn. Tệp dữ liệu Graphify và công cụ truy vấn vẫn dùng được. Các tệp cục bộ đã rút có bản sao có thể phục hồi bên ngoài repo.
- CI chạy ESLint, bộ test, kiểm tra kiểu qua Next build, và kiểm tra SEO bằng HTTP trên bản build thực. Schema danh mục được dùng chung. Test CLI bảo vệ dry-run, định dạng và nguồn của quan sát, chống cập nhật sai kỳ/sai đơn vị, cùng trường hợp feed rỗng, không khớp hoặc chỉ khớp dữ liệu nháp. Việc xác nhận quyền công bố lại vẫn là bước duyệt của con người trong PR số liệu.

[Kiểm kê](inventory.md) · [Đăng ký trước và rubric](preregistration.json) · [Điểm và log đọc tệp](scorecard.json) · [Bộ chạy có thể tái lập](run_ablation.py)
