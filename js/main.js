const STORAGE_FAV_KEY = "egs-favorites";
const STORAGE_THEME_KEY = "egs-theme";

let MATCHES = [];
let currentSport = "football";
let currentDay = "today";
let searchQuery = "";
let favOnly = false;

const listEl = document.getElementById("matchesList");
const searchInput = document.getElementById("searchInput");
const favOnlyBtn = document.getElementById("favOnlyBtn");

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_FAV_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveFavorites(list) {
  localStorage.setItem(STORAGE_FAV_KEY, JSON.stringify(list));
}

function toggleFavorite(id) {
  const favs = new Set(getFavorites());
  if (favs.has(id)) favs.delete(id);
  else favs.add(id);
  saveFavorites([...favs]);
  renderMatches();
}

function renderMatches() {
  if (!listEl) return;

  const favs = new Set(getFavorites());
  const q = searchQuery.trim().toLowerCase();

  const filtered = MATCHES.filter((m) => {
    const sportMatch = favOnly ? true : m.sport === currentSport;
    const dayMatch = favOnly ? true : m.day === currentDay;
    const favMatch = favOnly ? favs.has(m.id) : true;
    const textMatch =
      !q || `${m.teamA} ${m.teamB} ${m.league || ""} ${m.venue || ""}`.toLowerCase().includes(q);
    return sportMatch && dayMatch && favMatch && textMatch;
  });

  if (!filtered.length) {
    listEl.innerHTML = `<div class="empty-msg">${
      favOnly
        ? "لا توجد مباريات في المفضلة بعد. اضغط ★ على أي مباراة."
        : "لا توجد مباريات مطابقة حاليًا."
    }</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((m) => {
      const isFav = favs.has(m.id);
      const href = `pages/match.html?id=${encodeURIComponent(m.id)}`;
      return `
        <article class="match-card">
          <div class="match-top">
            <span>${m.league || ""}</span>
            <div class="match-actions">
              <span class="status-pill">${m.status || ""}</span>
              <button class="fav-btn ${isFav ? "active" : ""}" data-fav="${m.id}" type="button" title="مفضلة">★</button>
            </div>
          </div>
          <div class="match-teams">
            <div><strong>${m.teamA}</strong></div>
            <div>
              <div class="vs">VS</div>
              <small>${m.time || ""}</small>
            </div>
            <div><strong>${m.teamB}</strong></div>
          </div>
          <div class="match-foot">
            <span>${m.venue || ""}</span>
            <a class="details-link" href="${href}">التفاصيل ←</a>
          </div>
        </article>
      `;
    })
    .join("");

  listEl.querySelectorAll("[data-fav]").forEach((btn) => {
    btn.addEventListener("click", () => toggleFavorite(btn.dataset.fav));
  });
}

async function loadMatches() {
  if (!listEl) return;
  listEl.innerHTML = `<div class="empty-msg">جاري تحميل المباريات...</div>`;

  try {
    const res = await fetch("data/matches.json", { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    MATCHES = Array.isArray(data.matches) ? data.matches : [];
    renderMatches();
  } catch {
    listEl.innerHTML = `<div class="empty-msg">تعذر تحميل <code>data/matches.json</code>. شغّل المشروع عبر Live Server أو خادم محلي أو GitHub Pages.</div>`;
  }
}

document.querySelectorAll(".chip[data-sport]").forEach((btn) => {
  btn.addEventListener("click", () => {
    favOnly = false;
    favOnlyBtn?.classList.remove("active");
    document.querySelectorAll(".chip[data-sport]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentSport = btn.dataset.sport;
    renderMatches();
  });
});

document.querySelectorAll(".day-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    favOnly = false;
    favOnlyBtn?.classList.remove("active");
    document.querySelectorAll(".day-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentDay = btn.dataset.day;
    renderMatches();
  });
});

searchInput?.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderMatches();
});

favOnlyBtn?.addEventListener("click", () => {
  favOnly = !favOnly;
  favOnlyBtn.classList.toggle("active", favOnly);
  renderMatches();
});

document.querySelectorAll(".bottom-nav button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".bottom-nav button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const target = btn.dataset.nav;
    if (target === "home") {
      favOnly = false;
      favOnlyBtn?.classList.remove("active");
      renderMatches();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (target === "matches") {
      favOnly = false;
      favOnlyBtn?.classList.remove("active");
      renderMatches();
      listEl?.scrollIntoView({ behavior: "smooth" });
    } else if (target === "fav") {
      favOnly = true;
      favOnlyBtn?.classList.add("active");
      renderMatches();
      listEl?.scrollIntoView({ behavior: "smooth" });
    } else if (target === "account") {
      alert("قسم الحسابات هيكون متاح في خطوة قادمة.");
    }
  });
});

const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
}

document.getElementById("themeToggle")?.addEventListener("click", (event) => {
  const html = document.documentElement;
  const nextTheme = html.dataset.theme === "light" ? "dark" : "light";

  if (!document.startViewTransition) {
    html.dataset.theme = nextTheme;
    localStorage.setItem(STORAGE_THEME_KEY, nextTheme);
    return;
  }

  const x = event.clientX || 0;
  const y = event.clientY || 0;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = document.startViewTransition(() => {
    html.dataset.theme = nextTheme;
    localStorage.setItem(STORAGE_THEME_KEY, nextTheme);
  });

  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`
        ]
      },
      {
        duration: 1100,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        pseudoElement: "::view-transition-new(root)"
      }
    );
  });
});

loadMatches();

