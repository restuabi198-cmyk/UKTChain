# UKTChain

### Sistem Pembayaran Uang Kuliah Tunggal (UKT) Berbasis Blockchain Ethereum

## 1. Deskripsi Proyek

**UKTChain** merupakan aplikasi sistem pembayaran Uang Kuliah Tunggal (UKT) berbasis teknologi blockchain Ethereum. Aplikasi ini dikembangkan untuk membantu proses pengelolaan tagihan dan pembayaran UKT secara digital dengan memanfaatkan teknologi Smart Contract.

UKTChain menyediakan dua jenis hak akses pengguna, yaitu Administrator dan Mahasiswa. Administrator memiliki wewenang untuk mengelola data mahasiswa, melakukan registrasi mahasiswa, membuat tagihan UKT, melihat daftar tagihan, serta melakukan penarikan dana. Sementara itu, mahasiswa dapat melihat informasi tagihan dan melakukan pembayaran UKT melalui wallet MetaMask.

Sistem ini menggunakan jaringan **Ethereum Sepolia Testnet** sebagai jaringan blockchain untuk pengujian transaksi. Selain itu, UKTChain juga mengintegrasikan **IPFS (InterPlanetary File System)** untuk mendukung penyimpanan metadata tagihan.

Dengan memanfaatkan teknologi blockchain, UKTChain diharapkan dapat memberikan transparansi, keamanan, dan kemudahan dalam pengelolaan transaksi pembayaran UKT.

## 2. Tujuan Pengembangan

Tujuan pengembangan aplikasi UKTChain adalah:

1. Mengembangkan sistem pembayaran UKT berbasis teknologi blockchain Ethereum.
2. Mempermudah administrator dalam mengelola data mahasiswa dan tagihan UKT.
3. Memfasilitasi mahasiswa dalam melihat dan melakukan pembayaran tagihan UKT.
4. Memanfaatkan Smart Contract untuk menjalankan proses transaksi secara otomatis.
5. Meningkatkan transparansi pencatatan transaksi pembayaran melalui blockchain.
6. Memanfaatkan IPFS sebagai media penyimpanan metadata tagihan.

## 3. Fitur Utama

### 3.1 Administrator

Administrator memiliki akses untuk mengelola keseluruhan proses administrasi UKT melalui fitur berikut:

- **Dashboard Administrator**: Menampilkan halaman utama pengelolaan sistem.
- **Data Mahasiswa**: Menampilkan daftar mahasiswa yang telah terdaftar.
- **Registrasi Mahasiswa**: Mendaftarkan mahasiswa menggunakan ID mahasiswa dan alamat wallet Ethereum.
- **Buat Tagihan UKT**: Membuat tagihan pembayaran UKT untuk mahasiswa.
- **Daftar Tagihan**: Menampilkan daftar tagihan beserta informasi status pembayarannya.
- **Penarikan Dana**: Melakukan penarikan dana berdasarkan fungsi yang tersedia pada Smart Contract.

### 3.2 Mahasiswa

Mahasiswa memiliki akses untuk menggunakan layanan pembayaran UKT melalui fitur berikut:

- **Dashboard Mahasiswa**: Menampilkan halaman utama mahasiswa.
- **Informasi Akun**: Menampilkan informasi wallet yang terhubung.
- **Pembayaran UKT**: Melihat tagihan dan melakukan pembayaran UKT melalui MetaMask.

### 3.3 Fitur Pendukung

- Integrasi wallet MetaMask.
- Integrasi Smart Contract Ethereum.
- Deteksi jaringan Ethereum Sepolia.
- Pengecekan hak akses berdasarkan alamat wallet.
- Pencatatan transaksi melalui blockchain.
- Integrasi IPFS untuk penyimpanan metadata tagihan.

## 4. Teknologi yang Digunakan

Berikut merupakan teknologi yang digunakan dalam pengembangan UKTChain:

