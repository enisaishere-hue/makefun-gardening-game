[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/enisaishere-hue/makefun-gardening-game/rank.svg)](https://make.fun)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/enisaishere-hue/makefun-gardening-game/reward.svg)](https://make.fun)

# Kebun Musim — game berkebun

Game berkebun 2D yang dimainkan di browser desktop, dari file statis tanpa
build step dan tanpa network request. Tanam lima jenis tanaman di bedengan
4×3, siram dengan kaleng supaya tanah tetap lembap, dan panen sebelum musim
10 hari berakhir.

## Cara main

- Pilih benih (tombol 1–5 atau klik), klik petak kosong untuk menanam.
- Pilih Siram (W), klik petak untuk menyiram. Tanah yang lembap membuat
  tanaman tumbuh saat hari berakhir; tanah kering tidak menumbuhkan apa-apa,
  dan kelembapan terbawa antar hari.
- Akhiri Hari (Spasi): tanaman yang disiram tumbuh satu tahap.
- Klik tanaman bertanda PANEN!, lalu Jual Semua Panen.
- Bunga Matahari adalah tanaman musim: bonus +13 koin bila dipanen dalam
  musim yang sama. Labu paling lambat (6 hari) tapi paling mahal; bayam
  paling cepat (2 hari).

## Tanaman

| Tanaman | Hari panen | Benih | Jual |
| --- | --- | --- | --- |
| Bayam | 2 | 4 | 8 |
| Wortel | 3 | 6 | 13 |
| Tomat | 4 | 9 | 20 |
| Bunga Matahari (musim) | 5 | 12 | 26 + 13 bonus |
| Labu | 6 | 14 | 34 |

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Atau buka `game/index.html` langsung dari file — game jalan tanpa network
request sama sekali. Semua asset digambar dengan Canvas 2D (vanilla JS,
tanpa library luar).

## Struktur

- `game/index.html` — halaman game
- `game/styles.css` — tampilan halaman
- `game/js/crops.js` — katalog tanaman
- `game/js/garden.js` — state dan aturan main
- `game/js/render.js` — gambar bedengan, tanaman, dan si kebun
- `game/js/hud.js` — koin, kalender musim, dan inventaris
- `game/js/input.js` — klik mouse dan keyboard
- `game/js/main.js` — boot dan render loop
- `main.ts` — program penyerahan: menyalin `game/` dan `screenshots/`
  ke `/output` dan menulis `/output/dossier.json`
- `screenshots/` — 3–4 screenshot asli dari game ini

## Lisensi

MIT — lihat `LICENSE`.
