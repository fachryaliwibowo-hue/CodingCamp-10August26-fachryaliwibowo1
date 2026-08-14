# Rencana Implementasi: FocusFlow Dashboard

## Gambaran Umum

Implementasi FocusFlow Dashboard dilakukan secara inkremental dalam beberapa tahap. Setiap tahap membangun di atas tahap sebelumnya, dimulai dari fondasi struktur HTML dan CSS, kemudian logika JavaScript per komponen, hingga penyatuan (wiring) keseluruhan aplikasi. Bahasa implementasi: **HTML5 + CSS3 + Vanilla JavaScript (ES6+)**.

## Tugas-Tugas

- [x] 1. Buat struktur proyek dan fondasi HTML/CSS
  - Buat file `index.html` dengan struktur HTML5 semantik: `<header>`, `<main>`, `<section id="timer">`, `<section id="tasks">`, `<section id="links">`, `<div id="toast-container">`, dan `<dialog id="username-modal">`
  - Tambahkan semua elemen form, input, button, dan list kosong yang akan diisi secara dinamis oleh JavaScript
  - Pastikan setiap input memiliki `<label>` atau `aria-label`, setiap tombol memiliki teks deskriptif
  - Buat file `css/style.css` dengan: variabel CSS (`--color-primary`, `--bg-card`, `--text-main`, dll.), layout grid dua kolom untuk desktop, layout satu kolom untuk mobile (max-width: 768px), styling untuk `.dark-mode`, styling card, button (default, destructive, hover, focus, active states), styling timer display, styling task list (completed state: `line-through`, opacity), styling link cards, styling toast container, background gradient ungu (`#667eea → #764ba2`)
  - Buat file `js/script.js` dengan `"use strict"` di baris pertama, deklarasi `appState` sebagai objek tunggal yang menampung semua state, dan skeleton event listener `DOMContentLoaded`
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.12_

- [x] 2. Implementasi fungsi-fungsi utilitas murni (pure functions)
  - [x] 2.1 Implementasi `formatTime(date)`, `formatDate(date)`, `getGreeting(hour, name)`
    - `formatTime(date)`: kembalikan string HH:MM:SS dengan zero-padding pada jam, menit, detik
    - `formatDate(date)`: kembalikan string "Weekday, Month DD, YYYY" menggunakan `Intl.DateTimeFormat` atau array nama hari/bulan manual
    - `getGreeting(hour, name)`: kembalikan string sapaan berdasarkan rentang jam (5–11 → "Good Morning", 12–17 → "Good Afternoon", 18–4 → "Good Evening") dan tambahkan nama jika tidak kosong
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

  - [ ]* 2.2 Tulis property test untuk fungsi clock dan greeting
    - **Property 1: Format Waktu Selalu Dua Digit** — untuk semua Date acak, `formatTime(date)` menghasilkan format HH:MM:SS
    - **Property 2: Format Tanggal Sesuai Pola** — untuk semua Date acak, `formatDate(date)` menghasilkan format "Weekday, Month DD, YYYY"
    - **Property 3: Greeting Berdasarkan Rentang Jam** — untuk semua jam 0–23, `getGreeting(hour, name)` menghasilkan sapaan yang benar
    - **Property 4: Greeting Menyertakan Nama Saat Ada** — untuk semua jam valid dan nama non-kosong, hasil greeting mengandung nama
    - **Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7**

  - [x] 2.3 Implementasi `generateId()`, `normalizeUrl(url)`, `isValidUrl(url)`, `isDuplicateTask(text, tasks)`
    - `generateId()`: hasilkan string ID unik dengan format `"task_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7)`
    - `normalizeUrl(url)`: jika url tidak diawali `http://` atau `https://`, tambahkan `https://` di depannya; kembalikan url yang sudah dinormalisasi
    - `isValidUrl(url)`: gunakan `new URL(url)` dalam try/catch atau regex sederhana untuk validasi format URL
    - `isDuplicateTask(text, tasks)`: kembalikan `true` jika ada task dalam array `tasks` yang `text.trim().toLowerCase()` -nya sama dengan input
    - _Requirements: 3.1, 3.3, 4.2, 4.3_

  - [ ]* 2.4 Tulis property test untuk fungsi utilitas URL dan task
    - **Property 11: Normalisasi URL Selalu Menghasilkan Prefix https://** — untuk semua string yang tidak diawali http/https, `normalizeUrl(url)` menghasilkan string yang diawali `https://`
    - **Property 7: Penolakan Task Duplikat (Case-insensitive)** — untuk semua task text `t`, `isDuplicateTask()` mendeteksi semua variasi kapitalisasi dari `t` sebagai duplikat
    - **Property 14: ID Task Selalu Unik** — untuk N pemanggilan berturut-turut, semua ID yang dihasilkan `generateId()` harus unik
    - **Validates: Requirements 3.1, 3.3, 4.2**

