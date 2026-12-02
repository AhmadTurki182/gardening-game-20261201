# Taman Musim

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/AhmadTurki182/gardening-game-20261201/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/AhmadTurki182/gardening-game-20261201/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

Tanam, siram, panen — dan kalahkan musim dalam 28 hari. Sebuah game berkebun
lengkap yang berjalan seluruhnya di browser: tanpa build step, tanpa network
request, tanpa library. Buka `game/index.html` dari server statis mana pun
(atau jalankan `node serve.ts` lalu buka http://localhost:8080).

## Cara main

- **Klik benih di panel kiri (atau tombol 1–5)** — pilih benih, lalu klik
  bedengan kosong untuk menanam
- **W — Ember Siram** — klik bedengan untuk menyiram; tanaman hanya tumbuh
  cepat kalau tanahnya lembap, dan air terbawa ke hari berikutnya
- **H — Cangkul** — cabut gulma dan tanaman muda yang tidak diinginkan
- **Klik tanaman matang (berlabel PANEN!)** — masuk ke inventaris panen
- **JUAL PANEN** — jual semua hasil di panel kanan
- **N — Akhiri Hari** — tanaman tumbuh, tanah mengering, gulma bisa muncul

## Aturan

- **5 tanaman, jadwal berbeda:** Kangkung 2 hari, Wortel 3, Tomat 4, Cabai 5,
  Labu 6 — makin lama, makin mahal.
- **4 musim × 7 hari:** Semi, Panas, Gugur, Dingin. Tanaman favorit musim
  tumbuh 1,5x lebih cepat dan terjual +25%. Di musim dingin tomat dan cabai
  berhenti tumbuh; wortel tahan dingin.
- **Hujan musim semi** kadang membasahi semua bedengan gratis.
- **Gulma** muncul di bedengan kosong dan menyebar ke tetangganya — cabut
  sebelum memenuhi kebun.
- **Target: 1000 koin dalam 28 hari.** Raih target untuk menang.

## Fitur

- Bedengan 4×6 dengan tanaman di 4 tahap pertumbuhan yang terlihat berbeda
- Ember siram di tangan pekebun, inventaris benih dan panen, kalender musim
  di layar
- Air dan tanah yang terbawa antar hari, pilihan nyata antara tanam sekarang
  atau tunggu musim favorit
- Suara synth kecil (tanam, siram, panen, koin) — tanpa file audio
- Screenshot deterministik: `?shot=start|play|harvest|end&seed=1` memainkan
  aturan yang sama dari dunia baru dengan skrip tetap
