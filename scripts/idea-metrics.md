# Cập nhật số liệu IdeaLab hằng tuần

Workflow đọc feed JSON của nhà cung cấp đã được phép xuất bản lại số liệu. Cấu hình repository variable `IDEA_METRICS_FEED_URL` với HTTPS URL và secret `IDEA_METRICS_FEED_TOKEN` nếu feed cần Bearer token. Chọn nhà cung cấp và ghi lại quyền sử dụng trước khi điền biến. TrustMRR yêu cầu quyền bằng văn bản cho việc công bố lại dữ liệu API. [Điều khoản TrustMRR](https://trustmrr.com/terms)

Mỗi dòng trong mảng dùng slug sản phẩm hiện có. Có thể gửi cả hai chỉ số hoặc chỉ gửi chỉ số có dữ liệu. Ví dụ cấu trúc với giá trị minh họa:

```json
[
  {
    "slug": "slug-san-pham",
    "traffic": {
      "value": 12000,
      "unit": "visits",
      "period": "month",
      "source": "Tên nguồn",
      "sourceUrl": "https://example.com/traffic",
      "fetchedAt": "2026-11-30"
    },
    "revenue": {
      "amountUsd": 3500,
      "period": "month",
      "publishedAt": "2026-11-30",
      "sourceUrl": "https://example.com/revenue",
      "sourceLabel": "Tên nguồn"
    }
  }
]
```

Dùng Node 22 trở lên. Từ gốc repo, chạy thử với tệp đã chuẩn bị hoặc với feed đã cấu hình.

```sh
node scripts/refresh-idea-metrics.mjs --dry-run --input /path/to/feed.json
node scripts/refresh-idea-metrics.mjs --dry-run
```

Chỉ quan sát tháng có đủ nguồn và ngày được áp dụng. Quan sát thiếu, lỗi, cũ hoặc lệch đơn vị giữ số và ngày gốc. Nếu cả feed lỗi, lượt chạy dừng trước khi sửa nội dung. Báo cáo liệt kê sản phẩm và chỉ số giữ nguyên.

Workflow chạy thứ Hai lúc 09:00 giờ Việt Nam. Chạy tay qua **Actions → Refresh IdeaLab metrics → Run workflow** với `dry_run` mặc định bật. Sau khi kiểm báo cáo, tắt `dry_run` để thử luồng PR. Repository cần cho phép GitHub Actions mở pull request và quyền push nhánh `automation/weekly-idea-metrics`. Workflow có quyền ghi scoped trong job và chỉ đẩy vào nhánh dành riêng này. Người duyệt kiểm nguồn và chênh lệch trước khi merge vào nhánh chính.
