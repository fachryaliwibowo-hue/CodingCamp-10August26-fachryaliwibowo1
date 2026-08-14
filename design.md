# Dokumen Desain: FocusFlow Dashboard

## Gambaran Umum

FocusFlow Dashboard adalah aplikasi web produktivitas single-page yang berjalan sepenuhnya di sisi klien (client-side only). Tidak ada server, tidak ada build process, dan tidak ada dependensi eksternal — aplikasi cukup dibuka melalui `index.html` di browser modern.

Arsitektur utamanya berbasis **Vanilla JavaScript dengan pola modul fungsional** di dalam satu file `script.js`. Semua state aplikasi disimpan di memori (variabel JavaScript) dan disinkronisasi ke LocalStorage setiap kali ada perubahan. Rendering dilakukan secara manual melalui DOM manipulation.

Aplikasi terdiri dari empat komponen fungsional utama yang masing-masing memiliki tanggung jawab terisolasi, namun beroperasi dalam satu ruang nama JavaScript yang dilindungi oleh IIFE atau `"use strict"`.

---

## Arsitektur

```mermaid
graph TD
    A[index.html] --> B[css/style.css]
    A --> C[js/script.js]

    C --> D[initApp]
    D --> E[loadUserSettings]
    D --> F[updateClock - setInterval]
    D --> G[renderTasks]
    D --> H[renderLinks]
    D --> I[applyTheme]

    E --> J[LocalStorage]
    G --> J
    H --> J
    I --> J

    F --> K[Clock DOM]
    F --> L[Greeting DOM]

    subgraph Timer Module
        M[startTimer]
        N[stopTimer]
        O[resetTimer]
        P[timerInterval variable]
    end

    subgraph Task Module
        Q[handleAddTask]
        R[renderTasks]
        S[toggleTask]
        T[editTask]
        U[deleteTask]
    end

    subgraph Link Module
        V[handleAddLink]
        W[renderLinks]
        X[deleteLink]
    end

    subgraph Settings Module
        Y[setTheme]
        Z[saveUsername]
    end
```

**Alur Data:**
1. `initApp()` dipanggil saat `DOMContentLoaded`
2. Semua state (tasks, links, username, theme, timerDuration) dimuat dari LocalStorage ke variabel in-memory
3. Setiap perubahan state langsung disinkronkan ke LocalStorage (write-through)
4. Rendering dilakukan secara keseluruhan (`renderTasks()`, `renderLinks()`) setiap kali state berubah — tidak ada partial update

---

## Komponen dan Antarmuka

### Struktur File

```
project-root/
├── index.html          ← struktur HTML semantik
├── README.md           ← dokumentasi pengguna
├── css/
│   └── style.css       ← semua styling, termasuk dark mode
└── js/
    └── script.js       ← semua logika JavaScript
```

### Komponen HTML (index.html)

```
<body>
  <header>                     ← Clock, Greeting, Theme Toggle, Username Button
  <main>
    <section id="timer">       ← Focus Timer Pomodoro
    <section id="tasks">       ← To-Do List
    <section id="links">       ← Quick Links
  </main>
  <div id="toast-container">  ← Toast/inline messages
  <dialog id="username-modal"> ← Modal nama pengguna (opsional)
```

### Fungsi JavaScript Utama (script.js)

