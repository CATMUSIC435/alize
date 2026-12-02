# Hướng Dẫn Vận Hành Hệ Thống Alizé Residence (WordPress Headless CMS + Next.js)

Tài liệu này hướng dẫn đầy đủ cho cả **Đội Nội dung / Marketing (WordPress Admin)** và **Đội Kỹ thuật / Phát triển (Next.js Frontend + Upstash Redis)**.

---

## Tổng Quan Kiến Trúc

```
Biên tập viên (WordPress Admin: https://atservice.com.vn/wp-admin/)
   │
   ├─► Lưu nội dung / Menu / Cài đặt (MySQL WordPress)
   │        └─► Tự động gọi webhook POST /api/revalidate (kèm x-revalidate-secret)
   │                 ├─► Xóa Cache L2 trên Upstash Redis
   │                 └─► Làm mới Cache L1 trên Next.js ISR (< 1 giây)
   │
Khách truy cập (Website Next.js: https://alize-residence.com)
   ├─► Đọc nội dung siêu nhanh qua Next.js ISR + Upstash Redis Cache
   ├─► Chuẩn hóa SEO & Schema tự động từ Rank Math SEO + Local SEO + /llms.txt
   └─► Form Liên hệ (/contact) -> POST /api/contact (Rate-limit Redis) -> Lưu Lead vào WordPress
```

---

# PHẦN A — HƯỚNG DẪN SỬ DỤNG WORDPRESS ADMIN

- **Địa chỉ đăng nhập:** `https://atservice.com.vn/wp-admin/`
- **Trung tâm điều khiển chính:** Mục **Alizé CMS** ngay đầu thanh menu bên trái.

## 1. Trung tâm Alizé CMS (`Alizé CMS → Tổng quan`)
Ngay khi bấm vào **Alizé CMS**, bạn sẽ thấy toàn bộ 10 khối nội dung của website kèm số lượng bài đang hiển thị và nút **Quản lý / + Thêm mới** nhanh:

| Mục trong WordPress | Trang hiển thị trên Next.js | Nội dung quản lý |
| :--- | :--- | :--- |
| **Bộ sưu tập Căn hộ** (`apartment`) | `/apartments`, `/apartments/[id]` | Danh sách căn hộ, diện tích, tầng, block, phòng ngủ, tiện ích, thư viện ảnh |
| **Mặt bằng Phân tầng** (`floor_level`) | `/floorplans` | Sơ đồ 39 tầng, cao độ, phân khu, hướng view |
| **Loại hình Căn hộ** (`unit_typology`) | `/floorplans` | Mẫu căn 2D / 3D, diện tích tim tường / thông thủy |
| **Thư viện Hình ảnh 4K** (`gallery_item`) | `/gallery` | Ảnh phối cảnh kiến trúc, nội thất, tiện ích biển Mỹ Khê |
| **Nhật ký & Tin tức** (`post`) | `/news`, `/news/[slug]` | Bài viết tiến độ thi công, thị trường, kiến trúc, chuyên mục & thẻ tag |
| **Hồ sơ Pháp lý** (`legal_doc`) | `/legal` | Quyết định 1/500, giấy phép xây dựng, văn bản cơ quan nhà nước |
| **Tài liệu bán hàng** (`sales_kit`) | `/sales-kit` | Brochure 4K, bảng giá, chính sách bán hàng, link tải PDF |
| **Câu hỏi thường gặp** (`faq_item`) | `/faq` | Giải đáp pháp lý, vận hành 85/15, quyền sở hữu người nước ngoài |
| **Trang Chính sách** (`page`) | `/privacy`, `/terms`, `/regulations` | Chính sách bảo mật, Điều khoản sử dụng, Quy chế hoạt động |
| **Khách hàng (Leads)** (`alize_lead`) | Nhận từ `/contact` | Họ tên, SĐT, Email, loại căn quan tâm, thời gian liên hệ |

