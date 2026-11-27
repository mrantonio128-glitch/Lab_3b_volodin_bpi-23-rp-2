// ===== Ссылки на DOM =====
const loadBtn = document.getElementById("load-btn");
const searchInput = document.getElementById("search");
const statusEl = document.getElementById("status");
const usersContainer = document.getElementById("users");
const postsStatusEl = document.getElementById("posts-status");
const postsContainer = document.getElementById("posts");

const USERS_URL = "https://jsonplaceholder.typicode.com/users";

// ===== Состояние =====
let allUsers = [];

// ===== Вспомогательные функции =====
function setStatus(el, text, type = "") {
  el.textContent = text;
  el.className = "status" + (type ? " " + type : "");
}

function renderUsers(users) {
  usersContainer.innerHTML = "";

  if (users.length === 0) {
    const p = document.createElement("p");
    p.className = "no-results";
    p.textContent = "Пользователи не найдены";
    usersContainer.appendChild(p);
    return;
  }

  for (const user of users) {
    const card = document.createElement("div");
    card.className = "user-card";

    const info = document.createElement("div");
    info.className = "user-info";

    const nameEl = document.createElement("div");
    nameEl.className = "name";
    nameEl.textContent = user.name;

    const emailEl = document.createElement("div");
    emailEl.className = "meta";
    emailEl.textContent = `Email: ${user.email}`;

    const cityEl = document.createElement("div");
    cityEl.className = "meta";
    cityEl.textContent = `Город: ${user.address.city}`;

    info.appendChild(nameEl);
    info.appendChild(emailEl);
    info.appendChild(cityEl);

    const postsBtn = document.createElement("button");
    postsBtn.type = "button";
    postsBtn.className = "primary";
    postsBtn.textContent = "Показать публикации";
    postsBtn.addEventListener("click", () => loadPosts(user.id, user.name));

    card.appendChild(info);
    card.appendChild(postsBtn);
    usersContainer.appendChild(card);
  }
}

// ===== GET: загрузка пользователей =====
async function loadUsers() {
  loadBtn.disabled = true;
  searchInput.disabled = true;
  usersContainer.innerHTML = "";
  setStatus(statusEl, "Загрузка...");

  try {
    const response = await fetch(USERS_URL);

    if (!response.ok) {
      throw new Error(`Ошибка сервера: HTTP ${response.status}`);
    }

    allUsers = await response.json();
    renderUsers(allUsers);
    setStatus(statusEl, `Загружено пользователей: ${allUsers.length}`, "success");
    searchInput.disabled = false;
  } catch (error) {
    setStatus(statusEl, `Не удалось загрузить: ${error.message}`, "error");
  } finally {
    loadBtn.disabled = false;
  }
}

// ===== GET: публикации пользователя =====
async function loadPosts(userId, userName) {
  postsContainer.innerHTML = "";
  setStatus(postsStatusEl, "Загрузка...");

  try {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/posts?userId=${userId}`
    );

    if (!response.ok) {
      throw new Error(`Ошибка сервера: HTTP ${response.status}`);
    }

    const posts = await response.json();
    const firstThree = posts.slice(0, 3);

    for (const post of firstThree) {
      const article = document.createElement("article");
      article.className = "post";

      const h3 = document.createElement("h3");
      h3.textContent = post.title;

      const p = document.createElement("p");
      p.textContent = post.body;

      article.appendChild(h3);
      article.appendChild(p);
      postsContainer.appendChild(article);
    }

    setStatus(
      postsStatusEl,
      `Публикации пользователя ${userName} (первые 3)`,
      "success"
    );
  } catch (error) {
    setStatus(postsStatusEl, `Не удалось загрузить: ${error.message}`, "error");
  }
}

// ===== Поиск по имени (без нового запроса) =====
function filterUsers() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    renderUsers(allUsers);
    return;
  }
  const filtered = allUsers.filter((u) =>
    u.name.toLowerCase().includes(query)
  );
  renderUsers(filtered);
}

// ===== Обработчики событий =====
loadBtn.addEventListener("click", loadUsers);
searchInput.addEventListener("input", filterUsers);