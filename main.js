const MATCHES = [
  { id: "fb-1", sport: "football", league: "الدوري المصري", day: "today", status: "قريبًا", teamA: "الأهلي", teamB: "الزمالك", time: "20:00", info: "معلومات المباراة" },
  { id: "fb-2", sport: "football", league: "دوري أبطال أوروبا", day: "yesterday", status: "انتهت", teamA: "ريال مدريد", teamB: "برشلونة", time: "2 - 1", info: "نتيجة نهائية" },
  { id: "fb-3", sport: "football", league: "الدوري الإنجليزي", day: "tomorrow", status: "قريبًا", teamA: "ليفربول", teamB: "أرسنال", time: "18:30", info: "معلومات المباراة" },
  { id: "bk-1", sport: "basketball", league: "دوري السلة", day: "today", status: "قريبًا", teamA: "الاتحاد", teamB: "الجزيرة", time: "21:00", info: "معلومات المباراة" },
  { id: "bk-2", sport: "basketball", league: "NBA", day: "yesterday", status: "انتهت", teamA: "ليكرز", teamB: "سيلتيكس", time: "104 - 99", info: "نتيجة نهائية" },
  { id: "vb-1", sport: "volleyball", league: "بطولة الطائرة", day: "today", status: "قريبًا", teamA: "الأهلي", teamB: "طلائع الجيش", time: "19:00", info: "معلومات المباراة" },
  { id: "vb-2", sport: "volleyball", league: "بطولة الطائرة", day: "tomorrow", status: "قريبًا", teamA: "الزمالك", teamB: "سموحة", time: "17:00", info: "معلومات المباراة" }
];

let currentSport = "football";
let currentDay = "today";
let searchQuery = "";
let favOnly = false;

const STORAGE_FAV_KEY = "egs-favorites";
const STORAGE_THEME_KEY = "egs-theme";

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_FAV_KEY) || "[]");
  } catch {
    return [];
  }
}

function toggleFavorite(id) {
  const favs = new Set(getFavorites());
  if (favs.has(id)) favs.delete(id);
  else favs.add(id);
  localStorage.setItem(STORAGE_FAV_KEY, JSON.stringify([...favs]));
  renderMatches();
}

const listEl = document.getElementById("matchesList");

function renderMatches() {
  const favs = new Set(getFavorites());
  const q = searchQuery.trim().toLowerCase();

  const filtered = MATCHES.filter(m => {
    const sportMatch = favOnly ? true : m.sport === currentSport;
    const dayMatch = favOnly ? true : m.day === currentDay;
    const favMatch = favOnly ? favs.has(m.id) : true;
    const textMatch = !q || `${m.teamA} ${m.teamB} ${m.league}`.toLowerCase().includes(q);
    return sportMatch && dayMatch && favMatch && textMatch;
  });

  if (!filtered.length) {
    listEl.innerHTML = `<p>${favOnly ? "لا توجد مباريات في المفضلة بعد." : "لا توجد مباريات مطابقة حاليًا."}</p>`;
    return;
  }

  listEl.innerHTML = filtered.map(m => {
    const isFav = favs.has(m.id);
    return `
      <article class="match-card">
        <div class="match-top">
          <span>${m.league}</span>
          <div style="display:flex;gap:8px;align-items:center">
            <span style="color:#16a36a">${m.status}</span>
            <button class="fav-btn ${isFav ? "active" : ""}" data-fav="${m.id}" type="button" title="إضافة للمفضلة">★</button>
          </div>
        </div>
        <div class="match-teams">
          <div><strong>${m.teamA}</strong></div>
          <div>
            <div class="vs">VS</div>
            <small>${m.time}</small>
          </div>
          <div><strong>${m.teamB}</strong></div>
        </div>
        <div class="match-foot">
          <span>${m.info}</span>
          <a class="details-link" href="pages/match.html?id=${m.id}">التفاصيل ←</a>
        </div>
      </article>
    `;
  }).join("");

  listEl.querySelectorAll("[data-fav]").forEach(btn => {
    btn.addEventListener("click", () => toggleFavorite(btn.dataset.fav));
  });
}

document.querySelectorAll(".chip[data-sport]").forEach(btn => {
  btn.addEventListener("click", () => {
    favOnly = false;
    document.getElementById("favOnlyBtn")?.classList.remove("active");
    document.querySelectorAll(".chip[data-sport]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentSport = btn.dataset.sport;
    renderMatches();
  });
});

document.querySelectorAll(".day-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    favOnly = false;
    document.getElementById("favOnlyBtn")?.classList.remove("active");
    document.querySelectorAll(".day-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentDay = btn.dataset.day;
    renderMatches();
  });
});

const searchInput = document.getElementById("searchInput");
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderMatches();
  });
}

const favOnlyBtn = document.getElementById("favOnlyBtn");
function toggleFavOnly() {
  favOnly = !favOnly;
  favOnlyBtn?.classList.toggle("active", favOnly);
  renderMatches();
}
favOnlyBtn?.addEventListener("click", toggleFavOnly);
document.getElementById("navFavLink")?.addEventListener("click", (e) => {
  e.preventDefault();
  if (!favOnly) toggleFavOnly();
  document.getElementById("matchesList")?.scrollIntoView({ behavior: "smooth" });
});

const savedTheme = localStorage.getItem(STORAGE_THEME_KEY);
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
}

const themeBtn = document.getElementById("themeToggle");
if (themeBtn) {
  themeBtn.addEventListener("click", (event) => {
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
          duration: 2000,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)"
        }
      );
    });
  });
}

renderMatches();
