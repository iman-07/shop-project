const express = require("express");
const { nanoid } = require("nanoid");
const db = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// Checkout: converts current cart into an order (simulated payment - no real gateway).
router.post("/checkout", requireAuth, (req, res) => {
  const cartRows = db
    .prepare(
      `SELECT p.id as productId, p.title, p.price, ci.quantity FROM cart_items ci
       JOIN products p ON p.id = ci.productId WHERE ci.userId = ?`
    )
    .all(req.user.id);

  if (cartRows.length === 0) {
    return res.status(400).json({ error: "Корзина пуста" });
  }

  const total = cartRows.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const id = nanoid();
  db.prepare(
    `INSERT INTO orders (id, userId, items, total, status) VALUES (?, ?, ?, ?, 'paid')`
  ).run(id, req.user.id, JSON.stringify(cartRows), total);

  db.prepare("DELETE FROM cart_items WHERE userId = ?").run(req.user.id);

  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  res.status(201).json({ order: { ...order, items: JSON.parse(order.items) } });
});

router.get("/my", requireAuth, (req, res) => {
  const rows = db
    .prepare("SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC")
    .all(req.user.id);
  res.json({ items: rows.map((r) => ({ ...r, items: JSON.parse(r.items) })) });
});

router.get("/", requireAuth, requireAdmin, (req, res) => {
  const rows = db
    .prepare(
      `SELECT o.*, u.email as userEmail, u.name as userName FROM orders o
       JOIN users u ON u.id = o.userId ORDER BY o.createdAt DESC`
    )
    .all();
  res.json({ items: rows.map((r) => ({ ...r, items: JSON.parse(r.items) })) });
});

module.exports = router;
