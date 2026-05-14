# MoCall

Static prototype dashboard cho quy trình MoCall — vận hành, theo dõi AI, chiến dịch và lịch sử cuộc gọi.

## Local dev

```bash
cd app
python -m http.server 5173
# mở http://localhost:5173/dashboard.html
```

## Deploy (Vercel)

Project root khi deploy là `app/`. Trong Vercel dashboard:

1. Import repo này từ GitHub.
2. **Root Directory** → `app`
3. Framework Preset → **Other** (static).
4. Build Command: để trống. Output Directory: để trống.
5. Deploy.

Mỗi push lên `main` Vercel sẽ tự deploy lại.

## Cấu trúc

- `app/` — HTML / CSS / JS / fonts (static, deployable).
- `app/UI/momo-base-tokens.css` — design tokens MoMo brand.
- `app/fonts/` — MoMo Trust Sans/Display & Signature (.otf).
