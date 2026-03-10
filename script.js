const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const state = {
  category: "all",
  sort: "popular",
  type: "images",
  q: "",
};

const popularTags = [
  "background",
  "wallpaper",
  "flower",
  "nature",
  "summer",
  "business",
  "beach",
  "sky",
  "city",
  "animal",
  "food",
  "coffee",
];

const items = [
  { id: "sunset", title: "Golden sunset", tags: ["sunset", "beach", "sky"], category: "all", w: 6 },
  { id: "bird", title: "Little bird", tags: ["bird", "animal", "nature"], category: "all", w: 3 },
  { id: "portrait", title: "Portrait mood", tags: ["portrait", "people", "studio"], category: "all", w: 3 },
  { id: "flowers", title: "Orange flowers", tags: ["flower", "nature", "summer"], category: "all", w: 4 },
  { id: "city", title: "City skyline", tags: ["city", "architecture", "night"], category: "all", w: 4 },
  { id: "branch", title: "Branches", tags: ["nature", "tree", "minimal"], category: "all", w: 4 },
  { id: "coffee", title: "Coffee time", tags: ["coffee", "food", "morning"], category: "all", w: 3 },
  { id: "mountains", title: "Mountains", tags: ["nature", "hike", "landscape"], category: "all", w: 3 },
  { id: "ocean", title: "Ocean waves", tags: ["beach", "ocean", "summer"], category: "all", w: 6 },
  { id: "vector-shapes", title: "Vector shapes", tags: ["abstract", "shapes", "design"], category: "vectors", w: 4 },
  { id: "illustration-cat", title: "Illustration cat", tags: ["cat", "illustration", "cute"], category: "illustrations", w: 4 },
  { id: "music-notes", title: "Music notes", tags: ["music", "audio", "notes"], category: "music", w: 4 },
  { id: "video-frame", title: "Video frame", tags: ["video", "cinema", "movie"], category: "videos", w: 6 },
  { id: "sound-fx", title: "Sound FX", tags: ["sfx", "sound", "effect"], category: "sfx", w: 6 },
];

function seedUrl(seed, w = 900, h = 700) {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;
}

function scoreItem(it) {
  // "popular" 느낌을 위해 태그/카테고리 가중치로 간단 점수화
  const base = it.tags.length * 10 + (it.w * 3);
  const catBonus = it.category === "all" ? 7 : 12;
  return base + catBonus;
}

function normalize(s) {
  return (s ?? "").toString().trim().toLowerCase();
}

function matchesQuery(it, q) {
  if (!q) return true;
  const hay = `${it.title} ${it.tags.join(" ")} ${it.category}`.toLowerCase();
  return hay.includes(q);
}

function matchesCategory(it, category) {
  if (category === "all") return true;
  return it.category === category;
}

function sortItems(list, sort) {
  if (sort === "latest") return [...list].reverse();
  if (sort === "random") return [...list].sort(() => Math.random() - 0.5);
  return [...list].sort((a, b) => scoreItem(b) - scoreItem(a));
}

function renderTags() {
  const root = $("#popularTags");
  root.innerHTML = "";

  const frag = document.createDocumentFragment();
  const prefix = document.createElement("span");
  prefix.textContent = "Popular searches:";
  prefix.style.marginRight = "6px";
  prefix.style.opacity = "0.9";
  frag.appendChild(prefix);

  for (const t of popularTags) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tag";
    btn.textContent = t;
    btn.addEventListener("click", () => {
      const q = $("#q");
      q.value = t;
      state.q = normalize(t);
      render();
      toast(`태그 검색: ${t}`);
    });
    frag.appendChild(btn);
  }

  root.appendChild(frag);
}

function cardSpanClass(w) {
  if (w >= 6) return "span-6";
  if (w === 5) return "span-5";
  if (w === 4) return "span-4";
  return "span-3";
}

