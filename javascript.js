/* =================================
   1. 获取页面元素
================================= */

const filterButtons = document.querySelectorAll(".filter-btn");
const countrySections = document.querySelectorAll("section[data-country]");
const modelItems = document.querySelectorAll("section[data-country] li");

const emptyFavorites = document.getElementById("emptyFavorites");

/* =================================
   2. 收藏数据管理
================================= */

const STORAGE_KEY = "models_favorites";

function getFavorites() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch (error) {
    console.error("收藏保存失败：", error);
  }
}

let favorites = getFavorites();
let currentFilter = "all";

/* =================================
   3. 更新收藏按钮
================================= */

function updateFavoriteButton(button, id, name) {
  const isFavorite = favorites.includes(id);

  button.classList.toggle("active", isFavorite);
  button.textContent = isFavorite ? "★" : "☆";

  button.setAttribute(
    "aria-label",
    isFavorite ? `取消收藏 ${name}` : `收藏 ${name}`,
  );

  button.setAttribute("aria-pressed", String(isFavorite));
}

/* =================================
   4. 创建收藏按钮
================================= */

modelItems.forEach((item) => {
  const section = item.closest("section");
  const country = section.dataset.country;

  const nameElement =
    item.querySelector(".model-info strong") ||
    item.querySelector(":scope > strong");

  if (!nameElement) return;

  const name = nameElement.textContent.trim();
  const id = `${country}:${name}`;

  item.dataset.favoriteId = id;

  const button = document.createElement("button");

  button.className = "favorite-btn";
  button.type = "button";

  updateFavoriteButton(button, id, name);

  button.addEventListener("click", () => {
    if (favorites.includes(id)) {
      // 取消收藏
      favorites = favorites.filter((favoriteId) => favoriteId !== id);
    } else {
      // 添加收藏
      favorites.push(id);
    }

    // 保存收藏数据
    saveFavorites();

    // 更新当前人物的星星按钮
    updateFavoriteButton(button, id, name);

    // 重新执行筛选
    applyFilter();
  });

  item.appendChild(button);
});

/* =================================
   5. 筛选功能
================================= */

function applyFilter() {
  let totalVisible = 0;

  countrySections.forEach((section) => {
    const country = section.dataset.country;
    const items = section.querySelectorAll("li");

    let visibleCount = 0;

    items.forEach((item) => {
      const isFavorite = favorites.includes(item.dataset.favoriteId);

      const matches =
        currentFilter === "all" ||
        currentFilter === country ||
        (currentFilter === "favorites" && isFavorite);

      item.hidden = !matches;

      if (matches) {
        visibleCount++;
        totalVisible++;
      }
    });

    // 隐藏没有符合条件人物的国家
    section.hidden = visibleCount === 0;
  });

  // 空收藏状态提示
  if (emptyFavorites) {
    emptyFavorites.hidden = currentFilter !== "favorites" || totalVisible > 0;
  }

  // 更新筛选按钮状态
  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === currentFilter);
  });
}

/* =================================
   6. 监听筛选按钮
================================= */

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    applyFilter();
  });
});

/* =================================
   7. 列表 / 图片墙切换
================================= */

const viewButtons = document.querySelectorAll(".view-btn");

// 获取 main 元素
const main = document.querySelector("main");

// 读取上次选择的视图
let currentView = localStorage.getItem("models_view") || "list";

// 切换视图
function setView(view) {
  currentView = view;

  // 给 main 添加或移除 grid-view 类
  main.classList.toggle("grid-view", view === "grid");

  // 更新按钮状态
  viewButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });

  // 保存当前视图
  localStorage.setItem("models_view", view);
}

/* =================================
   8. 监听视图切换按钮
================================= */

viewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setView(button.dataset.view);
  });
});

/* =================================
   9. 初始化页面
================================= */

// 初始化视图
setView(currentView);

// 初始化筛选功能
applyFilter();