| Teknologi        | Kegunaan                                                            |
| ---------------- | ------------------------------------------------------------------- |
| React.js         | Membangun antarmuka pengguna frontend.                              |
| Vite             | Menjalankan server pengembangan dan proses build frontend.          |
| JavaScript       | Bahasa pemrograman aplikasi.                                        |
| Tailwind CSS     | Mengatur tampilan dan desain antarmuka.                             |
| Node.js          | Lingkungan eksekusi JavaScript untuk backend.                       |
| MetaMask         | Menghubungkan wallet pengguna dengan aplikasi blockchain.           |
| Ethers.js        | Menghubungkan aplikasi dengan jaringan Ethereum dan Smart Contract. |
| Ethereum Sepolia | Jaringan testnet untuk pengujian transaksi blockchain.              |
| Smart Contract   | Menjalankan fungsi dan aturan transaksi secara otomatis.            |
| IPFS             | Menyimpan metadata secara terdistribusi.                            |

## 5. Struktur Folder Proyek

Berikut merupakan struktur folder utama proyek UKTChain:

```text
UKTChain/
├── .gitignore
├── README.md
├── backend/
│   ├── node_modules/
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── package-lock.json
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── dist/
│   │   ├── assets/
│   │   │   ├── favicon.svg
│   │   │   └── icons.svg
│   │   └── index.html
│   ├── node_modules/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   ├── components/
│   │   │   ├── CreateInvoice.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── InvoiceList.jsx
│   │   │   ├── StudentList.jsx
│   │   │   ├── StudentPayment.jsx
│   │   │   └── WithdrawFunds.jsx
│   │   ├── config/
│   │   │   ├── contractABI.js
│   │   │   └── contractConfig.js
│   │   ├── hooks/
│   │   │   ├── useDashboard.js
│   │   │   └── useWallet.js
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── Invoices.jsx
│   │   │   │   ├── RegisterStudent.jsx
│   │   │   │   ├── Student.jsx
│   │   │   │   └── Withdraw.jsx
│   │   │   └── mahasiswa/
│   │   │       ├── Payment.jsx
│   │   │       └── StudentDashboard.jsx
│   │   ├── services/
│   │   │   ├── contractService.js
│   │   │   └── walletService.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   ├── formatters.js
│   │   │   └── validators.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
└── smart-contract/
    └── contract/
        └── UKTChain.sol
```

### Penjelasan Struktur Folder

| Folder/File            | Keterangan                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------- |
| `backend/`             | Menyimpan seluruh kebutuhan aplikasi backend.                                      |
| `server.js`            | File utama untuk menjalankan server backend.                                       |
| `frontend/`            | Menyimpan seluruh kode aplikasi frontend.                                          |
| `public/`              | Menyimpan aset statis frontend.                                                    |
| `src/assets/`          | Menyimpan gambar dan aset visual aplikasi.                                         |
| `src/components/`      | Menyimpan komponen antarmuka yang digunakan dalam aplikasi.                        |
| `src/config/`          | Menyimpan konfigurasi jaringan dan Smart Contract, termasuk ABI.                   |
| `src/hooks/`           | Menyimpan custom React Hooks untuk pengelolaan wallet dan dashboard.               |
| `src/pages/admin/`     | Menyimpan halaman khusus administrator.                                            |
| `src/pages/mahasiswa/` | Menyimpan halaman khusus mahasiswa.                                                |
| `src/services/`        | Menyimpan layanan komunikasi dengan Smart Contract dan MetaMask.                   |
| `src/utils/`           | Menyimpan fungsi bantuan, konstanta, formatter, dan validator.                     |
| `App.jsx`              | Komponen utama yang mengatur alur aplikasi dan tampilan berdasarkan role pengguna. |
| `main.jsx`             | Titik masuk utama aplikasi React.                                                  |

## 6. Persyaratan Sistem

Sebelum menjalankan UKTChain, pastikan perangkat telah memiliki:

1. Node.js.
2. NPM (Node Package Manager).
3. Browser Google Chrome atau browser lain yang mendukung MetaMask.
4. Ekstensi MetaMask.
5. Wallet Ethereum untuk pengujian.
6. Koneksi internet.
7. Konfigurasi backend dan Smart Contract yang sesuai.

