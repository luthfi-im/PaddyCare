require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const pool = require("./db/pool");
const RECOMMENDATIONS = require("./recommendations");

const app = express();
const PORT = process.env.PORT || 5000;
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    console.error("JWT_SECRET belum diset di .env. Server berhenti.");
    process.exit(1);
}

app.use(cors());
app.use(express.json());

// Folder lokal untuk menyimpan foto hasil deteksi
const UPLOAD_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
app.use("/uploads", express.static(UPLOAD_DIR));

const upload = multer({ storage: multer.memoryStorage() });

// ── Middleware: verifikasi token JWT ──────────────────────────────
function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1]; // format: "Bearer <token>"

    if (!token) {
        return res.status(401).json({ error: "Tidak ada token. Silakan masuk terlebih dahulu." });
    }

    jwt.verify(token, JWT_SECRET, (err, payload) => {
        if (err) {
            return res.status(403).json({ error: "Token tidak valid atau kedaluwarsa." });
        }
        req.userId = payload.userId;
        next();
    });
}

// ── AUTH: Register ─────────────────────────────────────────────────
app.post("/api/register", async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: "Username, email, dan password wajib diisi." });
    }
    if (password.length < 8) {
        return res.status(400).json({ error: "Password minimal 8 karakter." });
    }

    try {
        const existing = await pool.query(
            "SELECT id FROM users WHERE username = $1 OR email = $2",
            [username, email]
        );
        if (existing.rows.length > 0) {
            return res.status(409).json({ error: "Username atau email sudah terdaftar." });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const result = await pool.query(
            "INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email",
            [username, email, passwordHash]
        );

        return res.status(201).json({ user: result.rows[0] });
    } catch (error) {
        console.error("Error saat registrasi:", error.message);
        return res.status(500).json({ error: "Gagal membuat akun." });
    }
});

// ── AUTH: Login ─────────────────────────────────────────────────────
app.post("/api/login", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "Username dan password wajib diisi." });
    }

    try {
        const result = await pool.query(
            "SELECT id, username, password_hash FROM users WHERE username = $1 OR email = $1",
            [username]
        );
        const user = result.rows[0];

        // pesan error disamakan (user tidak ada / password salah) supaya tidak
        // membocorkan username mana yang terdaftar
        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ error: "Username atau password salah." });
        }

        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
        return res.json({ token, user: { id: user.id, username: user.username } });
    } catch (error) {
        console.error("Error saat login:", error.message);
        return res.status(500).json({ error: "Gagal memproses login." });
    }
});

// ── AUTH: Lupa password (kirim token reset) ─────────────────────────
app.post("/api/forgot-password", async (req, res) => {
    const { identifier } = req.body;
    if (!identifier) {
        return res.status(400).json({ error: "Username atau email wajib diisi." });
    }

    try {
        const result = await pool.query(
            "SELECT id, email FROM users WHERE username = $1 OR email = $1",
            [identifier]
        );
        const user = result.rows[0];

        // selalu balas sukses walau user tidak ditemukan, supaya tidak
        // membocorkan akun mana yang terdaftar di sistem
        if (user) {
            const resetToken = crypto.randomBytes(32).toString("hex");
            const expires = new Date(Date.now() + 30 * 60 * 1000); // 30 menit

            await pool.query(
                "UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE id = $3",
                [resetToken, expires, user.id]
            );

            // TODO: kirim email beneran pakai layanan seperti Resend/Nodemailer.
            // Untuk sekarang, link-nya dicetak di terminal backend supaya bisa
            // dites manual dulu.
            console.log(`[reset-password] Link untuk ${user.email}: http://localhost:5173/reset-password?token=${resetToken}`);
        }

        return res.json({ message: "Jika akun terdaftar, tautan reset telah dikirim." });
    } catch (error) {
        console.error("Error saat forgot-password:", error.message);
        return res.status(500).json({ error: "Gagal memproses permintaan." });
    }
});

