console.log("board.js 연결 성공");

// 글 작성
const writeForm = document.getElementById("writeForm");

if (writeForm) {
  writeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    console.log("글 작성 버튼 눌림");

    const title = document.getElementById("title").value;
    const content = document.getElementById("content").value;

    try {
      const res = await fetch("/api/posts/write", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });

      const data = await res.json();
      alert(data.message);

      if (res.ok) {
        location.href = "/";
      }
    } catch (err) {
      console.error(err);
      alert("글 작성 중 오류 발생");
    }
  });
}

// 글 목록
const postList = document.getElementById("postList");
const limitSelect = document.getElementById("limitSelect");
const pagination = document.getElementById("pagination");

let currentSort = "latest";
let currentPage = 1;

function loadPosts(sort = currentSort, page = currentPage) {
  if (!postList) return;

  currentSort = sort;
  currentPage = page;

  const limit = limitSelect ? limitSelect.value : 10;

  fetch(`/api/posts?sort=${sort}&page=${page}&limit=${limit}`)
    .then((res) => res.json())
    .then((data) => {
      postList.innerHTML = data.posts.map((post) => `
        <tr>
          <td>${post.id}</td>
          <td><a href="/detail.html?id=${post.id}">${post.title}</a></td>
          <td>${post.username}</td>
          <td>${post.views}</td>
          <td>${post.comment_count}</td>
          <td>${post.like_count}</td>
          <td>${post.created_at}</td>
        </tr>
      `).join("");

      if (pagination) {
        pagination.innerHTML = "";

        for (let i = 1; i <= data.totalPages; i++) {
          pagination.innerHTML += `
            <button onclick="loadPosts('${currentSort}', ${i})">${i}</button>
          `;
        }
      }
    });
}

if (limitSelect) {
  limitSelect.addEventListener("change", () => {
    loadPosts(currentSort, 1);
  });
}

if (postList) {
  loadPosts();
}