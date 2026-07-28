const express = require("express");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT p.* FROM favorites f JOIN products p ON p.id = f.productId WHERE f.userId = ?`
    )
    .all(req.user.id);
  res.json({ items: rows.map((r) => ({ ...r, images: JSON.parse(r.images || "[]") })) });
});

router.post("/:productId", requireAuth, (req, res) => {
  const product = db.prepare("SELECT id FROM products WHERE id = ?").get(req.params.productId);
  if (!product) return res.status(404).json({ error: "Товар не найден" });
  db.prepare(
    "INSERT OR IGNORE INTO favorites (userId, productId) VALUES (?, ?)"
  ).run(req.user.id, req.params.productId);
  res.json({ ok: true });
});

router.delete("/:productId", requireAuth, (req, res) => {
  db.prepare("DELETE FROM favorites WHERE userId = ? AND productId = ?").run(
    req.user.id,
    req.params.productId
  );
  res.json({ ok: true });
});

module.exports = router;
