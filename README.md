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
| `ADMIN_USER`, `ADMIN_PASSWORD` | Basic Auth cho `/admin/clicks` |

Thiếu Supabase thì `/go/<slug>` vẫn redirect bình thường, chỉ không ghi click.
