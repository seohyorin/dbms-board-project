const params = new URLSearchParams(location.search);
const id = params.get("id");

fetch(`/api/posts/${id}`)
  .then((res) => res.json())
  .then((post) => {
    document.getElementById("title").textContent = post.title;
    document.getElementById("username").textContent = post.username;
    document.getElementById("views").textContent = post.views;
    document.getElementById("createdAt").textContent = post.created_at;
    document.getElementById("content").textContent = post.content;
  });

  const commentList = document.getElementById("commentList");
const commentForm = document.getElementById("commentForm");

function loadComments() {
  fetch(`/api/comments/${id}`)
    .then((res) => res.json())
    .then((comments) => {
      commentList.innerHTML = comments.map((comment) => `
        <li>
            <b>${comment.username}</b>: ${comment.content}
            <small>${comment.created_at}</small>
            <button onclick="deleteComment(${comment.id})">삭제</button>
        </li>
      `).join("");
    });
}

if (commentList) {
  loadComments();
}

if (commentForm) {
  commentForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const content = document.getElementById("commentContent").value;

    const res = await fetch(`/api/comments/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok) {
      document.getElementById("commentContent").value = "";
      loadComments();
    }
  });
}

const likeBtn = document.getElementById("likeBtn");
const likeCount = document.getElementById("likeCount");

function loadLikes() {
  fetch(`/api/likes/${id}`)
    .then(res => res.json())
    .then(data => {
      likeCount.textContent = data.count;
    });
}

if (likeBtn) {
  loadLikes();

  likeBtn.addEventListener("click", async () => {
    const res = await fetch(`/api/likes/${id}`, {
      method: "POST"
    });

    const data = await res.json();

    alert(data.message);
    loadLikes();
  });
}

const deletePostBtn = document.getElementById("deletePostBtn");

if (deletePostBtn) {
  deletePostBtn.addEventListener("click", async () => {
    if (!confirm("정말 삭제하시겠습니까?")) return;

    const res = await fetch(`/api/posts/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();
    alert(data.message);

    if (res.ok) {
      location.href = "/";
    }
  });
}

async function deleteComment(commentId) {
  if (!confirm("댓글을 삭제하시겠습니까?")) return;

  const res = await fetch(`/api/comments/${commentId}`, {
    method: "DELETE",
  });

  const data = await res.json();
  alert(data.message);

  if (res.ok) {
    loadComments();
  }
}