// ── AUTH: Reset password pakai token ────────────────────────────────
app.post("/api/reset-password", async (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
        return res.status(400).json({ error: "Token dan password baru wajib diisi." });
    }
    if (newPassword.length < 8) {
        return res.status(400).json({ error: "Password minimal 8 karakter." });
    }

    try {
        const result = await pool.query(
            "SELECT id FROM users WHERE reset_token = $1 AND reset_token_expires > now()",
            [token]
        );
        const user = result.rows[0];

        if (!user) {
            return res.status(400).json({ error: "Token tidak valid atau sudah kedaluwarsa." });
        }

        const passwordHash = await bcrypt.hash(newPassword, 10);
        await pool.query(
            "UPDATE users SET password_hash = $1, reset_token = NULL, reset_token_expires = NULL WHERE id = $2",
            [passwordHash, user.id]
        );

        return res.json({ message: "Password berhasil diubah. Silakan masuk kembali." });
    } catch (error) {
        console.error("Error saat reset-password:", error.message);
        return res.status(500).json({ error: "Gagal mengubah password." });
    }
});

// ── PREDIKSI (sekarang butuh login + simpan ke riwayat) ─────────────
app.post("/api/predict", authenticateToken, upload.single("image"), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "Tidak ada file gambar yang diunggah." });
    }

    try {
        const formData = new FormData();
        formData.append("image", req.file.buffer, {
            filename: req.file.originalname,
            contentType: req.file.mimetype,
        });

        const mlResponse = await axios.post(`${ML_SERVICE_URL}/predict`, formData, {
            headers: formData.getHeaders(),
            timeout: 30000,
        });

        const { predicted_class, confidence, all_probabilities } = mlResponse.data;
        const rekomendasi = RECOMMENDATIONS[predicted_class];

        if (!rekomendasi) {
            return res.status(500).json({
                error: `Kelas '${predicted_class}' tidak ditemukan di basis rekomendasi.`,
            });
        }

        // Simpan foto ke folder lokal
        const ext = path.extname(req.file.originalname) || ".jpg";
        const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
        fs.writeFileSync(path.join(UPLOAD_DIR, filename), req.file.buffer);
        const imagePath = `/uploads/${filename}`;

        // Simpan hasil ke riwayat
        await pool.query(
            `INSERT INTO detections
                (user_id, disease_name, confidence, risk_level, image_path, penanganan_agronomis, penanganan_kimiawi)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
                req.userId,
                rekomendasi.nama_penyakit,
                confidence,
                rekomendasi.tingkat_risiko,
                imagePath,
                JSON.stringify(rekomendasi.penanganan_agronomis || []),
                JSON.stringify(rekomendasi.penanganan_kimiawi || []),
            ]
        );

        return res.json({
            prediksi: {
                kelas: predicted_class,
                confidence: confidence,
                semua_probabilitas: all_probabilities,
            },
            rekomendasi: rekomendasi,
            gambar: imagePath,
        });
    } catch (error) {
        console.error("Error saat memanggil ML service:", error.message);

        if (error.code === "ECONNREFUSED") {
            return res.status(503).json({
                error: "ML service (Python) tidak dapat dihubungi. Pastikan app.py sudah dijalankan di port 8000.",
            });
        }

        return res.status(500).json({ error: "Terjadi kesalahan saat memproses prediksi." });
    }
});

// ── RIWAYAT DETEKSI ───────────────────────────────────────────────
app.get("/api/history", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, disease_name, confidence, risk_level, image_path, created_at
             FROM detections
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [req.userId]
        );
        return res.json({ history: result.rows });
    } catch (error) {
        console.error("Error saat mengambil riwayat:", error.message);
        return res.status(500).json({ error: "Gagal mengambil riwayat deteksi." });
    }
});

app.delete("/api/history", authenticateToken, async (req, res) => {
    try {
        await pool.query("DELETE FROM detections WHERE user_id = $1", [req.userId]);
        return res.json({ message: "Riwayat berhasil dihapus." });
    } catch (error) {
        console.error("Error saat menghapus riwayat:", error.message);
        return res.status(500).json({ error: "Gagal menghapus riwayat." });
    }
});

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.listen(PORT, () => {
    console.log(`Backend Express berjalan di http://localhost:${PORT}`);
});