- [x] 3. Checkpoint — Pastikan semua unit dan property test untuk pure functions lulus
  - Pastikan semua tests pass, tanyakan kepada pengguna jika ada pertanyaan.

- [x] 4. Implementasi Greeting Dashboard dan Clock
  - [x] 4.1 Implementasi `updateClock()` dan integrasi ke `initApp()`
    - Panggil `setInterval(updateClock, 1000)` dari `initApp()` untuk update setiap detik
    - Di dalam `updateClock()`: buat objek `new Date()`, panggil `formatTime()` dan `formatDate()` untuk update elemen DOM clock, panggil `getGreeting()` dengan jam saat ini dan `appState.username` untuk update elemen DOM greeting
    - Panggil `updateClock()` sekali langsung saat inisialisasi untuk menghindari delay 1 detik
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

- [x] 5. Implementasi UserSettings (Custom Name — Challenge B)
  - [x] 5.1 Implementasi `loadUserSettings()`, `saveUsername(name)`, dan UI pengaturan nama
    - `loadUserSettings()`: baca `focusflow_username`, `focusflow_theme`, `focusflow_timer_duration` dari LocalStorage ke `appState`
    - `saveUsername(name)`: jika `name.trim()` tidak kosong, simpan ke LocalStorage dan `appState.username`; jika kosong, hapus dari LocalStorage dan kosongkan `appState.username`; panggil `updateClock()` untuk refresh greeting
    - Tambahkan tombol/ikon di header untuk membuka input/modal nama pengguna
    - Tangani event submit form nama: panggil `saveUsername()`, tutup modal/input, tampilkan toast sukses
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 6. Implementasi ThemeController (Light/Dark Mode — Challenge A)
  - [x] 6.1 Implementasi `setTheme(theme)` dan toggle button
    - `setTheme(theme)`: jika `theme === 'dark'`, tambahkan class `dark-mode` ke `document.body` dan simpan `"dark"` ke LocalStorage `focusflow_theme`; jika `'light'`, hapus class dan simpan `"light"`; update ikon/teks tombol toggle
    - Di `loadUserSettings()`: baca `focusflow_theme` dan panggil `setTheme()` dengan nilai tersebut saat halaman dimuat
    - Pasang event listener pada tombol toggle untuk memanggil `setTheme()` dengan tema lawan dari aktif saat ini
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [ ]* 6.2 Tulis property test untuk toggle tema
    - **Property 13: Toggle Tema adalah Round-Trip** — untuk tema awal apa pun ('light'/'dark'), toggle dua kali mengembalikan ke nilai semula dan LocalStorage mencerminkan tema aktif
    - **Validates: Requirements 5.2, 5.3, 5.4**

