const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const db = require("../db");

router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "아이디와 비밀번호를 입력하세요" });
    }

    const hash = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO users (username, password) VALUES (?, ?)",
      [username, hash]
    );

    res.json({ message: "회원가입 성공" });
  } catch (err) {
    console.error("회원가입 에러:", err);

    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "이미 존재하는 아이디입니다" });
    }

    res.status(500).json({ message: "회원가입 실패: DB 오류" });
  }
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const [users] = await db.query("SELECT * FROM users WHERE username = ?", [username]);

  if (users.length === 0) {
    return res.status(400).json({ message: "아이디가 없습니다" });
  }

  const user = users[0];
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(400).json({ message: "비밀번호가 틀렸습니다" });
  }

  req.session.user = {
    id: user.id,
    username: user.username,
  };

  res.json({ message: "로그인 성공" });
});

module.exports = router;

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "로그아웃 성공" });
  });
});