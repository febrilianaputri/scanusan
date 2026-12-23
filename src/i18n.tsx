import { createContext, useContext, useEffect, useState } from "react"
import type { ReactNode } from "react"

export type Language = "en" | "id"

const translations: Record<string, string> = {
  MAIN: "UTAMA",
  MONITORING: "PEMANTAUAN",
  MANAGEMENT: "MANAJEMEN",
  "Inventory Management": "Manajemen Inventaris",
  Administrator: "Administrator",
  Operator: "Operator",
  Inventory: "Inventaris",
  Transactions: "Transaksi",
  Reports: "Laporan",
  Suppliers: "Pemasok",
  Users: "Pengguna",
  Settings: "Pengaturan",
  "My Profile": "Profil Saya",
  "Account Settings": "Pengaturan Akun",
  "Stock Transaction": "Transaksi Stok",
  "Scan Activity": "Aktivitas Pemindaian",
  Dashboard: "Dasbor",
  "Overview of your inventory and scanner activity":
    "Ringkasan inventaris dan aktivitas pemindai",
  "Manage products and current stock levels":
    "Kelola produk dan tingkat stok saat ini",
  "Track every inventory movement": "Lacak setiap pergerakan inventaris",
  "Scan and process inventory movements":
    "Pindai dan proses pergerakan inventaris",
  "Monitor connected barcode scanning devices":
    "Pantau perangkat pemindai barcode yang terhubung",
  "Inventory activity overview": "Ringkasan aktivitas inventaris",
  "Manage supplier relationships": "Kelola hubungan dengan pemasok",
  "Manage system users and roles": "Kelola pengguna dan peran sistem",
  "System configuration and preferences": "Konfigurasi dan preferensi sistem",
  "Manage your personal information": "Kelola informasi pribadi Anda",
  "Preferences, security, and notifications":
    "Preferensi, keamanan, dan notifikasi",
  Online: "Online",
  Offline: "Offline",
  View: "Lihat",
  "Find a page...": "Cari halaman...",
  "Search pages": "Cari halaman",
  Dark: "Gelap",
  Light: "Terang",
  Notifications: "Notifikasi",
  "No active inventory alerts.": "Tidak ada peringatan inventaris aktif.",
  "Open inventory": "Buka inventaris",
  "Sign out?": "Keluar?",
  "Are you sure you want to sign out of your account?":
    "Apakah Anda yakin ingin keluar dari akun?",
  Cancel: "Batal",
  "Sign Out": "Keluar",
  Products: "Produk",
  "Stock In": "Stok Masuk",
  "Stock Out": "Stok Keluar",
  "Low Stock": "Stok Menipis",
  "Out of Stock": "Stok Habis",
  "In inventory": "Di inventaris",
  "Recorded quantity": "Jumlah tercatat",
  "Needs restocking": "Perlu diisi ulang",
  Unavailable: "Tidak tersedia",
  "Recent Stock Movement": "Pergerakan Stok Terbaru",
  "Recent Transactions": "Transaksi Terbaru",
  All: "Semua",
  "Search product or barcode...": "Cari produk atau barcode...",
  "All Scanners": "Semua Pemindai",
  "All Users": "Semua Pengguna",
  Time: "Waktu",
  Barcode: "Barcode",
  Product: "Produk",
  Type: "Jenis",
  Qty: "Jumlah",
  "Prev Stock": "Stok Sebelumnya",
  "Current Stock": "Stok Saat Ini",
  Scanner: "Pemindai",
  User: "Pengguna",
  Category: "Kategori",
  "All Categories": "Semua Kategori",
  "Transaction Type": "Tipe Transaksi",
  "All Types": "Semua Tipe",
  "Stock In Only": "Stok Masuk Saja",
  "Stock Out Only": "Stok Keluar Saja",
  "Date range": "Rentang tanggal",
  "All dates": "Semua tanggal",
  "Last 7 days": "7 hari terakhir",
  "Last 30 days": "30 hari terakhir",
  Custom: "Kustom",
  From: "Dari",
  To: "Sampai",
  "Export Report": "Ekspor Laporan",
  "Exporting...": "Mengekspor...",
  "Filter category and date range before exporting.":
    "Pilih kategori dan rentang tanggal sebelum mengekspor.",
  "Transactions without a recorded date are excluded when a date filter is selected.":
    "Transaksi tanpa tanggal tercatat tidak disertakan saat filter tanggal dipilih.",
  "Please select a valid date range.": "Pilih rentang tanggal yang valid.",
  "No transactions match the selected filters.":
    "Tidak ada transaksi yang cocok dengan filter.",
  "All recorded activity": "Semua aktivitas tercatat",
  "Total Stock In": "Total Stok Masuk",
  "Total Stock Out": "Total Stok Keluar",
  "Net Movement": "Pergerakan Bersih",
  "Total Transactions": "Total Transaksi",
  "Stock In vs Stock Out": "Stok Masuk vs Stok Keluar",
  "Top Moving Products": "Produk dengan Pergerakan Tertinggi",
  moved: "bergerak",
  "WiFi Signal": "Sinyal WiFi",
  "Last Scan": "Pemindaian Terakhir",
  "Total Scans": "Total Pemindaian",
  "IP Address": "Alamat IP",
  Uptime: "Waktu Aktif",
  Good: "Baik",
  Low: "Rendah",
  "Last seen": "Terakhir terlihat",
  "Device is unreachable. Check power and network.":
    "Perangkat tidak dapat dijangkau. Periksa daya dan jaringan.",
  "Live Scan Activity": "Aktivitas Pemindaian Langsung",
  New: "Baru",
  "Waiting for barcode...": "Menunggu barcode...",
  "Point your IoT scanner at a product barcode":
    "Arahkan pemindai IoT ke barcode produk",
  "Connected • Ready to scan": "Terhubung • Siap memindai",
  "Scanning...": "Memindai...",
  "Barcode Detected": "Barcode Terdeteksi",
  "No Scannable Stock": "Tidak Ada Stok untuk Dipindai",
  "Add an in-stock product before simulating a scan.":
    "Tambahkan produk yang tersedia sebelum menyimulasikan pemindaian.",
  "Simulate Scan": "Simulasikan Pemindaian",
  Reset: "Atur Ulang",
  "Edit Product": "Edit Produk",
  "Add New Product": "Tambah Produk Baru",
  "Product Name": "Nama Produk",
  "Minimum Stock": "Stok Minimum",
  "Initial Stock": "Stok Awal",
  Location: "Lokasi",
  Supplier: "Pemasok",
  Unit: "Satuan",
  Battery: "Baterai",
  Today: "Hari ini",
  Local: "Lokal",
  Active: "Aktif",
  Registered: "Terdaftar",
  "Search products...": "Cari produk...",
  "Add Product": "Tambah Produk",
  Edit: "Ubah",
  Delete: "Hapus",
  "Delete product?": "Hapus produk {name}?",
  Showing: "Menampilkan",
  of: "dari",
  products: "produk",
  Out: "Habis",
  Actions: "Tindakan",
  "Min Stock": "Stok Minimum",
  "LIVE SCAN": "PEMINDAIAN LANGSUNG",
  "Demo Scanner": "Pemindai Demo",
  "Waiting for barcode scan...": "Menunggu pemindaian barcode...",
  "STOCK OUT": "STOK KELUAR",
  "Stock OUT": "Stok Keluar",
  "Stock IN": "Stok Masuk",
  "Scan or enter barcode": "Pindai atau masukkan barcode",
  "Product barcode": "Barcode produk",
  Quantity: "Jumlah",
  "New Stock": "Stok Baru",
  "Confirm Stock": "Konfirmasi Stok",
  Stock: "Stok",
  In: "Masuk",
  "SCANNING...": "MEMINDAI...",
  "403 — You do not have permission to open this page.":
    "403 — Anda tidak memiliki izin untuk membuka halaman ini.",
  "Type or scan barcode, then press Enter":
    "Ketik atau pindai barcode, lalu tekan Enter",
  "A connected scanner can type directly into this field.":
    "Pemindai yang terhubung dapat mengetik langsung pada kolom ini.",
  "Save Changes": "Simpan Perubahan",
  "Save Product": "Simpan Produk",
  "Please fill in all fields.": "Harap isi semua kolom.",
  "Login failed. Check your email and password, then try again.":
    "Login gagal. Periksa email dan kata sandi, lalu coba lagi.",
  "Welcome Back": "Selamat Datang Kembali",
  "Sign in to your inventory dashboard":
    "Masuk ke dasbor inventaris Anda",
  "Email Address": "Alamat Email",
  "Enter your email": "Masukkan email",
  Password: "Kata Sandi",
  "Enter your password": "Masukkan kata sandi",
  "Forgot Password?": "Lupa Kata Sandi?",
  "Remember me": "Ingat saya",
  "Sign In": "Masuk",
  "Reset password": "Reset kata sandi",
  "Checking secure session...": "Memeriksa sesi aman...",
  "Loading data from server...": "Memuat data dari server...",
  "Loading...": "Memuat...",
  "No users found": "Tidak ada pengguna ditemukan",
  "No scanner devices found in scanners table.":
    "Belum ada data perangkat pemindai di tabel scanners.",
  "No scan activity recorded yet.":
    "Belum ada aktivitas pemindaian tercatat.",
  "recent transactions": "transaksi terbaru",
  "No activity yet": "Belum ada aktivitas",
  "Active session": "Sesi aktif",
  "Just now": "Baru saja",
  "403 — You do not have permission to manage users.":
    "403 — Anda tidak memiliki izin untuk mengelola pengguna.",
  "Employee name": "Nama pegawai",
  Email: "Email",
  "Initial password (12-72 UTF-8 bytes)":
    "Kata sandi awal (12-72 byte UTF-8)",
  Admin: "Admin",
  "Add User": "Tambah Pengguna",
  "Delete User": "Hapus Pengguna",
  "Delete Permanently": "Hapus Permanen",
  "Are you sure you want to permanently delete this user from the database?":
    "Apakah Anda yakin ingin menghapus pengguna ini secara permanen dari database?",
  "Create employee account": "Buat akun pegawai",
  "Last Activity": "Aktivitas Terakhir",
  "Reset Password": "Atur Ulang Kata Sandi",
  "Deactivate user?": "Nonaktifkan pengguna {name}?",
  Disable: "Nonaktifkan",
  Role: "Peran",
  Status: "Status",
  "Password must be at least 12 characters.":
    "Kata sandi minimal 12 karakter.",
  "Password confirmation does not match.":
    "Konfirmasi kata sandi tidak cocok.",
  "New password for {name} (minimum 12 characters)":
    "Kata sandi baru untuk {name} (minimal 12 karakter)",
  "Re-enter the new password to confirm":
    "Masukkan ulang kata sandi baru untuk konfirmasi",
  "Password successfully reset for {name}":
    "Kata sandi berhasil diatur ulang untuk {name}",
  GENERAL: "UMUM",
  INVENTORY: "INVENTARIS",
  SCANNER: "PEMINDAI",
  APPEARANCE: "TAMPILAN",
  "Company Name": "Nama Perusahaan",
  "Warehouse Name": "Nama Gudang",
  Timezone: "Zona Waktu",
  "Default Unit": "Satuan Default",
  "Low Stock Threshold": "Batas Stok Menipis",
  "Stock Alert": "Peringatan Stok",
  "Send notifications when stock is low":
    "Kirim notifikasi saat stok menipis",
  "Stock alert": "Peringatan stok",
  Connected: "Terhubung",
  "Scanner Timeout (seconds)": "Batas Waktu Pemindai (detik)",
  "API Endpoint": "Endpoint API",
  Theme: "Tema",
  "Settings saved on this device": "Pengaturan tersimpan di perangkat ini",
  "Save Settings": "Simpan Pengaturan",
  "Real-Time Feed": "Umpan Waktu Nyata",
  Successful: "Berhasil",
  Failed: "Gagal",
  "Active Scanners": "Pemindai Aktif",
  Action: "Tindakan",
  Result: "Hasil",
  "Supplier name": "Nama pemasok",
  "Contact email or phone": "Email atau telepon kontak",
  "No transactions yet": "Belum ada transaksi",
  "Add Supplier": "Tambah Pemasok",
  Contact: "Kontak",
  "Last Transaction": "Transaksi Terakhir",
  Inactive: "Tidak aktif",
  "Delete supplier?": "Hapus pemasok {name}?",
  "Personal Information": "Informasi Pribadi",
  "Edit Profile": "Ubah Profil",
  Saving: "Menyimpan",
  "Saving...": "Menyimpan...",
  Save: "Simpan",
  "Save Profile": "Simpan Profil",
  "Full Name": "Nama Lengkap",
  "Phone Number": "Nomor Telepon",
  Phone: "Telepon",
  Position: "Jabatan",
  Department: "Departemen",
  "Recent Activity": "Aktivitas Terbaru",
  "Profile saved.": "Profil tersimpan.",
  "✓ Profile updated successfully": "✓ Profil berhasil diperbarui",
  "Logged in": "Masuk",
  PROFILE: "PROFIL",
  SECURITY: "KEAMANAN",
  NOTIFICATIONS: "NOTIFIKASI",
  "Change Password": "Ubah Kata Sandi",
  "Two-Factor Authentication": "Autentikasi Dua Faktor",
  "Add an extra layer of security to your account":
    "Tambahkan lapisan keamanan ekstra ke akun Anda",
  "Active Sessions": "Sesi Aktif",
  "Current session · Jakarta, ID": "Sesi saat ini · Jakarta, ID",
  "Email Notifications": "Notifikasi Email",
  "Receive activity summaries by email":
    "Terima ringkasan aktivitas melalui email",
  "Low Stock Alerts": "Peringatan Stok Menipis",
  "Get alerted when products fall below minimum":
    "Dapatkan peringatan saat stok produk di bawah batas minimum",
  "Scanner Offline Alerts": "Peringatan Pemindai Offline",
  "Notify when a scanner goes offline":
    "Beri tahu saat pemindai terputus",
  "Transaction Notifications": "Notifikasi Transaksi",
  "Notify on every stock movement": "Beri tahu setiap ada pergerakan stok",
  "DANGER ZONE": "ZONA BERBAHAYA",
  "Delete Account": "Hapus Akun",
  "Account deletion requires a configured identity service and is unavailable in this local demo.":
    "Penghapusan akun memerlukan layanan identitas yang dikonfigurasi dan tidak tersedia di demo lokal ini.",
  "Main Warehouse": "Gudang Utama",
  Excellent: "Sangat Baik",
  WiFi: "WiFi",
  "Back to Login": "Kembali ke Login",
  "IoT Scanner": "Pemindai IoT",
  "Report export failed.": "Laporan gagal diekspor.",
  "Unable to load export categories.": "Kategori ekspor gagal dimuat.",
  "Invalid export filters": "Filter ekspor tidak valid",
  "This account is inactive. Contact an Administrator.":
    "Akun ini belum aktif. Hubungi Administrator.",
  "The server is having problems. Please try again later.":
    "Layanan server sedang bermasalah. Coba lagi nanti.",
  "The authentication service is unreachable. Check your connection.":
    "Layanan autentikasi tidak dapat dijangkau. Periksa koneksi Anda.",
  "Login successful — redirecting...": "Login berhasil — mengalihkan...",
  "Login successful": "Login berhasil",
  "Signing in...": "Sedang masuk...",
  "Employee accounts are created by an Administrator.":
    "Akun pegawai dibuat oleh Administrator.",
  Requested: "Diminta",
  "but only": "tetapi hanya",
  available: "tersedia",
  "Insufficient Stock": "Stok Tidak Mencukupi",
  "Adjust Quantity": "Sesuaikan Jumlah",
  "Transaction Successful!": "Transaksi Berhasil!",
  "Product not found": "Produk tidak ditemukan",
  "Check the barcode or add the product to inventory first.":
    "Periksa barcode atau tambahkan produk ke inventaris terlebih dahulu.",
  "Scan Again": "Pindai Lagi",
}

const reverseTranslations: Record<string, string> = Object.fromEntries(
  Object.entries(translations).map(([en, id]) => [id, en])
)

interface LanguageContextValue {
  language: Language
  setLanguage: (language: Language) => void
  t: (text: string) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem("kami-inventory-language") === "id"
        ? "id"
        : "en"
    } catch {
      return "en"
    }
  })

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem("kami-inventory-language", language)
    } catch (error) {
      console.error("Unable to save language preference:", error)
    }
  }, [language])

  const translate = (text: string) => {
    if (!text) return text
    if (language === "id") {
      return translations[text] ?? text
    }
    return reverseTranslations[text] ?? text
  }

  const value = {
    language,
    setLanguage,
    t: translate,
  }

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider")
  return context
}