- [x] 7. Implementasi Focus Timer (Pomodoro)
  - [x] 7.1 Implementasi `startTimer()`, `stopTimer()`, `resetTimer()`
    - `startTimer()`: jika `appState.timerRunning === true`, langsung return (cegah interval ganda); set `appState.timerRunning = true`; jalankan `appState.timerInterval = setInterval(timerTick, 1000)`
    - `timerTick()`: kurangi `appState.timerRemaining` sebesar 1; update tampilan DOM; jika `timerRemaining <= 0`, panggil `onTimerComplete()`
    - `stopTimer()`: panggil `clearInterval(appState.timerInterval)`; set `appState.timerInterval = null` dan `appState.timerRunning = false`
    - `resetTimer()`: panggil `stopTimer()`; set `appState.timerRemaining = appState.timerDuration`; update tampilan DOM
    - `onTimerComplete()`: panggil `stopTimer()`; tampilkan notifikasi visual (tambahkan class animasi pada elemen timer atau tampilkan toast); jika `"Notification" in window` dan permission granted, kirim browser notification
    - Pasang event listener pada tombol Start, Stop, Reset
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9_

  - [ ]* 7.2 Tulis unit test untuk timer
    - **Property 5: Timer Tidak Berjalan Ganda** — untuk urutan startTimer() berulang, `appState.timerInterval` hanya boleh satu nilai aktif
    - Tulis unit test untuk: startTimer dimulai dari nilai yang benar, stopTimer menghentikan countdown, resetTimer mengembalikan ke durasi awal
    - **Validates: Requirements 2.5**

- [x] 8. Implementasi To-Do List
  - [x] 8.1 Implementasi `handleAddTask(text)` dan `renderTasks()`
    - `handleAddTask(text)`: jalankan `text.trim()`; jika kosong, tampilkan toast warning dan return; jika `isDuplicateTask(trimmedText, appState.tasks)` return true, tampilkan toast warning duplikat dan return; buat objek Task baru dengan `generateId()`, tambahkan ke `appState.tasks`; panggil `saveToStorage('focusflow_tasks', appState.tasks)`; panggil `renderTasks()`; bersihkan input field
    - `renderTasks()`: kosongkan elemen `<ul>` tasks; jika `appState.tasks.length === 0`, render pesan empty state; untuk setiap task, buat `<li>` dengan checkbox, teks, tombol edit, tombol hapus; task dengan `completed === true` mendapat class untuk `line-through` dan opacity rendah
    - Pasang event listener pada form tambah task (submit dan Enter)
    - _Requirements: 3.1, 3.2, 3.3, 3.9, 3.10, 3.11_

  - [x] 8.2 Implementasi `toggleTask(id)`, `editTask(id, newText)`, `deleteTask(id)`
    - `toggleTask(id)`: temukan task dengan `id` dalam `appState.tasks`; balik nilai `completed`; simpan ke LocalStorage; panggil `renderTasks()`
    - `editTask(id, newText)`: validasi `newText` (tidak kosong); temukan task; update `text`; simpan; render ulang
    - `deleteTask(id)`: tampilkan konfirmasi (gunakan elemen DOM custom, bukan `window.confirm()`); jika dikonfirmasi, filter task dari array; simpan; render ulang
    - _Requirements: 3.5, 3.6, 3.7, 3.8_

  - [ ]* 8.3 Tulis property test untuk TaskManager
    - **Property 6: Penolakan Task Kosong/Whitespace** — untuk semua string whitespace-only, `handleAddTask()` menolak dan jumlah tasks tidak berubah
    - **Property 8: Task yang Dihapus Boleh Ditambah Kembali** — round-trip add-delete-add berhasil pada penambahan kedua
    - **Property 9: Toggle Status Task adalah Round-Trip** — toggleTask(id) dua kali mengembalikan status semula
    - **Property 10: Serialisasi Task adalah Round-Trip** — save ke LocalStorage kemudian load menghasilkan array identik
    - **Validates: Requirements 3.2, 3.4, 3.5, 3.6, 3.10, 3.11**

- [-] 9. Checkpoint — Pastikan semua test timer dan task management lulus
  - Pastikan semua tests pass, tanyakan kepada pengguna jika ada pertanyaan.

