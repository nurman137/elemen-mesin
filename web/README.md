# Web Belajar Elemen Mesin

Web statis (HTML + CSS + JavaScript, tanpa build) untuk belajar perhitungan elemen mesin secara bertahap.

## Menjalankan
Buka `index.html` di browser, atau jalankan server lokal:

    cd web && python3 -m http.server 8000     # lalu buka http://localhost:8000

## Isi saat ini (44 materi, lengkap sesuai seluruh sheet Excel)
Poros · Baut · Roda gigi lurus · Bantalan gelinding · Pasak · Pegas tekan · Sabuk datar · Sabuk-V · Rantai · Pegas tarik · Pegas torsi · Las sudut · Balok · Roda gigi miring · Roda gigi kerucut · Roda gigi cacing · Bantalan luncur · Kopling · Pegas cakram · Rem · Planetari · Sabuk timing · Poros luwes · Cam · Batang torsi · Ulir daya · Poros engkol · Roda gila · Paku keling · Sambungan tekan · Spline · Pena · Las tumpul · Las torsi · Bantalan lanjutan · Pelumasan · Getaran · Bejana tekan · Poros transmisi (fatigue) · Roda gigi multi-tahap · Pegas majemuk · Baut dinamis · Naf kerucut · Pegas kerucut.

## Struktur
- `index.html` – kerangka halaman
- `figures1.js`, `figures2.js` – ilustrasi SVG semua materi (primitif panah, dimensi, gigi, pegas)
- `style.css` – tampilan (mendukung mode gelap & ponsel)
- `app.js` – mesin render: input → langkah hitung → ilustrasi → kesimpulan
- `quiz.js` – kuis per materi: soal acak, pengecekan jawaban, dan answer key (langkah perhitungan lengkap)
- `modules.js`, `modules2.js`, `modules3.js`, `modules4.js`, `modules5.js` – data materi (rumus, substitusi angka, ilustrasi SVG, pemeriksaan)

## Menambah materi baru
Di `modules.js`, tambahkan `MODULES.push({...})` dengan kolom:
`id, cat, title, summary, concept, inputs[], steps[], checks[], conclude(), svg(v,r)`.
Tiap langkah punya `rows` (rumus + `sub` substitusi + `calc`) dan `hl` (nama grup ilustrasi yang disorot,
yaitu elemen SVG dengan `G('nama', ...)`). Salin modul yang ada sebagai contoh.
