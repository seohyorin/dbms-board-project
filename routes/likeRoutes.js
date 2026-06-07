const express = require("express");
const router = express.Router();
const db = require("../db");

router.post("/:postId", async (req, res) => {
  const { postId } = req.params;

  if (!req.session.user) {
    return res.status(401).json({ message: "로그인이 필요합니다" });
  }

  const [likes] = await db.query(
    "SELECT * FROM likes WHERE post_id=? AND user_id=?",
    [postId, req.session.user.id]
  );

  if (likes.length > 0) {
    await db.query(
      "DELETE FROM likes WHERE post_id=? AND user_id=?",
      [postId, req.session.user.id]
    );

    return res.json({ message: "좋아요 취소" });
  }

  await db.query(
    "INSERT INTO likes(post_id,user_id) VALUES (?,?)",
    [postId, req.session.user.id]
  );

  res.json({ message: "좋아요 성공" });
});

router.get("/:postId", async (req, res) => {
  const { postId } = req.params;

  const [result] = await db.query(
    "SELECT COUNT(*) AS count FROM likes WHERE post_id=?",
    [postId]
  );

  res.json(result[0]);
});

module.exports = router;