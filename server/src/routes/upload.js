const express = require("express");
const upload = require("../middleware/upload");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Any authenticated user can upload (used for avatar uploads by clients
// and product image uploads by admins - product write routes are still
// protected by requireAdmin).
router.post("/", requireAuth, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Файл не передан" });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;
