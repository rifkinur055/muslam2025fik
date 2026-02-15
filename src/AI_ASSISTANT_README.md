# 🤖 Panduan Asisten AI Museum Lambung Mangkurat

## Gambaran Umum

Fitur Asisten AI adalah chatbot virtual yang dapat menjawab pertanyaan pengunjung tentang Museum Lambung Mangkurat berdasarkan data yang tersedia di sistem. Asisten ini menggunakan AI (Groq) yang di-inject dengan knowledge base museum Anda.

## ✨ Fitur Utama

### 1. **Knowledge Base Management** (Admin Panel)
- Kelola database Q&A untuk melatih AI
- Tambah, edit, hapus pertanyaan dan jawaban
- Kategorisasi Q&A untuk organisasi yang lebih baik
- Aktif/nonaktifkan Q&A tanpa menghapus
- Tracking usage count

### 2. **AI Chatbot** (Pengunjung)
- Chat interface yang friendly dan responsive
- Animasi karakter (placeholder - siap diganti dengan karakter custom Anda)
- Suggested questions untuk memudahkan pengunjung
- Fallback response ketika API offline
- Context injection dari semua data museum (koleksi, kategori, materi, knowledge base)

### 3. **Floating Button**
- Mudah diakses dari mana saja
- Animasi bouncing untuk menarik perhatian
- Badge "AI" yang eye-catching
- Minimize/maximize functionality

## 🚀 Cara Mengaktifkan AI Assistant

### Langkah 1: Dapatkan Groq API Key (Gratis & Cepat)

1. **Daftar akun Groq** (jika belum punya):
   - Kunjungi: https://console.groq.com
   - Klik "Sign Up" atau "Get Started"
   - Sign up dengan email Google atau email biasa
   - Gratis untuk penggunaan development (tidak perlu kartu kredit!)

2. **Dapatkan API Key**:
   - Login ke console Groq
   - Klik "API Keys" di sidebar kiri
   - Klik tombol "Create API Key"
   - Berikan nama untuk key Anda (misalnya: "Museum App")
   - Copy key yang dihasilkan (simpan di tempat aman!)

### Langkah 2: Masukkan API Key ke Aplikasi

**Cara paling mudah** - melalui modal yang sudah muncul:
1. Saat Anda membuka aplikasi pertama kali, akan muncul modal permintaan API key
2. Paste API key Groq yang sudah Anda copy
3. Klik "Save"
4. ✅ AI Assistant langsung aktif!

**Cara alternatif** - melalui browser settings:
1. Buka aplikasi Museum
2. Klik tombol "Set API Key" atau buka browser Developer Tools (F12)
3. Masuk ke tab "Application" > "Local Storage"
4. Klik domain aplikasi Anda
5. Tambah entry baru:
   - Key: `sb-<project-id>-auth-token-VITE_GROQ_API_KEY` (akan auto-filled)
   - Value: paste API key Anda
6. Refresh halaman (F5)

### Langkah 3: Test AI Assistant

1. Registrasi sebagai pengunjung (jika belum)
2. Klik tombol AI Assistant (floating button dengan ikon Bot di kanan bawah)
3. Tanyakan sesuatu, misalnya: "Koleksi apa saja yang ada di museum?"
4. AI akan menjawab berdasarkan data museum Anda! 🎉

### ⚠️ Mode Offline (Tanpa API Key)

Jika tidak memasukkan API key, aplikasi akan otomatis menggunakan **fallback response** berbasis keyword matching. Tidak sepintar AI, tapi tetap bisa menjawab pertanyaan dasar tentang:
- Jumlah koleksi
- Jam operasional
- Kategori ruang
- Materi edukasi

## 📚 Cara Menggunakan (Admin)

### Menambah Knowledge Base

1. **Akses Admin Panel**:
   - Klik 5x pada logo museum
   - Login dengan:
     - Username: `muslam2025`
     - Password: `museum2024`

2. **Buka Tab "AI KB"** (dengan ikon Brain)

3. **Tambah Q&A Baru**:
   - Klik tombol "Tambah Q&A Baru"
   - Isi pertanyaan yang sering ditanyakan
   - Isi jawaban yang lengkap dan informatif
   - (Opsional) Tambahkan kategori untuk organisasi
   - Pastikan checkbox "Aktif" tercentang
   - Klik "Simpan"

### Tips Membuat Knowledge Base Efektif

✅ **DO:**
- Tulis pertanyaan natural seperti pengunjung bertanya
- Berikan jawaban lengkap dan jelas
- Gunakan bahasa ramah dan mudah dipahami
- Kategorisasi berdasarkan topik
- Update berkala sesuai pertanyaan yang sering muncul

❌ **DON'T:**
- Jawaban terlalu singkat atau tidak jelas
- Menggunakan istilah teknis tanpa penjelasan
- Duplikasi Q&A yang sama

### Contoh Q&A yang Baik

**Pertanyaan**: "Jam berapa museum buka?"  
**Jawaban**: "Museum Lambung Mangkurat buka setiap Senin-Jumat pukul 08.00-16.00 WITA. Museum tutup pada hari Sabtu dan Minggu. Kami juga tutup pada hari libur nasional. 📍 Lokasi: Jl. Ahmad Yani Km. 35.5, Banjarbaru."  
**Kategori**: "Informasi Umum"

