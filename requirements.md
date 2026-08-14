# Dokumen Persyaratan

## Pendahuluan

FocusFlow Dashboard adalah aplikasi web produktivitas berbasis browser yang berjalan sepenuhnya di sisi klien (client-side only) tanpa membutuhkan backend. Aplikasi ini menyediakan empat area utama: Greeting Dashboard dengan jam digital, Focus Timer berbasis Pomodoro, To-Do List, dan Quick Links. Seluruh data pengguna disimpan menggunakan Local Storage API browser. Aplikasi dibangun hanya menggunakan HTML5, CSS3, dan Vanilla JavaScript murni tanpa library atau framework eksternal, sehingga dapat dibuka langsung melalui `index.html`.

## Glosarium

- **FocusFlow_App**: Aplikasi web FocusFlow Dashboard secara keseluruhan
- **Clock**: Komponen jam digital yang menampilkan waktu HH:MM:SS secara real-time
- **Greeting**: Komponen sapaan dinamis yang menyesuaikan waktu dan nama pengguna
- **Timer**: Komponen Focus Timer berbasis Pomodoro dengan durasi default 25 menit
- **TaskManager**: Komponen pengelola daftar tugas (to-do list)
- **LinkManager**: Komponen pengelola tautan cepat (quick links)
- **ThemeController**: Komponen pengatur tema tampilan Light/Dark Mode
- **UserSettings**: Komponen pengaturan preferensi pengguna (nama, tema, durasi timer)
- **LocalStorage**: Web Storage API browser untuk menyimpan data secara persisten di sisi klien
- **Task**: Satu item tugas yang memiliki ID unik, teks deskripsi, dan status selesai/belum
- **Link**: Satu item tautan cepat yang memiliki nama tampilan dan URL tujuan
- **Pomodoro**: Teknik manajemen waktu dengan siklus kerja fokus 25 menit
- **Toast/inline message**: Pesan notifikasi singkat yang muncul di dalam antarmuka tanpa menggunakan `alert()`
- **Dark Mode**: Tema tampilan dengan latar gelap menggunakan class `body.dark-mode`
- **Light Mode**: Tema tampilan default dengan latar terang

---

## Persyaratan

### Persyaratan 1: Jam Digital dan Greeting Dashboard

**User Story:** Sebagai pengguna, saya ingin melihat jam digital real-time beserta sapaan yang sesuai waktu dan nama saya, agar saya bisa langsung mengetahui waktu saat ini dan merasa disambut secara personal.

#### Kriteria Penerimaan

1. THE Clock SHALL menampilkan waktu saat ini dalam format HH:MM:SS dan memperbarui tampilannya setiap detik.
2. THE Clock SHALL menampilkan hari dan tanggal dalam format "Weekday, Month DD, YYYY" (contoh: "Tuesday, January 27, 2026").
3. WHEN waktu lokal berada antara 05:00 dan 11:59, THE Greeting SHALL menampilkan teks "Good Morning".
4. WHEN waktu lokal berada antara 12:00 dan 17:59, THE Greeting SHALL menampilkan teks "Good Afternoon".
5. WHEN waktu lokal berada antara 18:00 dan 23:59 atau antara 00:00 dan 04:59, THE Greeting SHALL menampilkan teks "Good Evening".
6. WHEN nama pengguna telah disimpan di LocalStorage dengan key `focusflow_username`, THE Greeting SHALL menggabungkan teks sapaan dengan nama pengguna (contoh: "Good Morning, Alex").
7. WHEN nama pengguna belum diatur atau bernilai kosong, THE Greeting SHALL menampilkan sapaan umum tanpa nama (contoh: "Good Morning").

---

### Persyaratan 2: Focus Timer (Pomodoro)

**User Story:** Sebagai pengguna, saya ingin menggunakan timer Pomodoro yang dapat dimulai, dihentikan, dan direset, agar saya bisa mengelola sesi kerja fokus saya secara efektif.

#### Kriteria Penerimaan

