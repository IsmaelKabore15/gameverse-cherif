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
