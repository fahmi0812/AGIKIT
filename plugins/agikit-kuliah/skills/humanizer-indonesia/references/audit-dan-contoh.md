# Audit Suntingan Model Lain, Catatan Detektor & Contoh Penuh

## 1. Mengaudit Berkas yang Sudah Disunting Model Lain

Dipakai ketika penulis membawa naskah hasil suntingan model lain untuk diperiksa. Pekerjaannya **bukan menulis ulang**, melainkan memisahkan perbaikan bahasa yang sah dari kerusakan substansi (penghapusan paragraf, angka, persamaan, atau sitasi).

### Urutan Kerja

1. Minta atau cari **berkas versi lama** sebagai pembanding (tanpa pembanding, audit penuh tidak mungkin).
2. Bandingkan secara sistematis menggunakan 11 pemeriksaan di bawah.
3. Laporkan temuan dalam tabel sebelum/sesudah dan **tanyakan keputusan wewenang penulis** (istilah baru, judul bagian, format persamaan).
4. Pertahankan perbaikan yang sah (personifikasi hilang, register naik, pembuka monoton hilang, variasi panjang kalimat membaik).

### Sebelas Pemeriksaan Wajib

1. **Blok kode:** ekstrak semua blok berpagar dan bandingkan persis (termasuk indentasi).
2. **Angka:** normalkan desimal (`0{,}5` → `0,5`) lalu bandingkan himpunan angkanya; angka hilang biasanya berarti kalimatnya terhapus.
3. **Rujukan silang:** hitung `Persamaan`, `Program`, `Tabel`, `Gambar`, dan sitasi tahun—jumlahnya tidak boleh berkurang.
4. **Cacah paragraf per bagian:** pastikan tidak ada paragraf yang hilang diam-diam.
5. **Kalimat bersitasi:** verifikasi bahwa makna temuan pustaka tidak bergeser saat diringkas.
6. **Istilah baru:** cek konsistensi istilah lintas dokumen/bab bersaudara.
7. **Judul bagian:** perubahan judul memengaruhi daftar isi dan slide—konfirmasikan ke penulis.
8. **Persamaan terpampang (`$$` / `\begin{equation}`):** jangan biarkan model memecah hitungan sebaris tanpa persetujuan.
9. **Persen dan satuan:** ikuti konvensi dokumen (*persen* vs `%`), hindari merusak atribut gambar seperti `{width=85%}`.
10. **Struktur daftar:** jaga baris kosong sebelum daftar bernomor dan hindari memutus sub-butir `(a)(b)(c)`.
11. **Kepadatan kata pemadat:** periksa apakah kata seperti *itu*, *akan*, *dapat* terhapus massal.

---

## 2. Catatan Objektif tentang Detektor AI Pihak Ketiga

- **Aturan utama: suara dan akurasi penulis menang atas skor detektor.** Jangan menyunting teks demi mengejar skor detektor jika mengorbankan kejelasan atau gaya penulis.
- **Pilah temuan detektor secara kritis:**
  - *Perbaiki* jika prosa memang lebih mampat daripada tulisan manusia alami atau pembuka kalimat seragam berderet.
  - *Abaikan* peringatan tentang *technical jargon*, *overly formal/impersonal tone* pada naskah akademik, atau *sophisticated clarity* (itu memang tuntutan register ilmiah).
- Keluarkan blok metadata (judul, afiliasi, daftar pustaka) sebelum memindai teks di detektor eksternal (`scripts/metrik.py` sudah mengeluarkannya otomatis).
- Jangan pernah menyisipkan salah ketik atau cacat sintaks dengan sengaja.

---

## 3. Contoh Sebelum dan Sesudah

### Contoh 1: Pembuka Kosmik, Verba Ringan & Klaim Tanpa Batas

**Masukan:**
> Dalam era perkembangan teknologi nuklir yang semakin pesat, baterai nuklir merupakan salah satu inovasi yang memegang peranan penting. Teknologi ini melakukan pemanfaatan terhadap proses peluruhan bahan radioaktif, yang mana hal ini memberikan pengaruh terhadap dihasilkannya arus listrik searah. Berbagai keunggulan seperti efisiensi, keandalan, dan umur pakai yang panjang menjadikannya solusi yang menjanjikan untuk masa depan energi.

**Revisi akhir:**
> Pada baterai nuklir tidak digunakan reaksi fisi, melainkan peluruhan bahan radioaktif. Peluruhan itu melepaskan elektron yang menumbuk semikonduktor dan menghasilkan arus searah. Keunggulannya ada pada umur pakai, karena sebagian jenis bertahan sampai puluhan tahun. Efisiensinya sendiri masih rendah.

### Contoh 2: Kalke yang Lolos Metrik Kuantitatif

**Sebelum:**
> Enam teknologi pemungkin pada Gambar 3.12 adalah eksoskeleton, teknologi aditif, jaringan 5G dan seterusnya, realitas campuran, rantai blok industri, dan pesawat nirawak. Rantai blok industri memungkinkan asal-usul dan riwayat sebuah komponen ditelusuri, dan ketertelusuran itulah syarat agar sebuah komponen bekas dapat dipercaya untuk dipakai ulang atau diremanufaktur.

**Sesudah:**
> Gambar 3.12 menyajikan enam teknologi pendukung utama: eksoskeleton, manufaktur aditif, jaringan 5G dan generasi berikutnya, realitas campuran, rantai blok industri, serta pesawat nirawak. Sementara itu, rantai blok industri merekam riwayat serta asal-usul komponen sehingga keduanya dapat ditelusuri, dan ketertelusuran itu menjadi prasyarat bagi penggunaan ulang maupun proses remanufaktur.

*(Perubahan: daftar setelah titik dua, verba tindakan nyata, dan klaim "menjamin/dipercaya" diturunkan menjadi "merekam sehingga dapat ditelusuri" agar akurat secara teknis.)*

### Contoh 3: Personifikasi & Pembuka Monoton

**Sebelum:**
> Bacalah tabel itu dari atas ke bawah dan Anda akan melihat pola yang khas. Pada ambang 0,70 model sangat berhati-hati. Ia hanya menyalakan 23 alarm dan semuanya benar, sehingga presisinya sempurna. Pada ambang 0,10 model berubah menjadi sangat cerewet, karena ia menangkap 60 dari 68 kegagalan tetapi membayar keberanian itu dengan 87 alarm palsu.

**Sesudah:**
> Pada Tabel 5.3 dapat kita lihat kompromi antara presisi dan *recall* pada setiap ambang. Pada ambang 0,70, model bekerja sangat konservatif karena dari 23 peringatan yang dikeluarkan, semuanya adalah kegagalan aktual sehingga presisi mencapai 1,0000. Akibatnya, ada 45 kasus kegagalan yang terlewat dan *recall* hanya 0,3382. Sebaliknya, jika ambang diturunkan ke 0,10, model akan bekerja jauh lebih agresif dan berhasil menangkap 60 dari 68 kegagalan (*recall* 0,8824), tetapi juga menghasilkan 87 alarm palsu. Karena itu, presisinya turun menjadi 0,4082.