Untuk memeriksa instalasi Node.js dan NPM, jalankan perintah berikut pada terminal:

```bash
node --version
npm --version
```

## 7. Instalasi dan Menjalankan Aplikasi

### 7.1 Persiapan Backend

Buka terminal pada direktori utama proyek, kemudian masuk ke folder backend:

```bash
cd backend
```

Instal seluruh dependensi backend:

```bash
npm install
```

Pastikan file `.env` telah dikonfigurasi sesuai kebutuhan aplikasi backend.

Untuk mengetahui perintah yang tersedia pada backend, jalankan:

```bash
npm run
```

Selanjutnya, jalankan backend menggunakan script yang tersedia pada `package.json`.

Apabila backend menggunakan perintah langsung melalui Node.js, server dapat dijalankan dengan:

```bash
node server.js
```

### 7.2 Persiapan Frontend

Buka terminal baru, kemudian masuk ke direktori frontend:

```bash
cd frontend
```

Instal seluruh dependensi:

```bash
npm install
```

### 7.3 Menjalankan Frontend

Setelah proses instalasi selesai, jalankan perintah:

```bash
npm run dev
```

Vite akan menjalankan server pengembangan dan menampilkan alamat lokal pada terminal.

Secara default, alamat yang digunakan adalah:

```text
http://localhost:5173
```

Buka alamat tersebut melalui browser untuk mengakses aplikasi UKTChain.

**Catatan:** Jika frontend membutuhkan backend, pastikan server backend juga berjalan pada terminal terpisah dan konfigurasi alamat API telah sesuai.

## 8. Konfigurasi MetaMask dan Ethereum Sepolia

UKTChain menggunakan Ethereum Sepolia Testnet untuk pengujian transaksi blockchain.

Langkah-langkah konfigurasi:

1. Instal ekstensi MetaMask pada browser.
2. Buat wallet atau gunakan wallet pengujian yang sudah tersedia.
3. Buka MetaMask.
4. Pilih jaringan Ethereum Sepolia.
5. Pastikan wallet memiliki saldo ETH Sepolia untuk membayar biaya transaksi (gas fee).
6. Buka aplikasi UKTChain.
7. Klik tombol **Hubungkan MetaMask**.
8. Pilih akun wallet yang akan digunakan.
9. Setujui permintaan koneksi dari MetaMask.

Aplikasi akan melakukan pemeriksaan jaringan dan membaca informasi wallet melalui Smart Contract.

**Penting:** Gunakan ETH Sepolia untuk pengujian. Jangan menggunakan aset pada Ethereum Mainnet untuk proses pengujian proyek.

## 9. Panduan Penggunaan Aplikasi

### 9.1 Login Administrator

1. Buka aplikasi UKTChain.
2. Pastikan MetaMask telah terhubung dengan jaringan Ethereum Sepolia.
3. Klik tombol **Hubungkan MetaMask**.
4. Pilih wallet administrator.
5. Setujui koneksi wallet.
6. Sistem akan memeriksa alamat wallet dengan alamat administrator yang tersimpan pada Smart Contract.
7. Jika alamat sesuai, pengguna akan diarahkan ke Dashboard Administrator.

### 9.2 Dashboard Administrator

Dashboard administrator menyediakan beberapa menu utama:

**a. Dashboard**

Menampilkan halaman utama administrator dan informasi pengelolaan sistem.

**b. Data Mahasiswa**

Digunakan untuk melihat daftar mahasiswa yang telah terdaftar pada sistem UKTChain.

**c. Registrasi Mahasiswa**

Digunakan untuk mendaftarkan mahasiswa baru.

Langkah-langkah:

1. Pilih menu Registrasi Mahasiswa.
2. Masukkan ID mahasiswa.
3. Masukkan alamat wallet Ethereum mahasiswa.
4. Periksa kembali data yang dimasukkan.
5. Klik tombol Daftarkan Mahasiswa.
6. Konfirmasikan transaksi melalui MetaMask.
7. Tunggu hingga transaksi berhasil diproses pada jaringan blockchain.