function renderGrid(list) {
  const grid = $("#grid");
  const empty = $("#emptyState");

  grid.setAttribute("aria-busy", "true");
  grid.innerHTML = "";

  if (!list.length) {
    empty.hidden = false;
    grid.setAttribute("aria-busy", "false");
    return;
  }

  empty.hidden = true;

  const frag = document.createDocumentFragment();
  for (const it of list) {
    const card = document.createElement("article");
    card.className = `card ${cardSpanClass(it.w)}`;
    card.tabIndex = 0;
    card.role = "button";
    card.ariaLabel = `${it.title} 열기`;

    const img = document.createElement("img");
    img.className = "card__img";
    img.loading = "lazy";
    img.alt = it.title;
    img.src = seedUrl(it.id, 1100, 820);

    const info = document.createElement("div");
    info.className = "card__info";

    const left = document.createElement("div");
    const title = document.createElement("div");
    title.className = "card__title";
    title.textContent = it.title;
    left.appendChild(title);

    const meta = document.createElement("div");
    meta.className = "card__meta";
    const pill1 = document.createElement("span");
    pill1.className = "pill";
    pill1.textContent = state.type;
    const pill2 = document.createElement("span");
    pill2.className = "pill";
    pill2.textContent = it.tags[0] ?? "tag";
    meta.appendChild(pill1);
    meta.appendChild(pill2);

    info.appendChild(left);
    info.appendChild(meta);

    card.appendChild(img);
    card.appendChild(info);

    const open = () => {
      toast(`미리보기: ${it.title}`);
      window.open(seedUrl(it.id, 1600, 1200), "_blank", "noopener,noreferrer");
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });

    frag.appendChild(card);
  }

  grid.appendChild(frag);
  grid.setAttribute("aria-busy", "false");
}

function renderNavActive(category) {
  for (const a of $$("[data-category]")) {
    const isActive = a.getAttribute("data-category") === category;
    a.classList.toggle("is-active", isActive);
  }
}

function renderSortActive(sort) {
  for (const b of $$("[data-sort]")) {
    const isActive = b.getAttribute("data-sort") === sort;
    b.classList.toggle("is-active", isActive);
  }
}

function render() {
  renderNavActive(state.category);
  renderSortActive(state.sort);

  const q = normalize(state.q);
  const filtered = items
    .filter((it) => matchesCategory(it, state.category))
    .filter((it) => matchesQuery(it, q));

  renderGrid(sortItems(filtered, state.sort));
}

let toastTimer = null;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.hidden = true;
  }, 2200);
}

function setDrawerOpen(open) {
  const drawer = $("#drawer");
  const menuBtn = $("#menuBtn");
  drawer.classList.toggle("is-open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  menuBtn.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
}

function bind() {
  // category 클릭
  for (const el of $$("[data-category]")) {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const cat = el.getAttribute("data-category");
      if (!cat) return;
      state.category = cat;
      render();
      setDrawerOpen(false);
    });
  }

  // sort 클릭
  for (const el of $$("[data-sort]")) {
    el.addEventListener("click", () => {
      state.sort = el.getAttribute("data-sort") ?? "popular";
      render();
    });
  }

  // search
  $("#searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.q = normalize($("#q").value);
    render();
  });

  $("#q").addEventListener("input", (e) => {
    state.q = normalize(e.target.value);
    render();
  });

  $("#type").addEventListener("change", (e) => {
    state.type = e.target.value;
    render();
  });

  // upload
  const upload = () => toast("데모: Upload 버튼 클릭");
  $("#uploadBtn").addEventListener("click", upload);
  $("#uploadBtnMobile").addEventListener("click", upload);

  // drawer
  $("#menuBtn").addEventListener("click", () => setDrawerOpen(true));
  $("#closeDrawerBtn").addEventListener("click", () => setDrawerOpen(false));
  $("#drawerBackdrop").addEventListener("click", () => setDrawerOpen(false));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawerOpen(false);
  });
}

function init() {
  renderTags();
  bind();
  render();
}

init();
