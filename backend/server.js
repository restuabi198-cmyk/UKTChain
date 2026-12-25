require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { PinataSDK } = require("pinata");

const app = express();

const PORT = process.env.PORT || 5000;
const PINATA_JWT = process.env.PINATA_JWT;

if (!PINATA_JWT) {
  throw new Error("PINATA_JWT belum dikonfigurasi.");
}

// Inisialisasi Pinata
const pinata = new PinataSDK({
  pinataJwt: PINATA_JWT,
});

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

// Upload sementara di memori
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

// Pemeriksaan backend
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "UKTChain Backend aktif",
  });
});

// Pemeriksaan kesehatan backend
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend siap.",
  });
});

// Upload dokumen ke Public IPFS
app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "File belum dipilih.",
      });
    }

    const allowedTypes = ["application/pdf", "image/png", "image/jpeg"];

    if (!allowedTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: "Format file harus PDF, PNG, atau JPG.",
      });
    }

    const file = new File([req.file.buffer], req.file.originalname, {
      type: req.file.mimetype,
    });

    const result = await pinata.upload.public.file(file);

    const cid = result.cid;

    if (!cid) {
      throw new Error("CID tidak ditemukan.");
    }

    const url = `https://dweb.link/ipfs/${cid}`;

    return res.status(200).json({
      success: true,
      message: "Dokumen berhasil diunggah ke Public IPFS.",
      cid,
      url,
    });
  } catch (error) {
    console.error("Upload IPFS gagal:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengunggah dokumen ke IPFS.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`UKTChain Backend berjalan di http://localhost:${PORT}`);
});