1. THE Timer SHALL menampilkan waktu tersisa dalam format MM:SS dengan durasi default 25 menit.
2. WHEN pengguna menekan tombol Start, THE Timer SHALL mulai menghitung mundur dari waktu yang ditampilkan saat ini.
3. WHEN pengguna menekan tombol Stop, THE Timer SHALL menghentikan hitungan mundur dan mempertahankan waktu tersisa saat itu.
4. WHEN pengguna menekan tombol Reset, THE Timer SHALL menghentikan hitungan mundur dan mengembalikan tampilan ke durasi awal (default 25:00 atau durasi yang disimpan).
5. WHEN Timer sedang berjalan dan tombol Start ditekan kembali, THE Timer SHALL mengabaikan perintah tersebut sehingga tidak ada lebih dari satu interval berjalan bersamaan.
6. WHEN waktu Timer mencapai 00:00, THE Timer SHALL memberikan notifikasi visual yang jelas kepada pengguna.
7. WHERE browser mendukung Notification API, WHEN Timer mencapai 00:00, THE Timer SHALL mengirim notifikasi sistem ke browser.
8. THE FocusFlow_App SHALL membersihkan semua interval timer menggunakan `clearInterval()` saat timer dihentikan atau direset untuk mencegah memory leak.
9. WHERE pengguna telah menyimpan durasi kustom di LocalStorage dengan key `focusflow_timer_duration`, THE Timer SHALL menggunakan nilai tersebut sebagai durasi awal saat halaman dimuat.

---

### Persyaratan 3: To-Do List

**User Story:** Sebagai pengguna, saya ingin mengelola daftar tugas saya dengan kemampuan menambah, menandai selesai, mengedit, dan menghapus tugas, agar saya bisa melacak pekerjaan yang perlu dilakukan.

#### Kriteria Penerimaan

1. WHEN pengguna mengetikkan deskripsi tugas di input field dan menekan tombol Add atau menekan tombol Enter, THE TaskManager SHALL membuat task baru dengan ID unik dan menambahkannya ke daftar.
2. WHEN pengguna mencoba menambahkan task dengan teks yang hanya berisi spasi atau kosong (setelah `trim()`), THE TaskManager SHALL menolak penambahan tersebut dan menampilkan pesan validasi yang jelas.
3. WHEN pengguna mencoba menambahkan task yang memiliki teks sama persis dengan task yang sudah ada dalam daftar (perbandingan case-insensitive setelah `trim()`), THE TaskManager SHALL menolak penambahan tersebut dan menampilkan pesan peringatan duplikat.
4. WHEN task yang sama persis pernah dihapus sebelumnya, THE TaskManager SHALL mengizinkan penambahan kembali task dengan teks tersebut.
5. WHEN pengguna mencentang checkbox pada sebuah task, THE TaskManager SHALL mengubah status `completed` task tersebut menjadi `true` dan menampilkan teks task dengan efek `text-decoration: line-through` dan opacity yang lebih rendah.
6. WHEN pengguna menghapus centang checkbox pada task yang sudah selesai, THE TaskManager SHALL mengubah status `completed` task tersebut kembali menjadi `false` dan menampilkan teks task secara normal.
7. WHEN pengguna memilih opsi edit pada sebuah task, THE TaskManager SHALL memungkinkan pengguna mengubah teks deskripsi task tersebut.
8. WHEN pengguna memilih opsi hapus pada sebuah task, THE TaskManager SHALL meminta konfirmasi terlebih dahulu, kemudian menghapus task tersebut dari daftar jika dikonfirmasi.
9. WHEN daftar task kosong, THE TaskManager SHALL menampilkan pesan "empty state" yang informatif.
10. WHEN task ditambahkan, diubah, atau dihapus, THE TaskManager SHALL menyimpan seluruh daftar task ke LocalStorage dengan key `focusflow_tasks` secara langsung.
11. WHEN halaman dimuat atau di-refresh, THE FocusFlow_App SHALL membaca data task dari LocalStorage dan merender ulang seluruh daftar task.

---

### Persyaratan 4: Quick Links

**User Story:** Sebagai pengguna, saya ingin menyimpan dan mengakses tautan-tautan penting dengan cepat, agar saya tidak perlu mengingat atau mencari URL yang sering digunakan.

#### Kriteria Penerimaan

1. WHEN pengguna mengisi nama link dan URL lalu menekan tombol tambah, THE LinkManager SHALL menyimpan link baru dan menampilkannya sebagai card atau tombol.
2. WHEN URL yang dimasukkan tidak diawali dengan `http://` atau `https://`, THE LinkManager SHALL secara otomatis menambahkan awalan `https://` sebelum menyimpan.
3. WHEN URL yang dimasukkan tidak lolos validasi format URL sederhana, THE LinkManager SHALL menolak penyimpanan dan menampilkan pesan error validasi.
4. WHEN pengguna mengklik card sebuah link, THE LinkManager SHALL membuka URL tersebut di tab baru dengan atribut `target="_blank"` dan `rel="noopener noreferrer"`.
5. WHEN pengguna memilih opsi hapus pada sebuah link, THE LinkManager SHALL meminta konfirmasi terlebih dahulu, kemudian menghapus link tersebut jika dikonfirmasi.
6. WHEN daftar link kosong, THE LinkManager SHALL menampilkan pesan "empty state" yang informatif.
7. WHEN link ditambahkan atau dihapus, THE LinkManager SHALL menyimpan seluruh daftar link ke LocalStorage dengan key `focusflow_links` secara langsung.
8. WHEN halaman dimuat atau di-refresh, THE FocusFlow_App SHALL membaca data link dari LocalStorage dan merender ulang seluruh daftar link.

