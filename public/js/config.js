/* Configuration de la base de données (clé publique, lecture seule pour les visiteurs). */
window.UDJ_CONFIG = {
  url: "https://c--532558dd-1cea-4230-8274-ffcb18c09389-prod.lovable.cloud",
  key: "sb_publishable_7RV4OkCfWFy0XlD5q5QPRg_TzSJDtbg",
  logo: "/images/logo-univers-de-jeux.jpg",
};

/* Choix d'apparence partagé par toutes les pages, sans modifier les données boutique. */
(() => {
  const storageKey = "udj-theme";
  const root = document.documentElement;
  let selected = "dark";
  try {
    if (localStorage.getItem(storageKey) === "light") selected = "light";
  } catch { /* Le choix fonctionne aussi lorsque le stockage est bloqué. */ }
  root.dataset.theme = selected;

  const mount = () => {
    const nav = document.querySelector(".nav");
    if (!nav) return;
    const control = document.createElement("div");
    control.className = "theme-switch";
    control.setAttribute("role", "group");
    control.setAttribute("aria-label", "Couleur du site");
    const update = (theme) => {
      selected = theme === "light" ? "light" : "dark";
      root.dataset.theme = selected;
      control.querySelectorAll("button").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.theme === selected));
      });
    };
    [["dark", "Noir", "☾"], ["light", "Blanc", "☀"]].forEach(([theme, label, icon]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-ghost theme-choice";
      button.dataset.theme = theme;
      button.title = `Site en ${label.toLowerCase()}`;
      button.setAttribute("aria-label", `Site en ${label.toLowerCase()}`);
      button.textContent = icon;
      button.addEventListener("click", () => {
        update(theme);
        try { localStorage.setItem(storageKey, selected); } catch { /* Stockage facultatif. */ }
      });
      control.append(button);
    });
    nav.insertBefore(control, nav.querySelector(".burger"));
    update(selected);
    window.addEventListener("storage", (event) => {
      if (event.key === storageKey) update(event.newValue);
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();

/* Mode maintenance : interrupteur lu dans les paramètres boutique, modifiable par les propriétaires
   sans reconstruire le site. L'espace propriétaire n'est jamais bloqué. Les données restent intactes. */
(() => {
  if (/\/pages\/admin\.html$/.test(location.pathname)) return;
  const root = document.documentElement;
  root.classList.add("udj-checking");
  const cfg = window.UDJ_CONFIG;
  const show = () => {
    const logo = cfg.logo;
    document.title = "Maintenance — GameVerse Cherif";
    document.body.innerHTML = `
      <main class="maintenance" role="main">
        <div class="maintenance-card">
          <img class="maintenance-logo" src="${logo}" alt="Logo Univers de Jeux chez Scherif" width="1254" height="1254" />
          <span class="maintenance-icon" aria-hidden="true">🎮</span>
          <h1>GAMEVERSE CHERIF</h1>
          <h2>BOUTIQUE TEMPORAIREMENT INDISPONIBLE</h2>
          <p>Notre plateforme est actuellement indisponible. Nous vous remercions pour votre compréhension. Nous vous retrouverons très bientôt.</p>
        </div>
      </main>`;
  };
  const done = (on) => {
    root.classList.remove("udj-checking");
    if (!on) return;
    root.classList.add("udj-maintenance");
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show, { once: true });
    else show();
  };
  const timer = setTimeout(() => done(false), 4000);
  fetch(cfg.url + "/rest/v1/site_settings?select=maintenance_mode&id=eq.1", { headers: { apikey: cfg.key }, cache: "no-store" })
    .then((r) => (r.ok ? r.json() : []))
    .then((rows) => { clearTimeout(timer); done(rows?.[0]?.maintenance_mode === true); })
    .catch(() => { clearTimeout(timer); done(false); });
})();
