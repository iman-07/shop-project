const express = require("express");
const { nanoid } = require("nanoid");
const db = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /api/banners?placement=home_top  (public - only active banners unless admin)
router.get("/", (req, res) => {
  const { placement } = req.query;
  const isAdminView = req.query.all === "1";
  const where = [];
  const params = {};
  if (placement) {
    where.push("placement = @placement");
    params.placement = placement;
  }
  if (!isAdminView) where.push("isActive = 1");
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM banners ${whereSql} ORDER BY sortOrder ASC, createdAt DESC`)
    .all(params);
  res.json({ items: rows.map((r) => ({ ...r, isActive: !!r.isActive })) });
});

router.post("/", requireAuth, requireAdmin, (req, res) => {
  const { title, subtitle = null, imageUrl, linkUrl = null, placement = "home_top", isActive = true, sortOrder = 0 } = req.body;
  if (!title || !imageUrl) return res.status(400).json({ error: "Заголовок и изображение обязательны" });
  const id = nanoid();
  db.prepare(
    `INSERT INTO banners (id, title, subtitle, imageUrl, linkUrl, placement, isActive, sortOrder)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, title, subtitle, imageUrl, linkUrl, placement, isActive ? 1 : 0, sortOrder);
  res.status(201).json({ banner: db.prepare("SELECT * FROM banners WHERE id=?").get(id) });
});

router.put("/:id", requireAuth, requireAdmin, (req, res) => {
  const existing = db.prepare("SELECT * FROM banners WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Баннер не найден" });
  const {
    title = existing.title,
    subtitle = existing.subtitle,
    imageUrl = existing.imageUrl,
    linkUrl = existing.linkUrl,
    placement = existing.placement,
    isActive = existing.isActive,
    sortOrder = existing.sortOrder,
  } = req.body;
  db.prepare(
    `UPDATE banners SET title=?, subtitle=?, imageUrl=?, linkUrl=?, placement=?, isActive=?, sortOrder=? WHERE id=?`
  ).run(title, subtitle, imageUrl, linkUrl, placement, isActive ? 1 : 0, sortOrder, req.params.id);
  res.json({ banner: db.prepare("SELECT * FROM banners WHERE id=?").get(req.params.id) });
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  db.prepare("DELETE FROM banners WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