| Fungsi | Tanggung Jawab |
|---|---|
| `initApp()` | Entry point — inisialisasi semua komponen |
| `updateClock()` | Update tampilan Clock dan Greeting setiap detik |
| `getGreeting(hour, name)` | Fungsi murni — kembalikan string greeting berdasarkan jam dan nama |
| `formatTime(date)` | Fungsi murni — kembalikan string HH:MM:SS dari objek Date |
| `formatDate(date)` | Fungsi murni — kembalikan string "Weekday, Month DD, YYYY" dari objek Date |
| `loadUserSettings()` | Baca semua nilai dari LocalStorage ke variabel in-memory |
| `saveUserSettings()` | Tulis semua nilai dari variabel in-memory ke LocalStorage |
| `startTimer()` | Mulai interval timer, jaga agar tidak ada interval ganda |
| `stopTimer()` | Hentikan interval timer dengan `clearInterval()` |
| `resetTimer()` | Stop + kembalikan ke durasi awal |
| `handleAddTask(text)` | Validasi dan tambah task baru |
| `renderTasks()` | Render ulang seluruh daftar task dari state |
| `toggleTask(id)` | Toggle status completed sebuah task |
| `editTask(id, newText)` | Update teks sebuah task |
| `deleteTask(id)` | Hapus sebuah task dari state |
| `handleAddLink(name, url)` | Validasi dan tambah link baru |
| `renderLinks()` | Render ulang seluruh daftar link dari state |
| `deleteLink(id)` | Hapus sebuah link dari state |
| `setTheme(theme)` | Terapkan tema ('light' atau 'dark') ke DOM dan simpan ke LocalStorage |
| `showMessage(message, type)` | Tampilkan toast/inline message (type: 'success', 'error', 'warning') |
| `normalizeUrl(url)` | Fungsi murni — normalisasi URL (tambah https:// jika perlu) |
| `isValidUrl(url)` | Fungsi murni — validasi format URL |
| `generateId()` | Fungsi murni — hasilkan ID unik untuk task/link |
| `isDuplicateTask(text, tasks)` | Fungsi murni — cek duplikasi task (case-insensitive) |

---

## Model Data

### State Aplikasi (variabel in-memory)

```javascript
// State global (dilindungi strict mode, tidak ada global leak)
let appState = {
  tasks: [],           // Task[]
  links: [],           // Link[]
  username: '',        // string
  theme: 'light',      // 'light' | 'dark'
  timerDuration: 1500, // number (detik, default 25 menit)
  timerRemaining: 1500,// number (detik tersisa)
  timerRunning: false, // boolean
  timerInterval: null  // number | null (ID dari setInterval)
};
```

### Model Task

```javascript
/**
 * @typedef {Object} Task
 * @property {string} id          - ID unik (format: "task_" + timestamp + random)
 * @property {string} text        - Deskripsi tugas
 * @property {boolean} completed  - Status selesai
 * @property {number} createdAt   - Unix timestamp saat dibuat
 */
```

Contoh:
```json
{
  "id": "task_1706345678901_abc3f",
  "text": "Belajar JavaScript",
  "completed": false,
  "createdAt": 1706345678901
}
```

### Model Link

```javascript
/**
 * @typedef {Object} Link
 * @property {string} id    - ID unik (format: "link_" + timestamp + random)
 * @property {string} name  - Nama tampilan link
 * @property {string} url   - URL lengkap (sudah dinormalisasi)
 */
```

Contoh:
```json
{
  "id": "link_1706345700000_xy9z",
  "name": "GitHub",
  "url": "https://github.com"
}
```

### LocalStorage Keys dan Format

| Key | Tipe Nilai | Contoh Nilai |
|---|---|---|
| `focusflow_tasks` | JSON string (Task[]) | `"[{\"id\":\"task_...\",\"text\":\"...\",\"completed\":false,\"createdAt\":...}]"` |
| `focusflow_links` | JSON string (Link[]) | `"[{\"id\":\"link_...\",\"name\":\"GitHub\",\"url\":\"https://github.com\"}]"` |
| `focusflow_username` | Plain string | `"Alex"` |
| `focusflow_theme` | Plain string | `"dark"` |
| `focusflow_timer_duration` | Plain string (angka detik) | `"1500"` |

---

## Properti Kebenaran (Correctness Properties)

*Properti adalah karakteristik atau perilaku yang harus berlaku di semua eksekusi valid suatu sistem — pada dasarnya, pernyataan formal tentang apa yang seharusnya dilakukan sistem. Properti menjembatani spesifikasi yang dapat dibaca manusia dengan jaminan kebenaran yang dapat diverifikasi secara otomatis.*

### Properti 1: Format Waktu Selalu Dua Digit

*Untuk semua* objek Date yang valid, fungsi `formatTime(date)` HARUS mengembalikan string dalam format "HH:MM:SS" di mana setiap komponen (jam, menit, detik) selalu terdiri dari tepat dua digit dengan zero-padding.

**Validates: Requirements 1.1**

---

### Properti 2: Format Tanggal Sesuai Pola

*Untuk semua* objek Date yang valid, fungsi `formatDate(date)` HARUS mengembalikan string yang sesuai dengan pola "Weekday, Month DD, YYYY" — dengan hari dan bulan dalam bahasa Inggris, dan angka tanggal serta tahun dalam format numerik yang benar.

**Validates: Requirements 1.2**

---

### Properti 3: Greeting Berdasarkan Rentang Jam

*Untuk semua* nilai jam (0–23), fungsi `getGreeting(hour, name)` HARUS mengembalikan:
- String yang mengandung "Good Morning" untuk jam 5–11
- String yang mengandung "Good Afternoon" untuk jam 12–17
- String yang mengandung "Good Evening" untuk jam 18–23 dan 0–4

**Validates: Requirements 1.3, 1.4, 1.5**

---

### Properti 4: Greeting Menyertakan Nama Saat Ada

*Untuk semua* nilai jam yang valid dan semua string nama yang tidak kosong (setelah `trim()`), fungsi `getGreeting(hour, name)` HARUS mengembalikan string yang mengandung nama tersebut sebagai bagian dari sapaan.

**Validates: Requirements 1.6, 1.7**

---

### Properti 5: Timer Tidak Berjalan Ganda

*Untuk semua* urutan pemanggilan `startTimer()` yang berurutan tanpa `stopTimer()` di antaranya, hanya boleh ada tepat satu interval aktif (nilai `appState.timerInterval` tidak boleh berjumlah lebih dari satu).

**Validates: Requirements 2.5**

---

### Properti 6: Penolakan Task Kosong/Whitespace

*Untuk semua* string yang terdiri seluruhnya dari karakter whitespace (spasi, tab, newline, dan kombinasinya), fungsi `handleAddTask(text)` HARUS menolak penambahan dan tidak menambah jumlah task dalam state.

**Validates: Requirements 3.2**

---

### Properti 7: Penolakan Task Duplikat (Case-insensitive)

*Untuk semua* teks task `t` yang sudah ada dalam daftar, `handleAddTask()` dengan input berupa string mana pun yang menghasilkan nilai `t.trim().toLowerCase()` yang sama HARUS ditolak dan jumlah task tidak bertambah.

**Validates: Requirements 3.3**

---

### Properti 8: Task yang Dihapus Boleh Ditambah Kembali

*Untuk semua* teks task `t` yang valid: setelah task dengan teks `t` ditambahkan, kemudian dihapus, penambahan kembali task dengan teks `t` HARUS berhasil (round-trip add-delete-add).

**Validates: Requirements 3.4**

---

### Properti 9: Toggle Status Task adalah Round-Trip

*Untuk semua* task dalam state, memanggil `toggleTask(id)` dua kali berturut-turut HARUS mengembalikan task ke status `completed` semula (idempotens ganda).

**Validates: Requirements 3.5, 3.6**

---

### Properti 10: Serialisasi Task ke LocalStorage adalah Round-Trip

*Untuk semua* array Task yang valid, menyimpan array tersebut ke LocalStorage kemudian membacanya kembali HARUS menghasilkan array yang secara struktural identik (semua properti `id`, `text`, `completed`, `createdAt` bernilai sama).

**Validates: Requirements 3.10, 3.11**

---

### Properti 11: Normalisasi URL Selalu Menghasilkan Prefix https://

*Untuk semua* string URL yang tidak diawali dengan `http://` atau `https://`, fungsi `normalizeUrl(url)` HARUS mengembalikan string yang diawali dengan `https://`.

**Validates: Requirements 4.2**

---

### Properti 12: Serialisasi Link ke LocalStorage adalah Round-Trip

*Untuk semua* array Link yang valid, menyimpan array tersebut ke LocalStorage kemudian membacanya kembali HARUS menghasilkan array yang secara struktural identik (semua properti `id`, `name`, `url` bernilai sama).

**Validates: Requirements 4.7, 4.8**

---

### Properti 13: Toggle Tema adalah Round-Trip

*Untuk semua* nilai tema awal ('light' atau 'dark'), memanggil `setTheme()` untuk beralih ke tema lawan kemudian beralih kembali HARUS mengembalikan ke nilai tema semula — dan nilai yang tersimpan di LocalStorage harus mencerminkan tema aktif.

**Validates: Requirements 5.2, 5.3, 5.4**

---

### Properti 14: ID Task Selalu Unik

*Untuk semua* urutan penambahan task dalam jumlah berapa pun (misalnya N task berturut-turut), semua ID task dalam state HARUS unik — tidak ada dua task yang memiliki nilai `id` yang sama.

**Validates: Requirements 3.1**

---

## Penanganan Error

### Strategi Umum
- Semua error ditampilkan melalui fungsi `showMessage(message, type)` sebagai toast atau inline message
- Tidak menggunakan `alert()`, `confirm()` bawaan browser untuk pesan error biasa
- Konfirmasi hapus (task/link) menggunakan elemen konfirmasi dalam DOM (bukan `window.confirm()`) atau memanfaatkan `<dialog>` element
- Semua operasi LocalStorage dibungkus dalam blok `try/catch`

### Kasus Error per Komponen

| Komponen | Kondisi Error | Respons |
|---|---|---|
| TaskManager | Input kosong/whitespace | Toast warning: "Tugas tidak boleh kosong" |
| TaskManager | Task duplikat | Toast warning: "Tugas ini sudah ada dalam daftar" |
| TaskManager | LocalStorage error | Toast error: "Gagal menyimpan data. Coba lagi." |
| LinkManager | Nama kosong | Toast warning: "Nama link tidak boleh kosong" |
| LinkManager | URL tidak valid | Toast error: "Format URL tidak valid" |
| LinkManager | LocalStorage error | Toast error: "Gagal menyimpan data. Coba lagi." |
| Timer | Notification API ditolak | Fallback ke notifikasi visual saja, tanpa error di Console |
| UserSettings | LocalStorage error | Toast error: "Gagal menyimpan pengaturan" |

### Penanganan LocalStorage

```javascript
function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    showMessage('Gagal menyimpan data. Penyimpanan browser mungkin penuh.', 'error');
  }
}

function loadFromStorage(key, defaultValue) {
  try {
    const item = localStorage.getItem(key);
    return item !== null ? JSON.parse(item) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
}
```

---

## Strategi Pengujian

### Pendekatan Ganda (Dual Testing Approach)

Pengujian FocusFlow Dashboard menggunakan dua pendekatan yang saling melengkapi:

1. **Unit Tests**: Menguji contoh spesifik, kasus tepi, dan kondisi error pada fungsi-fungsi murni
2. **Property-Based Tests**: Menguji properti universal yang harus berlaku untuk semua input valid

### Library Property-Based Testing

Menggunakan **[fast-check](https://fast-check.io/)** (versi terbaru) sebagai library property-based testing untuk JavaScript. Fast-check tidak memerlukan build process dan dapat digunakan via CDN dalam konteks pengujian (misalnya dengan Vitest atau Jest).

Setiap property test dikonfigurasi untuk menjalankan minimum **100 iterasi** per properti.

### Fungsi-fungsi yang Tepat untuk Property Testing

Fungsi murni (pure functions) berikut adalah kandidat terbaik untuk property-based testing karena tidak memiliki side effect:

| Fungsi | Properti yang Diuji |
|---|---|
| `formatTime(date)` | Properti 1: Format selalu HH:MM:SS |
| `formatDate(date)` | Properti 2: Format sesuai pola tanggal |
| `getGreeting(hour, name)` | Properti 3 & 4: Greeting berdasarkan jam dan nama |
| `normalizeUrl(url)` | Properti 11: URL tanpa prefix mendapat https:// |
| `isDuplicateTask(text, tasks)` | Properti 7: Deteksi duplikat case-insensitive |
| `generateId()` | Properti 14: ID unik dari sequence calls |

### Fungsi-fungsi yang Memerlukan Unit Test / Integration Test

State-mutating functions memerlukan pendekatan berbeda:

| Fungsi | Tipe Test | Alasan |
|---|---|---|
| `handleAddTask()` | Unit + Integration | Melibatkan validasi + state mutation + LocalStorage |
| `toggleTask()` | Unit | State mutation sederhana, round-trip testable |
| `startTimer()` / `stopTimer()` | Unit | State mutation + `setInterval` mocking |
| `setTheme()` | Unit | DOM mutation + LocalStorage |
| `saveToStorage()` / `loadFromStorage()` | Integration | LocalStorage serialization round-trip |

### Format Tag Property Test

Setiap property test harus dianotasi dengan komentar:
```javascript
// Feature: focusflow-dashboard, Property {N}: {property_text}
```

### Keseimbangan Unit Test

- Unit test fokus pada: kasus edge (input kosong, nilai batas jam), kondisi error, dan perilaku spesifik
- Property test menangani: cakupan input luas melalui randomisasi
- Hindari duplikasi: jika property test sudah mencakup suatu behavior, unit test tidak perlu mengulangnya

### Strategi Pengujian Responsivitas

Pengujian layout responsif menggunakan example-based tests dengan JSDOM atau browser testing tool (Playwright/Cypress) pada breakpoint spesifik: 375px (mobile), 768px (tablet), 1100px (desktop).
