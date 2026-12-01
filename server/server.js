const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");

const SECRET = process.env.JWT_SECRET || "atlas-dev-secret-change-me";

const app = express();
app.use(cors());
app.use(express.json());

// async route алдааг барьж 500 буцаах туслах функц
const wrap = (fn) => (req, res) =>
  Promise.resolve(fn(req, res)).catch((err) => {
    console.error(err);
    res.status(500).json({ error: "Серверийн алдаа" });
  });

const sign = (user) =>
  jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: "7d" });

// ---------- AUTH ----------
app.post(
  "/api/register",
  wrap(async (req, res) => {
    const { username, password } = req.body || {};
    if (!username || !password || password.length < 4) {
      return res.status(400).json({ error: "Нэр болон 4+ тэмдэгттэй нууц үг оруулна уу" });
    }
    const [exists] = await db.query("SELECT id FROM users WHERE LOWER(username) = LOWER(?)", [
      username,
    ]);
    if (exists.length) {
      return res.status(409).json({ error: "Энэ нэр бүртгэлтэй байна" });
    }
    const hash = bcrypt.hashSync(password, 10);
    const [result] = await db.query("INSERT INTO users (username, hash) VALUES (?, ?)", [
      username,
      hash,
    ]);
    const user = { id: result.insertId, username };
    res.json({ token: sign(user), username: user.username });
  })
);

app.post(
  "/api/login",
  wrap(async (req, res) => {
    const { username, password } = req.body || {};
    const [rows] = await db.query("SELECT * FROM users WHERE LOWER(username) = LOWER(?)", [
      username || "",
    ]);
    const user = rows[0];
    if (!user || !bcrypt.compareSync(password || "", user.hash)) {
      return res.status(401).json({ error: "Нэр эсвэл нууц үг буруу байна" });
    }
    res.json({ token: sign(user), username: user.username });
  })
);

const auth = (req, res, next) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Нэвтрээгүй байна" });
  }
};

// ---------- TASKS ----------
const TASK_COLUMNS =
  "id, user_id AS userId, title, description, status, priority, due_date AS dueDate";

const getTask = async (id, userId) => {
  const [rows] = await db.query(
    `SELECT ${TASK_COLUMNS} FROM tasks WHERE id = ? AND user_id = ?`,
    [id, userId]
  );
  return rows[0];
};

app.get(
  "/api/tasks",
  auth,
  wrap(async (req, res) => {
    const [rows] = await db.query(
      `SELECT ${TASK_COLUMNS} FROM tasks WHERE user_id = ? ORDER BY id DESC`,
      [req.user.id]
    );
    res.json(rows);
  })
);

app.get(
  "/api/tasks/:id",
  auth,
  wrap(async (req, res) => {
    const task = await getTask(req.params.id, req.user.id);
    if (!task) return res.status(404).json({ error: "Олдсонгүй" });
    res.json(task);
  })
);

app.post(
  "/api/tasks",
  auth,
  wrap(async (req, res) => {
    const {
      title,
      description = "",
      status = "todo",
      priority = "medium",
      dueDate = null,
    } = req.body || {};
    if (!title) return res.status(400).json({ error: "Гарчиг шаардлагатай" });
    const [result] = await db.query(
      "INSERT INTO tasks (user_id, title, description, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?)",
      [req.user.id, title, description, status, priority, dueDate || null]
    );
    res.json(await getTask(result.insertId, req.user.id));
  })
);

app.put(
  "/api/tasks/:id",
  auth,
  wrap(async (req, res) => {
    const current = await getTask(req.params.id, req.user.id);
    if (!current) return res.status(404).json({ error: "Олдсонгүй" });

    const merged = { ...current, ...req.body };
    await db.query(
      "UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ? WHERE id = ? AND user_id = ?",
      [
        merged.title,
        merged.description,
        merged.status,
        merged.priority,
        merged.dueDate || null,
        req.params.id,
        req.user.id,
      ]
    );
    res.json(await getTask(req.params.id, req.user.id));
  })
);

app.delete(
  "/api/tasks/:id",
  auth,
  wrap(async (req, res) => {
    await db.query("DELETE FROM tasks WHERE id = ? AND user_id = ?", [
      req.params.id,
      req.user.id,
    ]);
    res.json({ ok: true });
  })
);

app.listen(5000, () => console.log("Backend ajillaj baina: http://localhost:5000"));