# Quyen07 Gold (Vercel Proxy)

## Cách triển khai lên Vercel
1. Đưa `index.html` và `vercel.json` lên một repository GitHub mới.
2. Vào Vercel -> **Add New Project** -> chọn repo vừa tạo -> **Deploy**.
3. `vercel.json` sẽ tự động chuyển tiếp toàn bộ yêu cầu `/api/*` sang máy chủ `https://lichtios-web-production.up.railway.app/api/*`.
