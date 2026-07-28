const express = require("express");
const { nanoid } = require("nanoid");
const db = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

function parseProduct(row) {
  if (!row) return null;
  return { ...row, images: JSON.parse(row.images || "[]") };
}

// GET /api/products?search=&category=&minPrice=&maxPrice=&sort=price_asc|price_desc|new&page=&limit=
router.get("/", (req, res) => {
  const { search, category, minPrice, maxPrice, sort, page = 1, limit = 12 } = req.query;

  const where = [];
  const params = {};

  if (search) {
    where.push("(p.title LIKE @search OR p.description LIKE @search)");
    params.search = `%${search}%`;
  }
  if (category) {
    where.push("c.name = @category");
    params.category = category;
  }
  if (minPrice) {
    where.push("p.price >= @minPrice");
    params.minPrice = Number(minPrice);
  }
  if (maxPrice) {
    where.push("p.price <= @maxPrice");
    params.maxPrice = Number(maxPrice);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  let orderSql = "ORDER BY p.createdAt DESC";
  if (sort === "price_asc") orderSql = "ORDER BY p.price ASC";
  if (sort === "price_desc") orderSql = "ORDER BY p.price DESC";
  if (sort === "new") orderSql = "ORDER BY p.createdAt DESC";

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(60, Math.max(1, Number(limit) || 12));
  const offset = (pageNum - 1) * limitNum;

  const total = db
    .prepare(
      `SELECT COUNT(*) as c FROM products p LEFT JOIN categories c ON c.id = p.categoryId ${whereSql}`
    )
    .get(params).c;

  const rows = db
    .prepare(
      `SELECT p.*, c.name as categoryName FROM products p
       LEFT JOIN categories c ON c.id = p.categoryId
       ${whereSql} ${orderSql} LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit: limitNum, offset });

  res.json({
    items: rows.map(parseProduct),
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.max(1, Math.ceil(total / limitNum)),
  });
});

router.get("/:id", (req, res) => {
  const row = db
    .prepare(
      `SELECT p.*, c.name as categoryName FROM products p
       LEFT JOIN categories c ON c.id = p.categoryId WHERE p.id = ?`
    )
    .get(req.params.id);
  if (!row) return res.status(404).json({ error: "Товар не найден" });
  res.json({ product: parseProduct(row) });
});

router.post("/", requireAuth, requireAdmin, (req, res) => {
  const { title, description = "", price, oldPrice = null, categoryId = null, stock = 0, images = [] } = req.body;
  if (!title || price == null) {
    return res.status(400).json({ error: "Название и цена обязательны" });
  }
  const id = nanoid();
  db.prepare(
    `INSERT INTO products (id, title, description, price, oldPrice, categoryId, stock, images)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, title, description, price, oldPrice, categoryId, stock, JSON.stringify(images));
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  res.status(201).json({ product: parseProduct(row) });
});

router.put("/:id", requireAuth, requireAdmin, (req, res) => {
  const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Товар не найден" });

  const {
    title = existing.title,
    description = existing.description,
    price = existing.price,
    oldPrice = existing.oldPrice,
    categoryId = existing.categoryId,
    stock = existing.stock,
    images = JSON.parse(existing.images || "[]"),
  } = req.body;

  db.prepare(
    `UPDATE products SET title=?, description=?, price=?, oldPrice=?, categoryId=?, stock=?, images=? WHERE id=?`
  ).run(title, description, price, oldPrice, categoryId, stock, JSON.stringify(images), req.params.id);

  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  res.json({ product: parseProduct(row) });
});

router.delete("/:id", requireAuth, requireAdmin, (req, res) => {
  const existing = db.prepare("SELECT id FROM products WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Товар не найден" });
  db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
