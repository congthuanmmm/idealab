# idealab

IdeaLab: kho ý tưởng app/SaaS miễn phí, kèm traffic và revenue công bố.

8 ngách × 6 sản phẩm thật. Mỗi sản phẩm có traffic/tháng (Similarweb hoặc Google Analytics qua TrustMRR), revenue công bố kèm ngày và nguồn, và nút **Visit Site** đi qua `/go/<slug>` để đếm click.

## Chạy local

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # kiểm tra schema nội dung + redirect
npm run build
```

## Nội dung

Mỗi ngách là một file `content/ideas/<slug>.json`, được kiểm tra bằng Zod (`src/lib/schema.ts`) khi build. Ngách đã `published` phải có đúng 6 sản phẩm.

Thêm link affiliate: điền `affiliateUrl` cho sản phẩm. Nút Visit Site sẽ tự chuyển sang link này và thêm `rel="sponsored"`.

## Biến môi trường

| Tên | Dùng cho |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL gốc cho canonical, sitemap, OG |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Ghi click vào bảng `clicks` (migration ở `supabase/migrations`) |
| `SUPABASE_PUBLISHABLE_KEY` | Khóa publishable của cùng project Supabase để đăng nhập Google |
| `ADMIN_USER`, `ADMIN_PASSWORD` | Basic Auth cho `/admin/clicks` |

Thiếu Supabase thì `/go/<slug>` vẫn redirect bình thường, chỉ không ghi click.

### Đăng nhập Google

1. Tạo OAuth client loại Web application trong Google Cloud. Dùng URL callback mà Supabase hiển thị trong phần **Authentication → Sign In / Providers → Google** làm **Authorized redirect URI** trong Google Cloud.
2. Bật Google trong Supabase và nhập Client ID cùng Client Secret vào cấu hình provider. Trong **Authentication → URL Configuration**, đặt Site URL là `https://www.ngach.app` và thêm `https://www.ngach.app/auth/callback` vào Redirect URLs. Thêm `http://localhost:3000/auth/callback` khi kiểm tra local.
3. Cấu hình `SUPABASE_URL` và `SUPABASE_PUBLISHABLE_KEY` cho môi trường chạy app. Đăng nhập bắt đầu ở `/auth/login` và tiếp tục ở `/auth/callback`.
4. Áp dụng migration `0002_niche_selector_events.sql` trên project Supabase dùng để ghi click. Bảng `niche_selector_events` đếm lượt lọc và mở ngách. Bản ghi Visit Site đi từ kết quả của Bộ chọn có hậu tố `?nguon=bo-chon-ngach` trong `clicks.referrer_path` khi trình duyệt gửi referrer cùng origin.

### Làm mới số liệu

Xem [cấu hình feed và workflow cập nhật hằng tuần](scripts/idea-metrics.md).