- [ ] 10. Implementasi Quick Links
  - [~] 10.1 Implementasi `handleAddLink(name, url)` dan `renderLinks()`
    - `handleAddLink(name, url)`: validasi `name.trim()` tidak kosong; panggil `normalizeUrl(url)` untuk mendapat URL yang sudah dinormalisasi; panggil `isValidUrl(normalizedUrl)` — jika tidak valid, tampilkan toast error; buat objek Link baru dengan `generateId()`; tambahkan ke `appState.links`; simpan ke LocalStorage; panggil `renderLinks()`; bersihkan input field
    - `renderLinks()`: kosongkan container links; jika `appState.links.length === 0`, render empty state; untuk setiap link, buat elemen `<a>` atau card dengan atribut `href`, `target="_blank"`, `rel="noopener noreferrer"`, dan tombol hapus
    - Pasang event listener pada form tambah link
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.6, 4.7, 4.8_

  - [~] 10.2 Implementasi `deleteLink(id)`
    - Tampilkan konfirmasi custom; jika dikonfirmasi, filter link dari array; simpan; render ulang
    - _Requirements: 4.5_

  - [ ]* 10.3 Tulis property test untuk LinkManager
    - **Property 12: Serialisasi Link adalah Round-Trip** — save ke LocalStorage kemudian load menghasilkan array Link identik
    - **Validates: Requirements 4.7, 4.8**

- [~] 11. Implementasi `showMessage(message, type)` dan sistem toast
  - Buat fungsi `showMessage(message, type)` yang menambahkan elemen toast ke `#toast-container` dengan class sesuai `type` ('success', 'error', 'warning')
  - Toast otomatis menghilang setelah 3 detik (gunakan `setTimeout` + hapus elemen dari DOM)
  - Pastikan toast bisa muncul bersamaan (stacking) jika ada beberapa pesan sekaligus
  - _Requirements: 7.8_

- [~] 12. Wiring keseluruhan — integrasi `initApp()`
  - Implementasi lengkap `initApp()`:
    1. Panggil `loadUserSettings()` — muat semua state dari LocalStorage ke `appState`
    2. Panggil `setTheme(appState.theme)` — terapkan tema tersimpan
    3. Panggil `updateClock()` + `setInterval(updateClock, 1000)` — mulai clock
    4. Panggil `renderTasks()` — render daftar task tersimpan
    5. Panggil `renderLinks()` — render daftar link tersimpan
    6. Pasang semua event listener yang belum terpasang
  - Pastikan `initApp()` dipanggil dari dalam event listener `DOMContentLoaded`
  - Verifikasi tidak ada error di console browser
  - _Requirements: 7.9, 7.10, 7.11_

- [~] 13. Final Checkpoint — Verifikasi menyeluruh
  - Pastikan semua tests pass, tanyakan kepada pengguna jika ada pertanyaan.
  - Verifikasi checklist manual:
    - Tidak ada error di browser console
    - Data tetap ada setelah hard-refresh (Ctrl+F5)
    - Theme preference tersimpan setelah refresh
    - Timer tidak berjalan ganda
    - Tidak ada horizontal scroll di mobile (375px)
    - Semua tombol dapat diakses via keyboard (Tab + Enter/Space)
    - Focus state terlihat di semua elemen interaktif

## Catatan

- Tugas yang ditandai `*` bersifat opsional dan dapat dilewati untuk MVP yang lebih cepat
- Setiap tugas merujuk ke persyaratan spesifik untuk keterlacakan
- Checkpoint memastikan validasi inkremental di setiap tahap
- Property tests memvalidasi properti kebenaran universal
- Unit tests memvalidasi contoh spesifik dan kasus tepi
- Semua notifikasi menggunakan `showMessage()` — tidak boleh ada `alert()` di kode produksi

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["2.1", "2.3"] },
    { "id": 1, "tasks": ["2.2", "2.4", "4.1"] },
    { "id": 2, "tasks": ["5.1", "6.1", "7.1", "8.1"] },
    { "id": 3, "tasks": ["6.2", "7.2", "8.2", "10.1"] },
    { "id": 4, "tasks": ["8.3", "10.2"] },
    { "id": 5, "tasks": ["10.3"] }
  ]
}
```