## 2. Chỉnh Sửa Trang Chủ (`Alizé CMS → Trang chủ (Home)`)
Toàn bộ **11 Section Trang chủ** (137 trường chữ × 3 ngôn ngữ **VI / EN / ZH** + 13 nhóm hình ảnh WebGL/Parallax/Slide) đều quản lý trực tiếp tại `Alizé CMS → Trang chủ (Home)`:
- Chọn ngôn ngữ đang sửa bằng thanh nút **🇻🇳 Tiếng Việt | 🇬🇧 English | 🇨🇳 中文** trên cùng.
- Chuyển qua **6 Tab khu vực**: `1. SEO & Hero`, `2. Vị trí & Hồ bơi (Sec 2–3)`, `3. Ý tưởng, Timeline & Kỳ quan (Sec 4–5)`, `4. Căn hộ & Tiện ích (Sec 6–7)`, `5. Không gian & Kiến trúc (Sec 8 & Split)`, `6. Đối tác & Tầm nhìn (Sec 9–10)`.
- Bấm nút **Chọn ảnh** cạnh mỗi URL hình ảnh để chọn/upload trực tiếp từ Thư viện Media WordPress.
- Nhấn **✓ Lưu Trang chủ & Đồng bộ Next.js** để cập nhật đồng thời cả 3 ngôn ngữ và xóa Cache ISR + Upstash Redis tức thì.

## 3. Chỉnh Sửa Menu, Header & Footer (`Alizé CMS → Menu & Giao diện`)
Giao diện được chia làm **5 Tab trực quan**, không cần biết lập trình:

1. **Tab 1 — Danh sách Menu:**
   - Bấm vào từng thẻ (`01` → `09`) để mở rộng chỉnh sửa.
   - **Đường dẫn:** Chọn nhanh từ dropdown các trang có sẵn của Next.js (`/`, `/apartments`, `/sales-kit`, `/faq`, ...) hoặc gõ link ngoài (`https://...`).
   - **3 Ngôn ngữ (VI / EN / ZH):** Nhập tiêu đề và phụ đề hiện khi rê chuột.
   - **Ảnh Preview:** Bấm nút **Chọn từ Thư viện ảnh** để chọn/upload ảnh trực tiếp từ Media Library của WordPress.
   - **Hiển thị:** Tick **Menu** để hiện trong Menu Overlay, tick **Footer** để hiện ở chân trang.
   - **Sắp xếp & Thêm/Xóa:** Bấm mũi tên **↑ / ↓** để đổi vị trí, **+ Thêm mục mới** để thêm trang, hoặc **✕** để xóa.
2. **Tab 2 — Nút CTA Header:** Chỉnh chữ & link của nút lớn (`CHỌN MỘT CĂN HỘ`) và nút nhỏ (`Liên hệ`) ở góc trên bên phải website.
3. **Tab 3 — Concierge & Thanh đáy:** Chỉnh Hotline, Email, Địa chỉ, Google Maps URL, Badge nổi bật, Tọa độ và Quick Link đáy Menu.
4. **Tab 4 — Mạng xã hội:** Bật/tắt và đổi link Instagram, Facebook, Zalo.
5. **Tab 5 — Xem trước trực tiếp:** Rê chuột qua từng mục và đổi **VI / EN / ZH** để xem thử giao diện thực tế trước khi xuất bản.
- Cuối cùng nhấn **✓ Lưu Menu & Đồng bộ Next.js** ở thanh công cụ dưới cùng.

## 3. Đăng & Sửa Bài Viết, Căn Hộ, Đa Ngôn Ngữ & SEO
Khi thêm mới hoặc chỉnh sửa bất kỳ bài viết / căn hộ / tài liệu nào:
1. **Nội dung chính (Tiếng Việt):** Nhập **Tiêu đề**, **Nội dung** (trình soạn thảo Gutenberg) và chọn **Ảnh đại diện (Featured Image)**.
2. **Hộp `Alizé CMS — Dữ liệu cấu trúc & Bản dịch (VI / EN / ZH)`:**
   - Tab **Chỉnh sửa trực quan:** Chỉnh nhanh thông số (diện tích, tầng, số phòng, link tải PDF, nút **Chọn ảnh** từ Media Library...).
   - Tab **Bản dịch EN / ZH:** Nhập trực tiếp bản dịch Tiếng Anh và Tiếng Trung cho từng trường chữ mà không cần chạm vào mã JSON.
   - Tab **JSON nâng cao:** Dành cho kỹ thuật viên khi cần chỉnh cấu trúc mảng phức tạp.
