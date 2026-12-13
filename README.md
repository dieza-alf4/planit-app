# PlanIt: Perencana dan Pemantau Belajar Berbasis Prioritas Otomatis untuk Mahasiswa

Aplikasi web frontend interaktif untuk membantu mahasiswa memprioritaskan tugas kuliah secara objektif, menyusun jadwal belajar mingguan otomatis berdasarkan jam kosong, dan memantau progres penyelesaian tugas.

## Fitur Utama

### 1. Perhitungan Prioritas Otomatis & Transparansi (F1)
Menghitung skor prioritas setiap tugas secara otomatis dengan rumus:

```text
Skor = (Bobot Nilai % × Faktor Urgensi) + (5 × Skala Kesulitan 1–3)
```

- **Faktor Urgensi** berdasarkan sisa tenggat:
  - `≤ 1 hari` : `3.0`
  - `2–3 hari` : `2.5`
  - `4–7 hari` : `2.0`
  - `8–14 hari` : `1.5`
  - `> 14 hari` : `1.0`
- **Kategori Prioritas**:
  - **Kritis**: Skor `≥ 60`
  - **Penting**: Skor `30–59`
  - **Aman**: Skor `< 30`
- Dilengkapi panel **Alasan** dan pratinjau langsung 4 langkah perhitungan agar mahasiswa memahami mengapa sebuah tugas berada di urutan prioritas tertentu.

### 2. Jadwal Belajar Mingguan Otomatis (F2)
- Pengaturan **Jam Kosong** per hari (`Sen`–`Min`) dan batas jam belajar harian (default `4 jam/hari`).
- Alokasi sesi belajar otomatis dimulai dari tugas dengan skor prioritas tertinggi.
- **Peringatan Beban Berlebih** otomatis muncul jika total kebutuhan jam belajar melebihi kapasitas jam kosong yang tersedia.

### 3. Dashboard Progres & Pengingat (F3)
- Ringkasan metrik: **Selesai**, **Terlambat**, dan **Berisiko terlambat**.
- Visualisasi grafik SVG interaktif: **Bar Chart** (*Tugas selesai per pekan*) dan **Doughnut Chart** (*Status tugas*).
- Pengaturan toggle **Pengingat H-3** dan **Pengingat H-1** beserta daftar notifikasi aktif.

## Struktur Proyek

```text
├── index.html          # Halaman utama & kerangka sidebar navigasi
├── css/
│   └── styles.css      # Design system (Poppins, Material Symbols Rounded, palet warna)
├── js/
│   ├── priority.js     # Logika perhitungan skor prioritas (F1)
│   ├── scheduler.js    # Algoritma alokasi jadwal mingguan (F2)
│   ├── store.js        # Data awal, persistensi localStorage, & statistik (F3)
│   ├── charts.js       # Komponen grafik SVG Bar & Doughnut
│   └── app.js          # Pengontrol UI & navigasi antar layar
└── test/
    └── logic.test.js   # Unit test logika F1, F2, F3, dan rendering grafik
```

## Cara Menjalankan

### Membuka Aplikasi di Browser
Karena aplikasi berjalan sepenuhnya di sisi klien (*client-side*), Anda dapat langsung:
1. Membuka file `index.html` di browser (klik ganda di File Explorer atau gunakan **Live Server**).
2. Untuk mengembalikan data contoh awal kapan saja, klik tombol **Keluar** di pojok kiri bawah sidebar → **Reset Data Demo**.

### Menjalankan Unit Test
Pastikan Node.js terpasang, lalu jalankan:

```powershell
node test/logic.test.js
```
