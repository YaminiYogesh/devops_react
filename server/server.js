const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const db = require("./db");
const s3 = require("./s3");

const { PutObjectCommand } = require("@aws-sdk/client-s3");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve React production files
app.use(express.static(path.join(__dirname, "../client/dist")));

// Multer configuration
const upload = multer({
    storage: multer.memoryStorage()
});

// =========================
// API: Get users from RDS
// =========================
app.get("/api/users", (req, res) => {
    const sql = "SELECT * FROM users";

    db.query(sql, (error, results) => {
        if (error) {
            console.error("Database query failed:", error);

            return res.status(500).json({
                error: "Database query failed"
            });
        }

        res.json(results);
    });
});

// =========================
// API: Upload file to S3
// =========================
app.post("/api/upload", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                error: "No file uploaded"
            });
        }

        const command = new PutObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME,
            Key: `uploads/${Date.now()}-${req.file.originalname}`,
            Body: req.file.buffer,
            ContentType: req.file.mimetype
        });

        await s3.send(command);

        res.json({
            message: "File uploaded successfully",
            fileName: req.file.originalname
        });

    } catch (error) {
        console.error("S3 upload error:", error);

        res.status(500).json({
            error: "File upload failed"
        });
    }
});

// =========================
// Start server
// =========================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});