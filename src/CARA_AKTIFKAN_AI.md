# 🚀 Cara Mengaktifkan AI Assistant - Museum Lambung Mangkurat

## Ringkasan Cepat (3 Langkah)

### 1️⃣ Dapatkan API Key Groq (GRATIS)
- Buka: **https://console.groq.com**
- Sign up dengan email (tidak perlu kartu kredit!)
- Masuk ke **"API Keys"** → Klik **"Create API Key"**
- **Copy** key yang muncul

### 2️⃣ Masukkan API Key ke Aplikasi
Modal untuk input API key sudah muncul di layar Anda! 
- **Paste** API key yang sudah dicopy
- Klik **"Save"**
- ✅ Selesai!

### 3️⃣ Test AI
- Klik tombol **AI Assistant** (floating button di kanan bawah)
- Tanyakan: _"Koleksi apa saja yang ada di museum?"_
- AI akan menjawab! 🎉

---

## 📝 Detail Lengkap

### Mengapa Perlu API Key?

AI Assistant menggunakan **Groq AI** (AI super cepat dan gratis) untuk menjawab pertanyaan pengunjung berdasarkan data museum Anda. API key adalah "kunci" untuk mengakses layanan AI tersebut.

### Berapa Biayanya?

**100% GRATIS** untuk museum! 
- Free tier: 14,400 requests/hari
- Cukup untuk ratusan pengunjung per hari
- Tidak perlu kartu kredit untuk daftar

### Apa yang Bisa Dijawab AI?

AI dapat menjawab pertanyaan tentang:
✅ Koleksi museum (nama, lokasi, deskripsi, sejarah)
✅ Jam operasional & informasi museum
✅ Kategori ruang pameran
✅ Materi edukasi
✅ FAQ yang Anda tambahkan di Admin Panel

### Bagaimana Jika Tidak Input API Key?

Aplikasi tetap berfungsi dengan **mode offline**:
- Menggunakan sistem keyword matching sederhana
- Bisa menjawab pertanyaan dasar
- Tidak sepintar AI, tapi tetap helpful

---

## 🎓 Cara Mendaftar Groq (Step by Step)

### Langkah 1: Buka Website Groq
1. Buka browser
2. Ketik: **console.groq.com**
3. Klik **"Sign Up"** atau **"Get Started"**

### Langkah 2: Buat Akun
Pilih salah satu:
- **Sign up with Google** (tercepat) ← Recommended
- Sign up dengan email biasa

Jika pakai email biasa:
1. Isi email & password
2. Cek inbox untuk email verifikasi
3. Klik link verifikasi

### Langkah 3: Buat API Key
1. Setelah login, lihat **sidebar kiri**
2. Klik **"API Keys"**
3. Klik tombol **"Create API Key"**
4. Beri nama (misalnya: "Museum Lambung Mangkurat")
5. Klik **"Submit"** atau **"Create"**
6. **PENTING**: Copy key yang muncul dan simpan di tempat aman!
   ⚠️ Key hanya ditampilkan sekali saja!

### Langkah 4: Input ke Aplikasi
1. Kembali ke aplikasi museum Anda
2. Modal input API key sudah terbuka
3. **Paste** API key di kolom yang tersedia
4. Klik **"Save"**

### Langkah 5: Verifikasi
1. Refresh halaman (F5)
2. Klik tombol AI Assistant (kanan bawah)
3. Ketik: "Halo, apa kabar?"
4. Jika AI menjawab → **Berhasil!** ✅
5. Jika muncul error → Cek troubleshooting di bawah

---

## 🔧 Troubleshooting

### ❌ "API Error: 401" atau "Unauthorized"
**Penyebab**: API key salah atau tidak valid
**Solusi**:
1. Pastikan Anda copy API key lengkap (tidak ada spasi di awal/akhir)
2. Buat API key baru di console Groq
3. Input ulang ke aplikasi

