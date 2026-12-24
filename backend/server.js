require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", process.env.FRONTEND_URL].filter(Boolean),
  }),
);

app.use(express.json());

// Penyimpanan sementara file
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

// Endpoint pemeriksaan backend
app.get("/", (req, res) => {
  res.json({
    message: "UKTChain Backend aktif",
  });
});

// Endpoint upload IPFS Pinata
app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "File belum dipilih.",
      });
    }

    if (!process.env.PINATA_JWT) {
      throw new Error("PINATA_JWT belum dikonfigurasi.");
    }

    const formData = new FormData();

    const fileBlob = new Blob([req.file.buffer], { type: req.file.mimetype });

    formData.append("file", fileBlob, req.file.originalname);

    const response = await fetch("https://uploads.pinata.cloud/v3/files", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PINATA_JWT}`,
      },
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Pinata error:", result);

      return res.status(response.status).json({
        success: false,
        message: "Upload ke Pinata gagal.",
      });
    }

    const cid = result.data?.cid;

    if (!cid) {
      throw new Error("CID tidak ditemukan dari respons Pinata.");
    }

    return res.status(200).json({
      success: true,
      message: "File berhasil diunggah ke IPFS.",
      cid: cid,
    });
  } catch (error) {
    console.error("Upload error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message || "Terjadi kesalahan server.",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`UKTChain Backend berjalan di port ${PORT}`);
});
