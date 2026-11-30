# Todo Kuliah

Aplikasi pengelola tugas kuliah (TypeScript + Vite) — Tugas Pertemuan 6, Pengembangan Aplikasi Web.

## Menjalankan
```bash
npm install
cp .env.example .env
npm run dev      # development
npm run build    # hasil build ada di folder dist/
npm run preview  # coba hasil build
```

## Environment variables
Hanya variabel berawalan `VITE_` yang masuk ke browser, jadi **jangan** simpan password/API key di sini.
Salin `.env.example` menjadi `.env`. File `.env` sudah ada di `.gitignore`.

| Variabel | Fungsi |
|---|---|
| VITE_APP_NAME | Nama aplikasi di judul halaman |
| VITE_APP_VERSION | Versi aplikasi |
| VITE_BASE | Subfolder deploy, mis. `/todo-kuliah/` |

Tugas Pertemuan 6 - Pengembangan Aplikasi Web