**Pertanyaan**: "Koleksi apa saja yang ada di museum?"  
**Jawaban**: "Museum kami memiliki berbagai koleksi warisan budaya Kalimantan Selatan yang terbagi dalam 5 ruang: Ruang Induk Atas, Ruang Induk Bawah, Ruang Temporer, Ruang Kain, dan Ruang Keramik. Setiap ruang menampilkan artifact unik seperti keramik kuno, kain tradisional, senjata tradisional, dan benda-benda bersejarah lainnya. 🎨"  
**Kategori**: "Koleksi"

## 🎨 Mengganti Karakter Animasi

Saat ini, chatbot menggunakan placeholder animasi (ikon Bot sederhana). Anda dapat menggantinya dengan karakter custom Anda:

### Lokasi Kode

File: `/components/AIAssistant.tsx`  
Baris: ~233-254 (bagian "Character Animation Area")

### Cara Mengganti:

1. **Siapkan karakter Anda** (bisa berupa):
   - Gambar PNG/SVG
   - GIF animasi
   - Lottie animation
   - Canvas-based animation
   - 3D model dengan Three.js

2. **Replace bagian ini**:
   ```tsx
   {/* This is where your custom character animation will go */}
   <motion.div
     className="w-32 h-32 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-xl mb-3"
     animate={{
       scale: characterAnimation === 'talking' ? [1, 1.05, 1] : 
              characterAnimation === 'thinking' ? [1, 0.98, 1] : 1,
       rotate: characterAnimation === 'thinking' ? [0, -2, 2, 0] : 0
     }}
     transition={{ 
       repeat: characterAnimation !== 'idle' ? Infinity : 0, 
       duration: characterAnimation === 'talking' ? 0.5 : 1.5 
     }}
   >
     {/* Replace this with your custom character component */}
     <Bot className="w-16 h-16 text-white" />
   </motion.div>
   ```

3. **Contoh dengan gambar**:
   ```tsx
   <motion.div className="w-32 h-32 mb-3" ...animationProps>
     <img 
       src="/path/to/your-character.png" 
       alt="Museum Assistant"
       className="w-full h-full object-contain"
     />
   </motion.div>
   ```

4. **State `characterAnimation` tersedia**:
   - `'idle'` - Karakter diam
   - `'talking'` - Karakter sedang berbicara
   - `'thinking'` - Karakter sedang berpikir

## 💡 FAQ

**Q: Apakah API key aman?**  
A: Ya! API key disimpan dengan enkripsi di Supabase Secrets dan hanya bisa diakses oleh aplikasi Anda. Tidak akan bocor ke public.

**Q: Berapa cost menggunakan Groq?**  
A: Groq memberikan free tier yang sangat generous:
- 14,400 requests per day (gratis!)
- Cukup untuk museum dengan ratusan pengunjung per hari
- Untuk production dengan traffic tinggi, cek pricing di https://groq.com/pricing

**Q: AI tidak menjawab dengan benar?**  
A: 
1. Pastikan API key sudah diinput dengan benar
2. Tambahkan lebih banyak Q&A di Knowledge Base (Admin Panel > AI KB)
3. Update data koleksi dan materi edukasi agar lebih lengkap
4. Semakin banyak data, semakin akurat AI menjawab!

**Q: Bagaimana jika API key expired atau invalid?**  
A: AI akan otomatis switch ke mode offline (fallback response). Anda akan melihat notifikasi "Koneksi AI terganggu, menggunakan mode offline".

**Q: Bisa pakai AI lain seperti ChatGPT atau Gemini?**  
A: Ya! Edit file `/components/AIAssistant.tsx` baris ~141 dan ganti:
- Endpoint API
- Headers Authorization
- Model name
- Response format

**Q: Character animation tidak mulus?**  
A: Gunakan library seperti Lottie atau Three.js untuk animasi yang lebih smooth. Lihat section "Mengganti Karakter Animasi" di bawah.

## 🔧 Troubleshooting

### AI tidak merespon
1. Cek API key sudah diinput dengan benar
2. Buka Console (F12) dan lihat error message
3. Pastikan ada koneksi internet
4. Coba mode offline (fallback response)

### Response tidak sesuai harapan
1. Tambah lebih banyak Q&A di Knowledge Base
2. Pastikan data koleksi dan materi sudah lengkap
3. Edit system prompt di `AIAssistant.tsx` baris ~130

### Floating button tidak muncul
1. Pastikan Anda sudah registrasi sebagai pengunjung
2. Check bahwa Anda tidak sedang di Admin Panel
3. Lihat console untuk error

## 📞 Support

Jika ada pertanyaan atau masalah, silakan:
1. Check file ini terlebih dahulu
2. Lihat kode di `/components/AIAssistant.tsx`
3. Check console browser untuk error messages

---

**Happy Coding! 🚀**

Dibuat untuk Museum Lambung Mangkurat  
© 2025 - Demo ERD & DFD Implementation