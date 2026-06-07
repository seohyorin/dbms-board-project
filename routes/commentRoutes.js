const express = require("express");
const router = express.Router();
const db = require("../db");

// 댓글 목록 조회
router.get("/:postId", async (req, res) => {
  const { postId } = req.params;

  const [comments] = await db.query(`
    SELECT comments.id, comments.content, comments.created_at, users.username
    FROM comments
    JOIN users ON comments.user_id = users.id
    WHERE comments.post_id = ?
    ORDER BY comments.id DESC
  `, [postId]);

  res.json(comments);
});

// 댓글 작성
router.post("/:postId", async (req, res) => {
  const { postId } = req.params;
  const { content } = req.body;

  if (!req.session.user) {
    return res.status(401).json({ message: "로그인이 필요합니다" });
  }

  await db.query(
    "INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)",
    [postId, req.session.user.id, content]
  );

  res.json({ message: "댓글 작성 성공" });
});

router.delete("/:commentId", async (req, res) => {
  const { commentId } = req.params;

  if (!req.session.user) {
    return res.status(401).json({ message: "로그인이 필요합니다" });
  }

  await db.query("DELETE FROM comments WHERE id = ?", [commentId]);

  res.json({ message: "댓글 삭제 성공" });
});

module.exports = router;