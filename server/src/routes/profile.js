const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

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

router.put("/", requireAuth, (req, res) => {
  const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  const { name = existing.name, avatarUrl = existing.avatarUrl } = req.body;
  db.prepare("UPDATE users SET name = ?, avatarUrl = ? WHERE id = ?").run(
    name,
    avatarUrl,
    req.user.id
  );
  res.json({ user: toPublicUser(db.prepare("SELECT * FROM users WHERE id=?").get(req.user.id)) });
});

router.post("/change-password", requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: "Новый пароль должен быть не короче 6 символов" });
  }
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  if (!bcrypt.compareSync(currentPassword || "", user.passwordHash)) {
    return res.status(401).json({ error: "Текущий пароль указан неверно" });
  }
  db.prepare("UPDATE users SET passwordHash = ? WHERE id = ?").run(
    bcrypt.hashSync(newPassword, 10),
    req.user.id
  );
  res.json({ ok: true });
});

module.exports = router;
