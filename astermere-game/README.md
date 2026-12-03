# Aster Mere — The Verdant Remedy

Game 2D browser bertema kehidupan desa, pertanian, eksplorasi, dan peracikan ramuan. Proyek ini dibuat dengan HTML, CSS, JavaScript murni, dan Canvas 2D. Seluruh grafis dunia digambar secara prosedural, sehingga tidak memerlukan aset gambar eksternal atau proses build.

## Menjalankan game

1. Ekstrak folder proyek.
2. Buka `index.html` menggunakan browser modern (Chrome, Edge, Firefox, atau Safari).
3. Game dapat dimainkan langsung. Untuk lingkungan yang membatasi `file://` atau penyimpanan lokal, jalankan server statis dari folder proyek, misalnya:

   ```bash
   python -m http.server 8000
   ```

   Lalu buka `http://localhost:8000`.

## Kontrol

| Kontrol | Fungsi |
|---|---|
| WASD / tombol panah | Bergerak |
| E / Enter | Berinteraksi, mengambil bahan, berbicara |
| 1 | Cangkul — olah petak kebun |
| 2 | Benih — tanam di petak yang sudah diolah |
| 3 | Penyiram — siram tanaman |
| 4 | Panen — ambil Sunroot matang |
| Shift | Bergerak lebih cepat |
| Tombol arah di layar | Kontrol sentuh pada ponsel/tablet |

## Fitur pada build 0.1.0

- Dunia top-down dengan kamera mengikuti pemain, empat bangunan, jalur desa, pepohonan, kolam, dan area kebun.
- Tiga NPC dengan dialog dan permintaan: Mira, Tomas, dan Elowen.
- Sistem foraging untuk Moonleaf, Emberroot, dan Dewblossom.
- Sistem kebun: mencangkul, menanam, menyiram, pertumbuhan lintas hari, dan panen Sunroot.
- Meja racik dengan dua resep: Healing Draught dan Focus Tonic.
- Kios untuk membeli benih dan bahan ramuan.
- Siklus waktu, cuaca, energi, koin, quest, jurnal, inventaris, serta peta mini.
- Simpan otomatis menggunakan `localStorage`, tombol simpan manual, dan reset progres.
- Layout responsif untuk desktop dan ponsel.

## Catatan teknis

- Tidak menggunakan framework atau library game eksternal.
- Tidak memuat aset pihak ketiga; ilustrasi dibuat dengan Canvas API.
- Data progres tersimpan di browser/perangkat yang sama melalui `localStorage`.
- Build ini merupakan vertical slice yang dapat dimainkan, bukan game komersial penuh. Audio, animasi sprite frame-by-frame, interior bangunan, lebih banyak quest, dan konten cerita lanjutan belum termasuk.
