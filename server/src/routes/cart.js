const express = require("express");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

function getCart(userId) {
  const rows = db
    .prepare(
      `SELECT p.*, ci.quantity FROM cart_items ci JOIN products p ON p.id = ci.productId WHERE ci.userId = ?`
    )
    .all(userId);
  return rows.map((r) => ({ ...r, images: JSON.parse(r.images || "[]") }));
}

router.get("/", requireAuth, (req, res) => {
  res.json({ items: getCart(req.user.id) });
});

router.post("/:productId", requireAuth, (req, res) => {
  const { quantity = 1 } = req.body;
  const product = db.prepare("SELECT id FROM products WHERE id = ?").get(req.params.productId);
  if (!product) return res.status(404).json({ error: "Товар не найден" });

  const existing = db
    .prepare("SELECT * FROM cart_items WHERE userId = ? AND productId = ?")
    .get(req.user.id, req.params.productId);

  if (existing) {
    db.prepare("UPDATE cart_items SET quantity = quantity + ? WHERE userId = ? AND productId = ?").run(
      quantity,
      req.user.id,
      req.params.productId
    );
  } else {
    db.prepare("INSERT INTO cart_items (userId, productId, quantity) VALUES (?, ?, ?)").run(
      req.user.id,
      req.params.productId,
      quantity
    );
  }
  res.json({ items: getCart(req.user.id) });
});

router.put("/:productId", requireAuth, (req, res) => {
  const { quantity } = req.body;
  if (quantity == null || quantity < 1) {
    return res.status(400).json({ error: "Количество должно быть не меньше 1" });
  }
  db.prepare("UPDATE cart_items SET quantity = ? WHERE userId = ? AND productId = ?").run(
    quantity,
    req.user.id,
    req.params.productId
  );
  res.json({ items: getCart(req.user.id) });
});

router.delete("/:productId", requireAuth, (req, res) => {
  db.prepare("DELETE FROM cart_items WHERE userId = ? AND productId = ?").run(
    req.user.id,
    req.params.productId
  );
  res.json({ items: getCart(req.user.id) });
});

router.delete("/", requireAuth, (req, res) => {
  db.prepare("DELETE FROM cart_items WHERE userId = ?").run(req.user.id);
  res.json({ items: [] });
});

module.exports = router;