3. **Tối ưu SEO với Rank Math SEO (bên dưới bài viết):**
   - Nhập **Focus Keyword** (từ khóa chính).
   - Nhấn **Edit Snippet** để tối ưu **SEO Title** (50–60 ký tự) và **Meta Description** (140–155 ký tự).
   - Next.js tự động đồng bộ toàn bộ Title, Description, OpenGraph và Schema JSON-LD (và tự đổi canonical về tên miền chính Next.js).

## 4. Đồng Bộ & Xóa Cache Tức Thì
- Mặc định: Mỗi lần bạn nhấn **Đăng / Cập nhật / Lưu Menu**, WordPress tự gọi Next.js xóa cache trong vòng < 1 giây.
- Thủ công: Bất cứ lúc nào muốn làm mới toàn bộ website ngay lập tức, bấm nút vàng **↻ Đồng bộ & Xóa Cache Next.js** ở góc trên bên phải màn hình **Alizé CMS**.

---

# PHẦN B — HƯỚNG DẪN VẬN HÀNH & PHÁT TRIỂN NEXT.JS

- **Thư mục dự án:** `D:\Iworkspaces\alizes`
- **Công nghệ:** Next.js 16 (App Router) • React 19 • Tailwind CSS v4 • `next-intl` (`vi`, `en`, `zh`) • Framer Motion • Three.js/WebGL • Upstash Redis REST • Headless WordPress REST API.

## 1. Cấu Trúc Thư Mục Quan Trọng

```text
D:\Iworkspaces\alizes\
├── docs/
│   └── HUONG-DAN-VAN-HANH.md           # Tài liệu vận hành này
├── wordpress/
│   └── alize-headless-cms/
│       └── alize-headless-cms.php      # Mã nguồn plugin WordPress (v2.0.0)
├── scripts/
│   └── seed-wordpress.ts               # Script đồng bộ/seed dữ liệu mẫu lên WP
├── src/
│   ├── app/
│   │   ├── [locale]/layout.tsx         # RootLayout SSR + tải Menu từ WP + Fonts
│   │   ├── [locale]/(marketing)/       # Tất cả trang: home, apartments, floorplans,
│   │   │                               # gallery, news, legal, sales-kit, faq,
│   │   │                               # contact, privacy, terms, regulations
│   │   ├── api/contact/route.ts        # API nhận Lead (Zod + Rate Limit Redis -> WP)
│   │   ├── api/revalidate/route.ts     # Webhook nhận từ WP xóa Cache Redis + ISR
│   │   ├── llms.txt/route.ts           # Endpoint AI Search (AIO) đọc động từ WP
│   │   ├── sitemap.ts                  # Sitemap đa ngôn ngữ động từ WP
│   │   └── robots.ts                   # Robots.txt chuẩn SEO
│   ├── components/
│   │   ├── landing/                    # Header, NavigationMenu, MenuOverlay, Footer, Sections
│   │   └── providers/                  # NavigationProvider (Context truyền Menu SSR)
│   ├── data/                           # Dữ liệu fallback dự phòng + navigation.ts
│   ├── libs/
│   │   ├── cache/upstash.ts            # Client Upstash Redis REST (L2 Cache & Rate Limit)
│   │   └── wordpress/                  # client.ts, api.ts, navigation.ts, seo.ts
│   ├── locales/                        # vi.json, en.json, zh.json
│   └── utils/                          # Fonts.ts, Helpers.ts, Seo.ts
└── next.config.ts                      # Bảo mật HTTP Headers, Image domains, Compression
```