---

### Persyaratan 5: Light/Dark Mode (Challenge A)

**User Story:** Sebagai pengguna, saya ingin dapat beralih antara tema terang dan gelap, agar tampilan aplikasi nyaman digunakan di berbagai kondisi pencahayaan.

#### Kriteria Penerimaan

1. THE FocusFlow_App SHALL menyediakan tombol toggle yang memungkinkan pengguna beralih antara Light Mode dan Dark Mode.
2. WHEN pengguna mengaktifkan Dark Mode, THE ThemeController SHALL menambahkan class `dark-mode` pada elemen `<body>` dan menyimpan nilai `"dark"` ke LocalStorage dengan key `focusflow_theme`.
3. WHEN pengguna menonaktifkan Dark Mode (kembali ke Light Mode), THE ThemeController SHALL menghapus class `dark-mode` dari elemen `<body>` dan menyimpan nilai `"light"` ke LocalStorage dengan key `focusflow_theme`.
4. WHEN halaman dimuat atau di-refresh, THE ThemeController SHALL membaca nilai tema dari LocalStorage dan menerapkan tema yang tersimpan sehingga preferensi pengguna tetap aktif.
5. THE ThemeController SHALL memastikan kontras warna antara teks dan background memenuhi keterbacaan yang baik di kedua tema.

---

### Persyaratan 6: Custom Name di Greeting (Challenge B)

**User Story:** Sebagai pengguna, saya ingin mengatur nama saya di aplikasi, agar sapaan greeting menjadi lebih personal dan relevan untuk saya.

#### Kriteria Penerimaan

1. THE UserSettings SHALL menyediakan antarmuka (input field atau modal) bagi pengguna untuk memasukkan dan menyimpan nama mereka.
2. WHEN pengguna menyimpan nama yang valid (tidak kosong setelah `trim()`), THE UserSettings SHALL menyimpan nama tersebut ke LocalStorage dengan key `focusflow_username` dan memperbarui tampilan Greeting secara langsung.
3. WHEN pengguna menyimpan nama kosong atau hanya spasi, THE UserSettings SHALL menghapus nama dari LocalStorage dan mengembalikan Greeting ke sapaan umum tanpa nama.
4. THE UserSettings SHALL menyediakan opsi bagi pengguna untuk mengubah nama yang sudah tersimpan.

---

### Persyaratan 7: Antarmuka, Aksesibilitas, dan Kualitas Kode

**User Story:** Sebagai pengguna, saya ingin aplikasi yang responsif, mudah diakses, dan berjalan tanpa error, agar pengalaman penggunaan nyaman di berbagai perangkat dan kondisi.

#### Kriteria Penerimaan

1. THE FocusFlow_App SHALL menampilkan layout dua kolom untuk komponen Timer dan TaskManager di layar desktop (lebar ≥ 768px).
2. WHEN lebar layar kurang dari 768px, THE FocusFlow_App SHALL menampilkan semua komponen dalam layout satu kolom tanpa horizontal scrolling.
3. THE FocusFlow_App SHALL menggunakan elemen HTML semantik: `header`, `main`, `section`, `form`, `ul`, `button`.
4. THE FocusFlow_App SHALL memastikan setiap elemen input memiliki `label` atau `aria-label` yang deskriptif.
5. THE FocusFlow_App SHALL memastikan setiap tombol memiliki teks deskriptif atau `aria-label` yang jelas.
6. THE FocusFlow_App SHALL memastikan semua elemen interaktif dapat diakses dan dioperasikan menggunakan keyboard.
7. THE FocusFlow_App SHALL menampilkan focus state yang terlihat jelas pada semua elemen yang dapat difokus.
8. THE FocusFlow_App SHALL menggunakan pesan inline atau toast untuk notifikasi error dan sukses, bukan fungsi `alert()` bawaan browser.
9. THE FocusFlow_App SHALL berjalan tanpa error di Console pada browser modern (Chrome, Firefox, Edge, Safari).
10. THE FocusFlow_App SHALL menggunakan JavaScript `"use strict"` mode.
11. THE FocusFlow_App SHALL memasang semua event listener setelah DOM selesai dimuat (DOMContentLoaded atau equivalent).
12. THE FocusFlow_App SHALL hanya terdiri dari satu file `index.html`, satu file `css/style.css`, dan satu file `js/script.js` tanpa file tambahan lainnya (selain `README.md`).