### ❌ "API Error: 429" atau "Rate Limit"
**Penyebab**: Terlalu banyak request dalam waktu singkat
**Solusi**:
1. Tunggu beberapa menit
2. Coba lagi
3. Jika sering terjadi, pertimbangkan upgrade plan di Groq

### ❌ "Network Error" atau "Failed to Fetch"
**Penyebab**: Tidak ada koneksi internet
**Solusi**:
1. Cek koneksi internet
2. Refresh halaman
3. Aplikasi akan otomatis pakai mode offline

### ❌ AI menjawab tidak sesuai/kurang akurat
**Penyebab**: Knowledge base masih sedikit
**Solusi**:
1. Login ke Admin Panel (klik 5x logo)
2. Buka tab **"AI KB"**
3. Tambah banyak Q&A tentang museum
4. Semakin banyak data → semakin pintar AI!

### ❌ Tombol AI Assistant tidak muncul
**Penyebab**: Belum registrasi atau sedang di admin panel
**Solusi**:
1. Pastikan sudah registrasi sebagai pengunjung
2. Logout dari admin panel jika sedang login admin
3. Check console browser (F12) untuk error

---

## 💡 Tips & Trik

### Membuat AI Lebih Pintar
1. **Tambah Knowledge Base** di Admin Panel → AI KB
2. **Update data koleksi** dengan deskripsi lengkap
3. **Isi materi edukasi** dengan konten yang kaya
4. **Kategorisasi Q&A** untuk organisasi lebih baik

### Pertanyaan yang Bagus untuk Test
Coba tanyakan:
- "Koleksi apa saja yang ada di Ruang Induk Atas?"
- "Ceritakan tentang sejarah museum"
- "Ada artifact dari zaman berapa saja?"
- "Bagaimana cara mengunjungi museum?"

### Menjaga API Key Aman
✅ **DO:**
- Simpan API key di tempat aman (password manager)
- Jangan share API key di public
- Gunakan key berbeda untuk dev dan production

❌ **DON'T:**
- Commit API key ke Git/GitHub
- Share screenshot yang ada API key
- Pakai API key yang sama untuk banyak project

---

## 📚 Resources

### Link Penting
- **Groq Console**: https://console.groq.com
- **Groq Documentation**: https://console.groq.com/docs
- **Groq Pricing**: https://groq.com/pricing (untuk upgrade jika perlu)

### File Dokumentasi Lain
- `AI_ASSISTANT_README.md` - Dokumentasi lengkap fitur AI
- `FITUR_BARU_AI_ASSISTANT.md` - Changelog dan features

### Admin Panel
- **Login**: Klik 5x pada logo museum
- **Username**: `muslam2025`
- **Password**: `museum2024`

---

## ✅ Checklist Setup

Gunakan checklist ini untuk memastikan semua sudah benar:

- [ ] Sudah daftar akun Groq
- [ ] Sudah buat API key
- [ ] Sudah copy API key
- [ ] Sudah input API key ke aplikasi
- [ ] Sudah refresh halaman
- [ ] Tombol AI Assistant muncul
- [ ] AI bisa menjawab pertanyaan test
- [ ] Sudah tambah minimal 5 Q&A di knowledge base
- [ ] Sudah test dengan berbagai pertanyaan

---

## 🎉 Selamat!

Jika semua checklist sudah ✅, berarti AI Assistant Anda sudah **online dan siap digunakan**!

Pengunjung museum sekarang bisa:
- Bertanya tentang koleksi
- Mencari informasi museum
- Belajar tentang sejarah & budaya
- Mendapat jawaban instan 24/7

**Next Steps:**
1. Tambah lebih banyak Q&A di Admin Panel
2. Update data koleksi dengan deskripsi lengkap
3. Test dengan berbagai pertanyaan
4. (Opsional) Ganti character animasi dengan karakter custom Anda

---

**Happy Museum-ing! 🏛️✨**

Dibuat dengan ❤️ untuk Museum Lambung Mangkurat  
© 2025
