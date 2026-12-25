import { BrowserProvider, Contract, formatEther } from "ethers";

import { CONTRACT_ADDRESS } from "../config/contractConfig";
import { UKTCHAIN_ABI } from "../config/contractABI";

import {
  NETWORK_CHAIN_ID,
  MAX_FILE_SIZE,
  ALLOWED_FILE_TYPES,
  ERROR_MESSAGES,
} from "../utils/constants";

import {
  validateStudentId,
  validateAmount,
  validateSemester,
  validateWalletAddress,
} from "../utils/validators";

// =============================================
// KONFIGURASI IPFS
// =============================================

const BACKEND_URL = "http://localhost:5000";
const IPFS_GATEWAY = "https://dweb.link/ipfs/";

// =============================================
// HELPER PENANGANAN ERROR
// =============================================

function getErrorMessage(error, fallback = "Terjadi kesalahan.") {
  return (
    error?.reason ||
    error?.shortMessage ||
    error?.info?.error?.message ||
    error?.message ||
    fallback
  );
}

// =============================================
// HELPER VALIDASI
// =============================================

function checkValidation(validation) {
  if (!validation.valid) {
    throw new Error(validation.message);
  }
}

// =============================================
// HELPER FORMAT URL IPFS
// =============================================

export function getIPFSUrl(cid) {
  if (!cid || typeof cid !== "string" || !cid.trim()) {
    throw new Error("CID IPFS tidak valid.");
  }

  return `${IPFS_GATEWAY}${encodeURIComponent(cid.trim())}`;
}

// =============================================
// KONEKSI SMART CONTRACT
// =============================================

export async function getContract(readOnly = false) {
  if (!window.ethereum) {
    throw new Error(ERROR_MESSAGES.WALLET_NOT_FOUND);
  }

  const provider = new BrowserProvider(window.ethereum);

  // Memeriksa jaringan blockchain
  const network = await provider.getNetwork();

  if (Number(network.chainId) !== NETWORK_CHAIN_ID) {
    throw new Error(ERROR_MESSAGES.WRONG_NETWORK);
  }

  // Memeriksa keberadaan Smart Contract
  const code = await provider.getCode(CONTRACT_ADDRESS);

  if (code === "0x") {
    throw new Error(
      "Smart Contract tidak ditemukan pada alamat ini di Sepolia.",
    );
  }

  // Koneksi read-only
  if (readOnly) {
    return new Contract(CONTRACT_ADDRESS, UKTCHAIN_ABI, provider);
  }

  // Koneksi menggunakan signer MetaMask
  const signer = await provider.getSigner();

  return new Contract(CONTRACT_ADDRESS, UKTCHAIN_ABI, signer);
}

// =============================================
// MENGAMBIL SELURUH ID MAHASISWA
// =============================================

export async function getAllStudentIds() {
  const contract = await getContract(true);

  const studentIds = await contract.getStudentIds();

  return studentIds.map((id) => id.toString());
}

// =============================================
// MENGAMBIL DATA MAHASISWA BERDASARKAN ID
// =============================================

export async function getStudentById(studentId) {
  checkValidation(validateStudentId(studentId));

  const contract = await getContract(true);

  const student = await contract.students(BigInt(studentId));

  return {
    studentId: student.studentId.toString(),
    walletAddress: student.walletAddress,
    isRegistered: student.isRegistered,
  };
}

// =============================================
// REGISTRASI MAHASISWA
// =============================================

export async function registerStudent(studentId, walletAddress) {
  checkValidation(validateStudentId(studentId));
  checkValidation(validateWalletAddress(walletAddress));

  const contract = await getContract(false);

  // Memastikan wallet adalah admin
  const signerAddress = await contract.runner.getAddress();
  const adminAddress = await contract.admin();

  if (signerAddress.toLowerCase() !== adminAddress.toLowerCase()) {
    throw new Error("Wallet yang digunakan bukan admin.");
  }

  // Mengirim transaksi registrasi
  const transaction = await contract.registerStudent(
    BigInt(studentId),
    walletAddress,
  );

  const receipt = await transaction.wait();

  if (!receipt || receipt.status !== 1) {
    throw new Error("Transaksi registrasi mahasiswa gagal.");
  }

  return {
    transactionHash: receipt.hash,
    status: receipt.status,
  };
}

// =============================================
// MEMBUAT TAGIHAN UKT
// =============================================

