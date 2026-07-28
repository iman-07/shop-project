const express = require("express");
const { nanoid } = require("nanoid");
const db = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", (req, res) => {
  const rows = db.prepare("SELECT * FROM categories ORDER BY name ASC").all();
  res.json({ items: rows });
});

router.post("/", requireAuth, requireAdmin, (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Название категории обязательно" });
  const existing = db.prepare("SELECT id FROM categories WHERE name = ?").get(name);
  if (existing) return res.status(409).json({ error: "Такая категория уже есть" });
  const id = nanoid();
  db.prepare("INSERT INTO categories (id, name) VALUES (?, ?)").run(id, name);
  res.status(201).json({ category: { id, name } });
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
