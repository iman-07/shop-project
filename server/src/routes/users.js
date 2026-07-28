const express = require("express");
const bcrypt = require("bcryptjs");
const { nanoid } = require("nanoid");
const db = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth, requireAdmin);

function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    role: user.role,
    createdAt: user.createdAt,
  };
}

// List all client accounts (search by email/name via ?search=)
router.get("/", (req, res) => {
  const { search } = req.query;
  let rows;
  if (search) {
    rows = db
      .prepare(
        "SELECT * FROM users WHERE role = 'client' AND (email LIKE ? OR name LIKE ?) ORDER BY createdAt DESC"
      )
      .all(`%${search}%`, `%${search}%`);
  } else {
    rows = db.prepare("SELECT * FROM users WHERE role = 'client' ORDER BY createdAt DESC").all();
  }
  res.json({ items: rows.map(toPublicUser) });
});

// Admin creates a client account manually
router.post("/", (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email и пароль обязательны" });
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
  if (existing) return res.status(409).json({ error: "Пользователь с таким email уже есть" });
  const id = nanoid();
  const passwordHash = bcrypt.hashSync(password, 10);
  db.prepare(
    "INSERT INTO users (id, email, passwordHash, name, role) VALUES (?, ?, ?, ?, 'client')"
  ).run(id, email.toLowerCase(), passwordHash, name || email.split("@")[0]);
  res.status(201).json({ user: toPublicUser(db.prepare("SELECT * FROM users WHERE id=?").get(id)) });
});

router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Пользователь не найден" });
  const { name = existing.name, email = existing.email } = req.body;
  db.prepare("UPDATE users SET name = ?, email = ? WHERE id = ?").run(
    name,
    email.toLowerCase(),
    req.params.id
  );
  res.json({ user: toPublicUser(db.prepare("SELECT * FROM users WHERE id=?").get(req.params.id)) });
});

// Reset a forgotten password: admin sets a new password (or a random one is generated
// and returned once). We never store or display plain-text passwords - only bcrypt
// hashes live in the database - so "recovering" a password always means issuing a new one.
router.post("/:id/reset-password", (req, res) => {
  const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Пользователь не найден" });

  const newPassword = req.body.newPassword || nanoid(10);
  const passwordHash = bcrypt.hashSync(newPassword, 10);
  db.prepare("UPDATE users SET passwordHash = ? WHERE id = ?").run(passwordHash, req.params.id);

  res.json({
    ok: true,
    temporaryPassword: newPassword,
    note: "Передайте этот пароль клиенту лично — он больше нигде не сохраняется.",
  });
});

router.delete("/:id", (req, res) => {
  const existing = db.prepare("SELECT id FROM users WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Пользователь не найден" });
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