**d. Buat Tagihan**

Digunakan administrator untuk membuat tagihan UKT mahasiswa.

1. Pilih menu Buat Tagihan.
2. Lengkapi informasi tagihan sesuai formulir yang tersedia.
3. Periksa kembali informasi tagihan.
4. Kirim transaksi melalui aplikasi.
5. Konfirmasikan transaksi pada MetaMask.
6. Tunggu hingga transaksi berhasil diproses.

**e. Daftar Tagihan**

Digunakan untuk melihat informasi tagihan yang telah dibuat serta status pembayarannya.

**f. Penarikan Dana**

Digunakan administrator untuk melakukan penarikan dana sesuai ketentuan fungsi Smart Contract.

Sebelum melakukan penarikan, pastikan informasi transaksi dan tujuan penarikan telah sesuai.

### 9.3 Login Mahasiswa

1. Buka aplikasi UKTChain.
2. Pastikan MetaMask menggunakan jaringan Ethereum Sepolia.
3. Klik tombol Hubungkan MetaMask.
4. Pilih wallet mahasiswa yang telah didaftarkan administrator.
5. Setujui koneksi wallet.
6. Sistem akan memeriksa status pendaftaran wallet.
7. Jika wallet terdaftar, pengguna akan diarahkan ke Dashboard Mahasiswa.

Apabila wallet belum terdaftar, mahasiswa akan mendapatkan informasi bahwa wallet belum terdaftar dan perlu menghubungi administrator.

### 9.4 Dashboard Mahasiswa

Dashboard mahasiswa menyediakan informasi akun dan akses menuju pembayaran UKT.

Mahasiswa dapat melihat informasi wallet yang sedang terhubung dan membuka menu pembayaran UKT.

### 9.5 Pembayaran UKT

Langkah-langkah pembayaran:

1. Masuk menggunakan wallet mahasiswa yang telah terdaftar.
2. Pilih menu Pembayaran UKT.
3. Periksa daftar tagihan yang tersedia.
4. Pilih tagihan yang akan dibayar.
5. Periksa kembali informasi pembayaran.
6. Lanjutkan proses pembayaran.
7. MetaMask akan menampilkan permintaan konfirmasi transaksi.
8. Periksa detail transaksi dan biaya gas.
9. Setujui transaksi.
10. Tunggu hingga transaksi mendapatkan konfirmasi dari jaringan Ethereum Sepolia.
11. Periksa kembali status pembayaran pada aplikasi.

## 10. Alur Penggunaan Sistem (User Flow)

### 10.1 Alur Umum

```text
          MULAI
            |
            v
     Buka Aplikasi
            |
            v
   Hubungkan MetaMask
            |
            v
  Periksa Jaringan Sepolia
            |
            v
   Deteksi Role Pengguna
            |
       +----+----+
       |         |
       v         v
     ADMIN   MAHASISWA
       |         |
       v         v
  Dashboard   Dashboard
   Admin      Mahasiswa
       |         |
       v         v
  Pengelolaan  Pembayaran
   UKT         UKT
       |         |
       +----+----+
            |
            v
   Transaksi Blockchain
            |
            v
   Konfirmasi Transaksi
            |
            v
          SELESAI
```

### 10.2 Alur Administrator

```text
Login Administrator
        |
        v
Dashboard Administrator
        |
        +----> Data Mahasiswa
        |
        +----> Registrasi Mahasiswa
        |
        +----> Buat Tagihan UKT
        |
        +----> Daftar Tagihan
        |
        +----> Penarikan Dana
```

### 10.3 Alur Mahasiswa

```text
Login Mahasiswa
       |
       v
Pemeriksaan Registrasi Wallet
       |
       v
Dashboard Mahasiswa
       |
       v
Pembayaran UKT
       |
       v
Konfirmasi MetaMask
       |
       v
Transaksi Ethereum Sepolia
       |
       v
Pembaruan Status Pembayaran
```

