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
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk cho đăng nhập Google và kiểm tra phiên |
| `ADMIN_USER`, `ADMIN_PASSWORD` | Basic Auth cho `/admin/clicks` |

Thiếu Supabase thì `/go/<slug>` vẫn redirect bình thường, chỉ không ghi click.

### Đăng nhập Google

1. Dùng ứng dụng IdeaLab trong Clerk Dashboard và bật Google. Development dùng khóa test. Production dùng khóa live của instance cấu hình cho www.ngach.app.
2. Cấu hình hai biến Clerk trong môi trường chạy app. Giữ secret key ở phía server. /auth/login chuyển sang trang đăng nhập do Clerk quản lý rồi quay về đường dẫn nội bộ.
3. Kiểm tra khách truy cập được Cẩm nang và trang ngách. Chỉ Bộ chọn và brief yêu cầu đăng nhập.
4. Áp dụng migration `0002_niche_selector_events.sql` trên project Supabase dùng để ghi click. Bảng `niche_selector_events` đếm lượt lọc và mở ngách. Bản ghi Visit Site đi từ kết quả của Bộ chọn có hậu tố `?nguon=bo-chon-ngach` trong `clicks.referrer_path` khi trình duyệt gửi referrer cùng origin.

### Làm mới số liệu

Xem [cấu hình feed và workflow cập nhật hằng tuần](scripts/idea-metrics.md).
