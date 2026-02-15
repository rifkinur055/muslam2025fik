# 🤖 FITUR BARU: Asisten AI Museum Virtual

## Apa yang Baru? ✨

Aplikasi Museum Lambung Mangkurat Anda sekarang dilengkapi dengan **Asisten AI Virtual** yang dapat menjawab pertanyaan pengunjung secara otomatis!

## Cara Menggunakan (Untuk Pengunjung) 👥

1. **Registrasi sebagai pengunjung** terlebih dahulu
2. Lihat **tombol floating berwarna kuning** di pojok kanan bawah dengan ikon robot 🤖
3. **Klik tombol** tersebut untuk membuka chatbot
4. **Ketik pertanyaan** Anda tentang museum (atau pilih dari suggested questions)
5. AI akan menjawab berdasarkan data museum yang ada!

### Contoh Pertanyaan:
- "Jam berapa museum buka?"
- "Koleksi apa saja yang ada di museum?"  
- "Berapa harga tiket masuk?"
- "Boleh foto di dalam museum?"
- "Bagaimana cara ke museum?"

## Cara Mengelola (Untuk Admin) 👨‍💼

### 1. Login ke Admin Panel
- Klik **5x pada logo** museum
- Username: `muslam2025`
- Password: `museum2024`

### 2. Buka Tab "AI KB" (AI Knowledge Base)
- Tab baru dengan ikon **Brain** 🧠
- Di sini Anda bisa mengelola database pertanyaan & jawaban

### 3. Tambah Data Q&A
- Klik **"Tambah Q&A Baru"**
- Isi **Pertanyaan** yang sering ditanyakan pengunjung
- Isi **Jawaban** yang lengkap dan informatif
- (Opsional) Tambahkan **Kategori** (misalnya: "Informasi Umum", "Koleksi", "Fasilitas")
- Pastikan **checkbox "Aktif"** tercentang agar AI menggunakan data ini
- Klik **"Simpan"**

### 4. Edit/Hapus Q&A
- Klik tombol **pensil** untuk edit
- Klik tombol **trash** untuk hapus
- Anda bisa **nonaktifkan** Q&A tanpa menghapusnya

## Data Default yang Sudah Tersedia 📚

Sistem sudah dilengkapi dengan **10 Q&A default** tentang:
- ✅ Jam operasional
- ✅ Harga tiket (GRATIS!)
- ✅ Koleksi museum
- ✅ Cara ke lokasi
- ✅ Fasilitas yang tersedia
- ✅ Aturan foto
- ✅ Sejarah nama "Lambung Mangkurat"
- ✅ Layanan pemandu
- ✅ Penyewaan ruang
- ✅ Kesesuaian untuk anak-anak

## Mode Operasi AI 🔄

### Mode 1: Dengan API Key (Paling Pintar) 🌟
- Menggunakan Groq AI atau Google Gemini
- Jawaban lebih natural dan kontekstual
- **Gratis untuk development**
- Baca panduan di `/AI_ASSISTANT_README.md` untuk setup

### Mode 2: Offline/Fallback (Tanpa API Key) 💡
- Sistem otomatis menggunakan keyword matching
- Tidak sepintar AI tapi tetap bisa menjawab
- **Tidak perlu setup apapun**
- Sudah aktif by default

**Catatan**: Bahkan tanpa API key, asisten tetap berfungsi menggunakan fallback response!

## Tips Membuat Knowledge Base yang Efektif 💪

### ✅ Yang Harus Dilakukan:
1. Tulis pertanyaan seperti pengunjung bertanya (natural language)
2. Berikan jawaban yang **lengkap, jelas, dan ramah**
3. Gunakan emoji untuk membuat jawaban lebih hidup ✨
4. Kategorisasi berdasarkan topik
5. Update berkala sesuai pertanyaan yang sering muncul

### ❌ Yang Harus Dihindari:
1. Jawaban terlalu singkat atau ambigu
2. Menggunakan istilah teknis tanpa penjelasan
3. Duplikasi Q&A yang sama
4. Jawaban yang sudah tidak relevan (nonaktifkan saja)

## Context yang Digunakan AI 🧠

AI akan menggunakan data dari:
- ✅ **Semua koleksi** museum yang ada di database
- ✅ **Kategori ruang** museum
- ✅ **Materi edukasi** yang tersedia
- ✅ **Informasi museum** (jam buka, lokasi, kontak, dll)
- ✅ **Knowledge Base Q&A** yang Anda input
  
Semakin lengkap data museum Anda, **semakin pintar AI**!

## Mengganti Karakter Animasi 🎨

Saat ini chatbot menggunakan placeholder ikon robot sederhana. Anda bisa:
- Ganti dengan **karakter custom** Anda sendiri
- Gunakan **GIF animasi**
- Implementasi **Lottie animation**
- Atau **3D character**

Baca panduan detail di `/AI_ASSISTANT_README.md` bagian "Mengganti Karakter Animasi"

## FAQ Singkat ❓

**Q: Apakah harus pakai API key?**  
A: Tidak! Sistem tetap berfungsi tanpa API key (mode fallback).

**Q: Berapa biayanya?**  
A: Groq API **GRATIS** untuk development. Google Gemini juga ada free tier.

**Q: AI tidak menjawab dengan benar?**  
A: Tambahkan lebih banyak Q&A di Knowledge Base. Data lebih banyak = AI lebih pintar.

**Q: Bisa pakai bahasa lain selain Indonesia?**  
A: Bisa! Tinggal tulis Q&A dalam bahasa yang Anda inginkan.

**Q: Bagaimana cara melihat pertanyaan apa saja yang ditanyakan pengunjung?**  
A: Saat ini usage_count akan track berapa kali Q&A digunakan (fitur tracking bisa dikembangkan lebih lanjut).

## Struktur File 📁

```
/components/
  ├── AIAssistant.tsx          # Komponen chatbot utama
  └── MuseumDataContext.tsx    # Data management (termasuk Knowledge Base)

/components/AdminPanel.tsx      # Tab "AI KB" ada di sini

/AI_ASSISTANT_README.md         # Dokumentasi lengkap (English)
/FITUR_BARU_AI_ASSISTANT.md     # File ini (Bahasa Indonesia)
/.env.example                   # Template untuk API key
```

## Roadmap & Ide Pengembangan 🚀

Fitur yang bisa ditambahkan di masa depan:
- 📊 Analytics: track pertanyaan yang sering ditanyakan
- 🗣️ Voice input untuk chatbot
- 🌍 Multi-language support
- 📱 WhatsApp integration
- 🎨 Custom character animation yang lebih interaktif
- 📧 Export chat history
- 🤖 Learning dari feedback pengunjung

## Dukungan 💬

Jika ada pertanyaan atau butuh bantuan:
1. Baca `/AI_ASSISTANT_README.md` untuk panduan teknis lengkap
2. Check console browser (F12) untuk error messages
3. Lihat kode di `/components/AIAssistant.tsx`

---

**Selamat mencoba fitur AI Assistant! 🎉**

Semoga fitur ini membuat pengalaman pengunjung museum lebih interaktif dan informatif!

---

*Dibuat untuk Museum Lambung Mangkurat*  
*Demo Implementasi ERD & DFD dengan AI Integration*  
*© 2025 - Muslims2025*
