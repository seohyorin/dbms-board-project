const express = require("express");
const router = express.Router();
const db = require("../db");

router.post("/write", async (req, res) => {
  const { title, content } = req.body;

  if (!req.session.user) {
    return res.status(401).json({ message: "로그인이 필요합니다" });
  }

  await db.query(
    "INSERT INTO posts (user_id, title, content) VALUES (?, ?, ?)",
    [req.session.user.id, title, content]
  );

  res.json({ message: "글 작성 성공" });
});

router.get("/", async (req, res) => {
  const sort = req.query.sort || "latest";
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  let orderBy = "posts.id DESC";
  if (sort === "views") orderBy = "posts.views DESC";
  if (sort === "likes") orderBy = "like_count DESC";

  const [posts] = await db.query(`
    SELECT 
      posts.id,
      posts.title,
      posts.created_at,
      posts.views,
      users.username,
      COUNT(DISTINCT comments.id) AS comment_count,
      COUNT(DISTINCT likes.id) AS like_count
    FROM posts
    JOIN users ON posts.user_id = users.id
    LEFT JOIN comments ON posts.id = comments.post_id
    LEFT JOIN likes ON posts.id = likes.post_id
    GROUP BY posts.id, posts.title, posts.created_at, posts.views, users.username
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `, [limit, offset]);

  const [countResult] = await db.query("SELECT COUNT(*) AS total FROM posts");
  const total = countResult[0].total;
  const totalPages = Math.ceil(total / limit);

  res.json({
    posts,
    page,
    totalPages,
    limit
  });
});

router.get("/", async (req, res) => {
  const sort = req.query.sort || "latest";

  let orderBy = "posts.id DESC";

  if (sort === "views") {
    orderBy = "posts.views DESC";
  }

  if (sort === "likes") {
    orderBy = "like_count DESC";
  }

  const [posts] = await db.query(`
    SELECT 
      posts.id,
      posts.title,
      posts.created_at,
      posts.views,
      users.username,
      COUNT(DISTINCT comments.id) AS comment_count,
      COUNT(DISTINCT likes.id) AS like_count
    FROM posts
    JOIN users ON posts.user_id = users.id
    LEFT JOIN comments ON posts.id = comments.post_id
    LEFT JOIN likes ON posts.id = likes.post_id
    GROUP BY posts.id
    ORDER BY ${orderBy}
  `);

  res.json(posts);
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (!req.session.user) {
    return res.status(401).json({ message: "로그인이 필요합니다" });
  }

  await db.query("DELETE FROM posts WHERE id = ?", [id]);

  res.json({ message: "글 삭제 성공" });
});

module.exports = router;