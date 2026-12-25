// =============================================
// KONSTANTA JARINGAN BLOCKCHAIN
// =============================================

export const NETWORK_NAME = "Ethereum Sepolia";

export const NETWORK_CHAIN_ID = 11155111;

export const NETWORK_EXPLORER_URL = "https://sepolia.etherscan.io";

// =============================================
// KONSTANTA IPFS
// =============================================

export const IPFS_GATEWAY_URL = "https://dweb.link/ipfs/";

export const MAX_FILE_SIZE = 10 * 1024 * 1024;

export const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
];

// Public IPFS Gateway

export function getIPFSUrl(cid) {
  const cleanCID = String(cid || "").trim();

  if (!cleanCID) return "";

  return `${IPFS_GATEWAY_URL}${encodeURIComponent(cleanCID)}`;
}


// =============================================
// KONSTANTA VALIDASI
// =============================================

export const MIN_STUDENT_ID = 1;

export const MIN_UKT_AMOUNT = 1;

export const MIN_SEMESTER = 1;

// =============================================
// KONSTANTA STATUS TAGIHAN
// =============================================

export const INVOICE_STATUS = {
  PAID: "Lunas",
  UNPAID: "Belum Dibayar",
};

// =============================================
// KONSTANTA PESAN APLIKASI
// =============================================

export const ERROR_MESSAGES = {
  WALLET_NOT_FOUND: "MetaMask tidak ditemukan.",
  WRONG_NETWORK: "Silakan pilih jaringan Sepolia.",
  INVALID_STUDENT_ID: "ID mahasiswa tidak valid.",
  INVALID_AMOUNT: "Nominal UKT tidak valid.",
  INVALID_SEMESTER: "Semester tidak valid.",
  FILE_REQUIRED: "Silakan pilih dokumen terlebih dahulu.",
  FILE_TOO_LARGE: "Ukuran file maksimal 10 MB.",
  UPLOAD_FAILED: "Upload dokumen ke IPFS gagal.",
};