export async function createInvoice(studentId, amount, semester, metadataCID) {
  checkValidation(validateStudentId(studentId));
  checkValidation(validateAmount(amount));
  checkValidation(validateSemester(semester));

  if (!metadataCID || typeof metadataCID !== "string" || !metadataCID.trim()) {
    throw new Error("CID metadata tidak boleh kosong.");
  }

  const contract = await getContract(false);

  // Memastikan wallet adalah admin
  const signerAddress = await contract.runner.getAddress();
  const adminAddress = await contract.admin();

  if (signerAddress.toLowerCase() !== adminAddress.toLowerCase()) {
    throw new Error("Hanya admin yang dapat membuat tagihan.");
  }

  // Memastikan mahasiswa sudah terdaftar
  const student = await contract.students(BigInt(studentId));

  if (!student.isRegistered) {
    throw new Error("Mahasiswa belum terdaftar.");
  }

  // Mengirim transaksi
  const transaction = await contract.createInvoice(
    BigInt(studentId),
    BigInt(amount),
    BigInt(semester),
    metadataCID.trim(),
  );

  const receipt = await transaction.wait();

  if (!receipt || receipt.status !== 1) {
    throw new Error("Transaksi pembuatan tagihan gagal.");
  }

  // Mengambil ID invoice dari event
  const event = receipt.logs
    .map((log) => {
      try {
        return contract.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .find((log) => log?.name === "InvoiceCreated");

  if (!event) {
    throw new Error(
      "Transaksi berhasil, tetapi event InvoiceCreated tidak ditemukan.",
    );
  }

  return {
    transactionHash: receipt.hash,
    invoiceId: event.args.invoiceId.toString(),
    status: receipt.status,
  };
}

// =============================================
// HELPER FORMAT DATA TAGIHAN
// =============================================

function formatInvoiceData(invoice) {
  return {
    invoiceId: invoice.invoiceId.toString(),
    studentId: invoice.studentId.toString(),
    amountWei: invoice.amount.toString(),
    amountEth: formatEther(invoice.amount),
    semester: invoice.semester.toString(),
    metadataCID: invoice.metadataCID,
    isPaid: invoice.isPaid,
  };
}

// =============================================
// MENGAMBIL SELURUH TAGIHAN
// =============================================

export async function getAllInvoices() {
  const contract = await getContract(true);

  const invoiceIds = await contract.getInvoiceIds();

  const invoiceData = await Promise.all(
    invoiceIds.map(async (id) => {
      const invoice = await contract.invoices(id);

      return formatInvoiceData(invoice);
    }),
  );

  return invoiceData;
}

// =============================================
// MENCARI TAGIHAN BERDASARKAN WALLET MAHASISWA
// =============================================

export async function getInvoicesByStudentWallet(walletAddress) {
  if (!walletAddress) {
    throw new Error("Alamat wallet tidak ditemukan.");
  }

  checkValidation(validateWalletAddress(walletAddress));

  const contract = await getContract(true);

  const studentIds = await contract.getStudentIds();

  let registeredStudent = null;

  // Mencari mahasiswa berdasarkan alamat wallet
  for (const id of studentIds) {
    const student = await contract.students(id);

    if (student.walletAddress.toLowerCase() === walletAddress.toLowerCase()) {
      registeredStudent = student.studentId.toString();
      break;
    }
  }

  if (!registeredStudent) {
    throw new Error("Wallet belum terdaftar sebagai mahasiswa.");
  }

  // Mengambil seluruh invoice
  const invoiceIds = await contract.getInvoiceIds();

  const studentInvoices = [];

  for (const id of invoiceIds) {
    const invoice = await contract.invoices(id);

    if (invoice.studentId.toString() === registeredStudent) {
      studentInvoices.push(formatInvoiceData(invoice));
    }
  }

  return studentInvoices;
}

// =============================================
// PEMBAYARAN TAGIHAN UKT
// =============================================

export async function payInvoice(invoiceId) {
  try {
    // Validasi ID invoice
    if (!/^[1-9]\d*$/.test(String(invoiceId))) {
      throw new Error("ID tagihan tidak valid.");
    }

    const contract = await getContract(false);

    // Mengambil wallet mahasiswa
    const signerAddress = await contract.runner.getAddress();

    const id = BigInt(invoiceId);

    // Memeriksa ID invoice
    const invoiceCount = await contract.invoiceCount();

    if (id <= 0n || id > invoiceCount) {
      throw new Error("Invoice tidak ditemukan.");
    }

    // Mengambil data invoice
    const invoice = await contract.invoices(id);

    if (invoice.isPaid) {
      throw new Error("Tagihan sudah dibayar.");
    }

    // Memeriksa kepemilikan invoice
    const student = await contract.students(invoice.studentId);

    if (student.walletAddress.toLowerCase() !== signerAddress.toLowerCase()) {
      throw new Error("Wallet MetaMask bukan pemilik tagihan ini.");
    }

    // Memeriksa saldo mahasiswa
    const provider = contract.runner.provider;

    const balance = await provider.getBalance(signerAddress);

    const paymentAmount = invoice.amount;

    if (balance < paymentAmount) {
      throw new Error("Saldo Sepolia ETH tidak mencukupi untuk pembayaran.");
    }

    // Simulasi transaksi sebelum dikirim
    await contract.payInvoice.staticCall(id, {
      value: paymentAmount,
    });

    // Mengirim pembayaran
    const transaction = await contract.payInvoice(id, {
      value: paymentAmount,
    });

    const receipt = await transaction.wait();

    if (!receipt || receipt.status !== 1) {
      throw new Error("Transaksi pembayaran gagal.");
    }

    return {
      invoiceId: id.toString(),
      transactionHash: receipt.hash,
      status: receipt.status,
    };
  } catch (error) {
    console.error("PAYMENT ERROR:", error);

    throw new Error(getErrorMessage(error, "Pembayaran UKT gagal."));
  }
}

// =============================================
// UPLOAD FILE KE IPFS MELALUI BACKEND PINATA
// =============================================

export async function uploadFileToIPFS(file) {
  if (!file) {
    throw new Error(ERROR_MESSAGES.FILE_REQUIRED);
  }

  // Memeriksa ukuran file
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(ERROR_MESSAGES.FILE_TOO_LARGE);
  }

  // Memeriksa tipe file
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    throw new Error("Format file tidak diizinkan. Gunakan PDF, PNG, atau JPG.");
  }

  const formData = new FormData();

  formData.append("file", file);

  let response;

  try {
    // Mengirim file ke backend
    response = await fetch(`${BACKEND_URL}/api/upload`, {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error(
      "Backend tidak dapat dihubungi. Pastikan server backend berjalan.",
    );
  }

  // Membaca respons backend
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error(ERROR_MESSAGES.UPLOAD_FAILED);
  }

  // Memeriksa status upload
  if (!response.ok || !result.success) {
    throw new Error(result.message || ERROR_MESSAGES.UPLOAD_FAILED);
  }

  // Memastikan CID tersedia
  if (!result.cid || typeof result.cid !== "string" || !result.cid.trim()) {
    throw new Error("CID tidak ditemukan dari respons backend.");
  }

  // Mengembalikan CID untuk disimpan ke Smart Contract
  return result.cid.trim();
}

// =============================================
// MEMERIKSA STATUS REGISTRASI MAHASISWA
// =============================================

export async function checkStudentRegistered(studentId) {
  checkValidation(validateStudentId(studentId));

  const contract = await getContract(true);

  const student = await contract.students(BigInt(studentId));

  return student.isRegistered;
}

// =============================================
// MENGAMBIL SALDO SMART CONTRACT
// =============================================

export async function getAvailableFunds() {
  const contract = await getContract(true);

  const funds = await contract.fundsAvailable();

  return {
    amountWei: funds.toString(),
    amountEth: formatEther(funds),
  };
}

// =============================================
// PENARIKAN DANA OLEH ADMIN
// =============================================

export async function withdrawFunds() {
  const contract = await getContract(false);

  // Memeriksa wallet admin
  const signerAddress = await contract.runner.getAddress();
  const adminAddress = await contract.admin();

  if (signerAddress.toLowerCase() !== adminAddress.toLowerCase()) {
    throw new Error("Hanya admin yang dapat menarik dana.");
  }

  // Mengambil saldo tersedia
  const funds = await contract.fundsAvailable();

  if (funds <= 0n) {
    throw new Error("Tidak ada dana untuk ditarik.");
  }

  // Simulasi transaksi
  await contract.withdrawFunds.staticCall();

  // Mengirim transaksi
  const transaction = await contract.withdrawFunds();

  const receipt = await transaction.wait();

  if (!receipt || receipt.status !== 1) {
    throw new Error("Penarikan dana gagal.");
  }

  return {
    amountWei: funds.toString(),
    amountEth: formatEther(funds),
    transactionHash: receipt.hash,
    status: receipt.status,
  };
}