## 2. Cấu Hình Biến Môi Trường (`.env.local`)
File `.env.local` nằm trong `.gitignore` (không bao giờ commit lên Git). Các biến bắt buộc khi chạy local hoặc deploy production (Vercel / VPS):

```env
# Đường dẫn Website Next.js chính thức (dùng cho Canonical, Sitemap, Schema)
NEXT_PUBLIC_APP_URL=https://alize-residence.com

# Kết nối Headless WordPress
WORDPRESS_API_URL=https://atservice.com.vn
WORDPRESS_APP_USER=dev
WORDPRESS_APP_PASSWORD="<Application Password từ WP Users>"

# Khóa bí mật xóa Cache (phải khớp với Alizé CMS -> Cài đặt & Cache trong WordPress)
REVALIDATE_SECRET="<chuỗi bí mật>"

# Upstash Redis L2 Cache & Rate Limiting
UPSTASH_REDIS_REST_URL=https://casual-penguin-233492.upstash.io
UPSTASH_REDIS_REST_TOKEN="<Upstash REST Token>"
```

## 3. Các Lệnh Phát Triển, Build & Kiểm Tra

```powershell
cd D:\Iworkspaces\alizes

# Cài đặt thư viện
npm install

# Chạy môi trường phát triển (http://localhost:3000)
npm run dev

# Kiểm tra lỗi TypeScript strict
npm run check:types

# Kiểm tra lint & code format
npm run lint

# Kiểm tra phụ thuộc thừa
npm run check:deps

# Build Production (không cần DB cục bộ)
npm run build

# Chạy bản Production vừa build
npm run start
```

## 4. Triển Khai Production (Deploy) & Kết Nối Webhook
1. **Trên Vercel / VPS:**
   - Thêm đầy đủ các biến môi trường trong `.env.local` vào phần Environment Variables.
   - Build command: `npm run build` • Output: chuẩn Next.js (Node.js >= 24).
2. **Trên WordPress (`Alizé CMS → Cài đặt & Cache`):**
   - Điền đúng **Next.js Frontend URL** (ví dụ `https://alize-residence.com`).
   - Điền **Revalidate Secret** khớp với biến `REVALIDATE_SECRET` trên server Next.js.
   - Khi website Next.js đã trỏ domain chính thức, bạn có thể tick **Chuyển hướng CMS công khai** để mọi truy cập vào trang chủ WordPress tự chuyển 301 sang website Next.js.
   - Bấm nút **↻ Đồng bộ & Xóa Cache Next.js** để xác nhận kết nối trả về thông báo xanh thành công.

## 5. Xử Lý Sự Cố Thường Gặp

| Hiện tượng | Nguyên nhân & Cách xử lý |
| :--- | :--- |
| Sửa nội dung trên WordPress nhưng web chưa đổi ngay | Kiểm tra **Frontend URL** và **Revalidate Secret** trong `Alizé CMS → Cài đặt & Cache` đã khớp với `.env.local` chưa, sau đó bấm **↻ Đồng bộ & Xóa Cache Next.js**. |
| Website không tải được ảnh mới upload từ WordPress | Đảm bảo domain ảnh (vd `atservice.com.vn`) đã khai báo trong `images.remotePatterns` ở `next.config.ts`. |
| Form liên hệ `/contact` báo gửi quá nhiều lần (HTTP 429) | Tính năng chống spam bằng Upstash Redis giới hạn tối đa **5 yêu cầu / 10 phút / IP**. Đợi hết cửa sổ hoặc kiểm tra trong `src/app/api/contact/route.ts`. |
| `WordPress` tạm thời bảo trì / mất kết nối | Toàn bộ 9 mục nội dung + Menu Next.js đều có lớp **Upstash Redis L2 Cache** và **dữ liệu dự phòng cục bộ (`src/data/`)** nên website vẫn chạy bình thường, không bao giờ sập trang. |