## 11. Build Aplikasi untuk Produksi

Untuk membuat versi build frontend, masuk ke direktori frontend:

```bash
cd frontend
```

Kemudian jalankan:

```bash
npm run build
```

Jika proses berhasil, Vite akan menghasilkan folder:

```text
frontend/dist/
```

Folder tersebut berisi hasil kompilasi frontend yang dapat dipersiapkan untuk proses deployment.

Untuk memeriksa hasil build secara lokal, jalankan:

```bash
npm run preview
```

Vite akan menampilkan alamat lokal untuk mengakses hasil build.

**Catatan:** Perintah `npm run preview` digunakan untuk memeriksa hasil build secara lokal, bukan sebagai pengganti server hosting produksi. Backend harus dikonfigurasi dan di-deploy secara terpisah apabila diperlukan.

## 12. Pemecahan Masalah (Troubleshooting)

| Permasalahan                             | Solusi                                                                             |
| ---------------------------------------- | ---------------------------------------------------------------------------------- |
| MetaMask tidak terdeteksi                | Pastikan ekstensi MetaMask sudah terpasang dan aktif.                              |
| Jaringan blockchain tidak sesuai         | Pilih Ethereum Sepolia pada MetaMask.                                              |
| Wallet belum terdaftar                   | Hubungi administrator untuk melakukan registrasi wallet.                           |
| Administrator tidak terdeteksi           | Pastikan wallet yang digunakan merupakan wallet administrator pada Smart Contract. |
| Gagal membaca Smart Contract             | Periksa koneksi internet, alamat kontrak, ABI, dan konfigurasi jaringan.           |
| Transaksi gagal                          | Periksa saldo ETH Sepolia, biaya gas, dan informasi transaksi pada MetaMask.       |
| Frontend tidak dapat dijalankan          | Periksa instalasi dependensi dan jalankan kembali `npm install`.                   |
| Backend tidak dapat diakses              | Pastikan backend berjalan dan konfigurasi alamat API sudah benar.                  |
| Build menampilkan peringatan ukuran file | Periksa ukuran bundle dan pertimbangkan optimasi code splitting jika diperlukan.   |

## 13. Keamanan dan Hal yang Perlu Diperhatikan

1. Gunakan jaringan Ethereum Sepolia untuk seluruh pengujian aplikasi.
2. Jangan membagikan private key maupun Secret Recovery Phrase MetaMask kepada siapa pun.
3. Jangan mengunggah file `.env` yang berisi informasi rahasia ke repositori publik.
4. Pastikan alamat wallet yang digunakan sudah benar sebelum melakukan transaksi.
5. Periksa kembali detail transaksi sebelum menyetujui permintaan dari MetaMask.
6. Transaksi blockchain yang telah dikonfirmasi umumnya tidak dapat dibatalkan.
7. Pastikan konfigurasi Smart Contract sesuai dengan deployment yang digunakan.
8. Lakukan pemeriksaan keamanan Smart Contract dan backend sebelum aplikasi digunakan dalam lingkungan produksi.

## 14. Pengembangan Selanjutnya

Beberapa pengembangan yang dapat dilakukan pada UKTChain antara lain:

- Deployment aplikasi frontend dan backend ke server hosting.
- Optimasi performa dan ukuran bundle frontend.
- Peningkatan keamanan Smart Contract.
- Penambahan dokumentasi API backend.
- Pengembangan fitur pelaporan transaksi.
- Peningkatan pengalaman pengguna pada perangkat mobile.

## 15. Lisensi

Proyek UKTChain dikembangkan sebagai proyek aplikasi sistem pembayaran Uang Kuliah Tunggal berbasis teknologi blockchain Ethereum.

Informasi lisensi dapat ditambahkan sesuai ketentuan distribusi dan kepemilikan proyek.

---

**UKTChain**  
_Sistem Pembayaran Uang Kuliah Tunggal Berbasis Blockchain Ethereum._

Menggunakan Ethereum Sepolia Testnet untuk pengujian transaksi.
