# Assets Folder

Folder ini berisi file-file media untuk aplikasi Health Buddy.

## File yang Diperlukan

### 1. `hero-illustration.png` (WAJIB)
- **Untuk**: Hero section di halaman Beranda (Dashboard)
- **Ukuran yang disarankan**: 400x400px atau 500x500px
- **Format**: PNG, JPG, atau WebP
- **Deskripsi**: Gambar ilustrasi terkait kesehatan mental/fisik/assessment
- **Tempat penyimpanan**: `assets/hero-illustration.png`

**Cara menggunakan:**
1. Download atau buat gambar ilustrasi Anda sendiri
2. Simpan dengan nama `hero-illustration.png` di folder `assets/`
3. Jika gambar Anda memiliki nama berbeda, edit file `dashboard.html`:
   - Cari: `<img src="assets/hero-illustration.png" ...`
   - Ganti dengan: `<img src="assets/[nama-file-anda]" ...`

### 2. `tenang.mp3` (WAJIB)
- Audio untuk fitur Ruang Tenang
- Format: MP3
- Durasi: 3-10 menit (disarankan)

## Catatan Penting
- Gunakan gambar berkualitas tinggi untuk hasil terbaik
- Pastikan ukuran file tidak terlalu besar (< 500KB) untuk performa optimal
- Untuk responsive design, gunakan gambar dengan rasio aspek square (1:1) atau landscape (16:9)
