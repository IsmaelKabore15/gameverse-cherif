/* =========================================================
   Univers de Jeux chez Scherif — Script principal (JavaScript pur)
   Gère : catalogue, recherche, filtres, panier (localStorage),
          menu mobile, formulaire de contact.
   ========================================================= */

/* ---------- 1. Catalogue de produits ----------
   Chaque produit possède : id, nom, catégorie, prix (FCFA), image et étiquette.
   Les visuels sont de véritables photos produits. */
/* Catalogue de secours, utilisé seulement si la base de données est injoignable. */
const PRODUITS_LOCAUX = [
  /* --- Consoles --- */
  {
    id: 1,
    nom: "Console Xbox Series X Standard",
    categorie: "Consoles",
    prix: 518900,
    tag: "Top vente",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/products/512ulOXnvYL._AC_SL1080.jpg",
  },
  {
    id: 2,
    nom: "Console Nintendo Switch (Modèle OLED)",
    categorie: "Consoles",
    prix: 259900,
    tag: "Nouveau",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/products/717_hg61LNL._AC_SL1500.jpg",
  },
  {
    id: 3,
    nom: "Console Nintendo Switch Lite Grise",
    categorie: "Consoles",
    prix: 169900,
    tag: "",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/oTtsp2BKS9fKXS7YGgDmLjcjI0othvhsqNPeZouU.webp",
  },

  /* --- Manettes --- */
  {
    id: 4,
    nom: "Manette PlayStation 5 Custom God of War",
    categorie: "Manettes",
    prix: 84900,
    tag: "Édition limitée",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/products/71feD1mJTQL._AC_SL1500.jpg",
  },
  {
    id: 5,
    nom: "Manette Digital Game Player S10 (PC, TV & Console)",
    categorie: "Manettes",
    prix: 7500,
    tag: "Promo",
    image:
      "https://cdn.shopify.com/s/files/1/2246/0541/files/GameControllerGamePadDigitalGamePlayerS10-1.webp",
  },

  /* --- Casques --- */
  {
    id: 6,
    nom: "Casque Sans Fil ANC OHP-915N",
    categorie: "Casques",
    prix: 19900,
    tag: "Top",
    image:
      "https://cdn.shopify.com/s/files/1/2246/0541/files/oraimo-Wireless-Headphones-BoomPop-N-OHP-915N-0.webp",
  },
  {
    id: 7,
    nom: "Casque Sans Fil BoomPop Air OHP-316",
    categorie: "Casques",
    prix: 12900,
    tag: "",
    image:
      "https://cdn.shopify.com/s/files/1/2246/0541/files/oraimo-Headphone-BoomPop-Air-OHP-316-01-Main-FR.webp",
  },
  {
    id: 8,
    nom: "Casque BoomPop Pro OHP-917 Over-Ear",
    categorie: "Casques",
    prix: 23900,
    tag: "",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/84124a17-1b42-41b6-8ebf-06febb7e5253.jpg",
  },
  {
    id: 9,
    nom: "Casque Bluetooth CALUS Ultra Performant",
    categorie: "Casques",
    prix: 11500,
    tag: "Promo",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/001D.jpg",
  },

  /* --- Claviers --- */
  {
    id: 10,
    nom: "Clavier + Souris HP CS700 Sans Fil",
    categorie: "Claviers",
    prix: 9900,
    tag: "Pack",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/hp-cs700-produit-fond-blanc.png",
  },
  {
    id: 11,
    nom: "Clavier + Souris Sans Fil Oraimo OF-KK30",
    categorie: "Claviers",
    prix: 14900,
    tag: "",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/1_32_9f275615-ec61-4c65-a441-faa69c006abc.jpg",
  },
  {
    id: 12,
    nom: "Clavier AZERTY + Souris Filaire Oraimo OF-KK10",
    categorie: "Claviers",
    prix: 12000,
    tag: "",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/1_56.jpg",
  },

  /* --- Souris --- */
  {
    id: 13,
    nom: "Souris Gaming SteelSeries Aerox 9 Wireless",
    categorie: "Souris",
    prix: 182950,
    tag: "Esport",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/products/UgXiLfYZCDulsK4aLjb63coCoNPTqImiNhhZZvDJ.jpg",
  },
  {
    id: 14,
    nom: "Souris Sans Fil Oraimo OF-M200N Ergonomique",
    categorie: "Souris",
    prix: 4900,
    tag: "Promo",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/1_34_632637a0-8536-4c38-b2c2-84e8aa3532de.jpg",
  },
  {
    id: 15,
    nom: "Souris Sans Fil Oraimo OF-M10",
    categorie: "Souris",
    prix: 7500,
    tag: "",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/1_33_7d05ef34-c48a-4ce4-b929-1a49f168d821.jpg",
  },
  {
    id: 16,
    nom: "Souris DJOK Sans Fil LED 2.4G Rechargeable",
    categorie: "Souris",
    prix: 3500,
    tag: "",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/SourisDjokRechargeable-Bluetooth.png",
  },

  /* --- Jeux vidéo --- */
  {
    id: 17,
    nom: "DRAGON BALL : Sparking! ZERO (PS5)",
    categorie: "Jeux vidéo",
    prix: 45000,
    tag: "Nouveau",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/81zR124u-cL._AC_SL1500.jpg",
  },
  {
    id: 18,
    nom: "Call of Duty Black Ops 6 (PS4)",
    categorie: "Jeux vidéo",
    prix: 44900,
    tag: "Top vente",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/81bkDW7OgML._AC_SL1500.jpg",
  },
  {
    id: 19,
    nom: "NBA 2K25 Édition Standard (PS5)",
    categorie: "Jeux vidéo",
    prix: 45000,
    tag: "",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/files/71OGdwsDkdL._AC_SL1500.jpg",
  },
  {
    id: 20,
    nom: "Battlefield 2042 (PS5)",
    categorie: "Jeux vidéo",
    prix: 65000,
    tag: "",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/products/81jKBuMVq_S._AC_SL1500.jpg",
  },
  {
    id: 21,
    nom: "EA Sports WWE 2K22 (PS5)",
    categorie: "Jeux vidéo",
    prix: 51950,
    tag: "Promo",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/products/81LaPR4wn2L._AC_SL1500.jpg",
  },
  {
    id: 22,
    nom: "F1 2021 Formule 1 (PS5)",
    categorie: "Jeux vidéo",
    prix: 52500,
    tag: "",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/products/81oMOySGp0S._AC_SL1500.jpg",
  },
  {
    id: 23,
    nom: "Assassin's Creed Valhalla Édition Ragnarok (PS5)",
    categorie: "Jeux vidéo",
    prix: 65000,
    tag: "",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/products/3hmOYOwWkxG2pD3hkAwpC6WOVUI5XeKrR6VZfPEx.jpg",
  },
  {
    id: 24,
    nom: "Crash Bandicoot 4 : It's About Time (PS4)",
    categorie: "Jeux vidéo",
    prix: 39900,
    tag: "",
    desc: "Plateforme 3D nerveuse, idéale en famille. Compatible PS4 et PS5.",
    image: "https://cdn.shopify.com/s/files/1/2246/0541/products/l8.jpg",
  },
  {
    id: 40,
    nom: "Jeu de Football Édition 2026 (PS5)",
    categorie: "Jeux vidéo",
    prix: 45000,
    tag: "Nouveau",
    desc: "Le jeu de foot le plus réaliste : modes carrière, équipes africaines et matchs en ligne. Compatible PS5.",
    image: "images/jeu-foot.jpg",
  },
  {
    id: 41,
    nom: "Aventure Fantasy : Le Royaume Oublié (PS5)",
    categorie: "Jeux vidéo",
    prix: 48000,
    tag: "Top vente",
    desc: "Monde ouvert gigantesque, quêtes épiques et graphismes 4K somptueux. Plus de 100 heures de jeu.",
    image: "images/jeu-action.jpg",
  },
  {
    id: 42,
    nom: "Course Automobile Grand Prix (PS5)",
    categorie: "Jeux vidéo",
    prix: 42000,
    tag: "",
    desc: "Sensations de vitesse extrêmes, voitures de rêve et circuits du monde entier. Jouable à 2 en écran partagé.",
    image: "images/jeu-course.jpg",
  },
  {
    id: 43,
    nom: "Combat de Rue : Tournoi des Champions (PS4)",
    categorie: "Jeux vidéo",
    prix: 35000,
    tag: "Promo",
    desc: "Le jeu de combat culte : dizaines de personnages, combos spectaculaires et mode versus entre amis.",
    image: "images/jeu-combat.jpg",
  },

  /* --- Consoles PlayStation (photos studio locales) --- */
  {
    id: 25,
    nom: "Console PlayStation 2 Slim + 1 manette",
    categorie: "PlayStation",
    prix: 65000,
    tag: "Retro",
    desc: "La légende du rétro-gaming, révisée et testée. Livrée avec 1 manette, câbles AV et alimentation. Lecture DVD incluse.",
    image: "images/ps2.jpg",
  },
  {
    id: 26,
    nom: "Console PlayStation 3 Super Slim 500 Go",
    categorie: "PlayStation",
    prix: 125000,
    tag: "Bon plan",
    desc: "Disque dur 500 Go, lecteur Blu-ray et manette sans fil. Parfaite pour rejouer aux grands classiques PS3.",
    image: "images/ps3.jpg",
  },
  {
    id: 27,
    nom: "Console PlayStation 4 Slim 1 To",
    categorie: "PlayStation",
    prix: 195000,
    tag: "Top vente",
    desc: "1 To de stockage, jeux full HD fluides et catalogue immense. Livrée avec 1 manette DualShock et câble HDMI.",
    image: "images/ps4.jpg",
  },
  {
    id: 28,
    nom: "Console PlayStation 5 Édition Standard",
    categorie: "PlayStation",
    prix: 449000,
    tag: "Nouveau",
    desc: "SSD ultra-rapide, 4K jusqu'à 120 fps, ray tracing et manette à retour haptique. Le must du gaming nouvelle génération.",
    image: "images/ps5.jpg",
  },

  /* --- Manettes par génération --- */
  {
    id: 29,
    nom: "Manette PS2 filaire DualShock 2",
    categorie: "Manettes",
    prix: 8500,
    tag: "",
    desc: "Manette filaire compatible PlayStation 2, boutons analogiques et vibration. Câble 1,8 m.",
    image: "images/manette-retro.jpg",
  },
  {
    id: 30,
    nom: "Manette PS3 sans fil Bluetooth",
    categorie: "Manettes",
    prix: 14500,
    tag: "",
    desc: "Manette sans fil rechargeable pour PS3 et PC. Autonomie 8h, capteur de mouvement 6 axes.",
    image: "images/manette-ps4.jpg",
  },
  {
    id: 31,
    nom: "Manette PS4 DualShock 4 sans fil",
    categorie: "Manettes",
    prix: 29900,
    tag: "Top vente",
    desc: "Pavé tactile, barre lumineuse et prise casque jack. Compatible PS4 et PC via Bluetooth ou USB.",
    image: "images/manette-ps4.jpg",
  },
  {
    id: 32,
    nom: "Manette PS5 DualSense sans fil",
    categorie: "Manettes",
    prix: 45900,
    tag: "Nouveau",
    desc: "Retour haptique, gâchettes adaptatives et micro intégré. Recharge USB-C, autonomie 12h.",
    image: "images/manette-ps5.jpg",
  },

  /* --- Casques gaming --- */
  {
    id: 33,
    nom: "Casque Gaming RGB avec micro (PS4/PS5/PC)",
    categorie: "Casques",
    prix: 17900,
    tag: "Promo",
    desc: "Son surround 7.1 virtuel, micro antibruit flexible et coussinets mémoire de forme. Jack 3,5 mm universel.",
    image: "images/casque-gaming.jpg",
  },

  /* --- Câbles & accessoires --- */
  {
    id: 34,
    nom: "Câble HDMI 2.1 tressé 4K/8K — 2 m",
    categorie: "Accessoires",
    prix: 6500,
    tag: "",
    desc: "Bande passante 48 Gbps, 4K 120 Hz et 8K 60 Hz. Gaine tressée renforcée et connecteurs plaqués or.",
    image: "images/hdmi.jpg",
  },
  {
    id: 35,
    nom: "Support de recharge double manettes",
    categorie: "Accessoires",
    prix: 12500,
    tag: "Pratique",
    desc: "Station de charge pour 2 manettes PS4/PS5 avec témoins LED et protection contre la surcharge.",
    image: "images/dock-charge.jpg",
  },
  {
    id: 36,
    nom: "Carte PlayStation Store 10 000 FCFA",
    categorie: "Cartes cadeaux",
    prix: 11500,
    tag: "",
    desc: "Code envoyé instantanément par WhatsApp. Achetez jeux, DLC et abonnements sur le PlayStation Store.",
    image: "images/carte-psn.jpg",
  },
  {
    id: 37,
    nom: "Carte PlayStation Store 25 000 FCFA",
    categorie: "Cartes cadeaux",
    prix: 27500,
    tag: "Populaire",
    desc: "Recharge de compte PSN pour jeux, PS Plus et contenus additionnels. Livraison du code par WhatsApp.",
    image: "images/carte-psn.jpg",
  },

  /* --- Stockage --- */
  {
    id: 38,
    nom: "Disque dur externe 1 To (PS4/PS5/PC)",
    categorie: "Stockage",
    prix: 39900,
    tag: "",
    desc: "USB 3.0 plug & play, idéal pour étendre le stockage de votre console et sauvegarder vos jeux.",
    image: "images/stockage.jpg",
  },
  {
    id: 39,
    nom: "SSD externe 500 Go haute vitesse",
    categorie: "Stockage",
    prix: 59900,
    tag: "Rapide",
    desc: "Jusqu'à 1050 Mo/s en lecture, boîtier aluminium compact. Compatible PS4, PS5 et PC.",
    image: "images/stockage.jpg",
  },
];

/* Catalogue actif : chargé depuis la base de données (géré dans l'espace admin). */
let PRODUITS = PRODUITS_LOCAUX.map((p) => ({ ...p, disponible: true }));

/** Charge les produits depuis la base de données. Garde le catalogue local en cas d'échec. */
async function chargerProduits() {
  const cfg = window.UDJ_CONFIG;
  if (!cfg) return;
  try {
    const rep = await fetch(cfg.url + "/rest/v1/products?select=*&order=ordre.asc,id.asc", {
      headers: { apikey: cfg.key },
    });
    if (!rep.ok) throw new Error("HTTP " + rep.status);
    const lignes = await rep.json();
    if (!Array.isArray(lignes) || !lignes.length) return;
    PRODUITS = lignes.map((l) => ({
      id: Number(l.id),
      nom: l.nom,
      categorie: l.categorie,
      prix: l.prix,
      tag: l.tag,
      desc: l.description,
      image: l.image,
      disponible: l.disponible,
    }));
    // Ajoute les nouvelles catégories créées dans l'admin
    PRODUITS.forEach((p) => {
      if (!CATEGORIES.some((c) => c.nom === p.categorie)) CATEGORIES.push({ nom: p.categorie, icone: "⭐" });
    });
  } catch (e) {
    console.warn("Catalogue local utilisé :", e);
  }
}

/* Liste des catégories avec leur icône (utilisée sur l'accueil et les filtres) */
const CATEGORIES = [
  { nom: "PlayStation", icone: "🕹️" },
  { nom: "Consoles", icone: "🎮" },
  { nom: "Manettes", icone: "🎯" },
  { nom: "Casques", icone: "🎧" },
  { nom: "Jeux vidéo", icone: "💿" },
  { nom: "Accessoires", icone: "🔌" },
  { nom: "Stockage", icone: "💾" },
  { nom: "Cartes cadeaux", icone: "🎁" },
  { nom: "Claviers", icone: "⌨️" },
  { nom: "Souris", icone: "🖱️" },
];

/* Coordonnées WhatsApp de la boutique (bouton flottant) */
const WHATSAPP_NUMERO = "2250594727075";
let PARAMETRES_LIVRAISON = { delivery_fee: 2000, free_delivery_threshold: 50000 };
async function chargerParametres() {
  const cfg = window.UDJ_CONFIG;
  if (!cfg) return;
  try {
    const response = await fetch(cfg.url + '/rest/v1/site_settings?select=delivery_fee,free_delivery_threshold&id=eq.1', { headers: { apikey: cfg.key } });
    if (!response.ok) return;
    const rows = await response.json();
    if (rows[0]) PARAMETRES_LIVRAISON = rows[0];
  } catch { /* Les tarifs existants restent le secours hors ligne. */ }
}
function fraisLivraison(sousTotal) {
  return sousTotal > 0 && sousTotal < PARAMETRES_LIVRAISON.free_delivery_threshold ? PARAMETRES_LIVRAISON.delivery_fee : 0;
}
const WHATSAPP_MESSAGE =
  "Bonjour, je suis intéressé par un produit sur Univers de Jeux chez Scherif. J'aimerais avoir plus d'informations.";


/* Clé de sauvegarde du panier dans le navigateur */
const CLE_PANIER = "gameverse_panier";

/* ---------- 2. Utilitaires ---------- */

/** Formate un prix en francs CFA (ex. 45 000 FCFA). */
function prix(valeur) {
  return Math.round(valeur).toLocaleString("fr-FR").replace(/\u202f/g, " ") + " FCFA";
}

/** Retourne l'URL d'une image (les chemins locaux sont adaptés au dossier /pages/). */
function urlImage(chemin) {
  if (!chemin) return (location.pathname.includes("/pages/") ? "../" : "") + "images/hero.jpg";
  if (/^https?:|^\//.test(chemin)) return chemin;
  return (location.pathname.includes("/pages/") ? "../" : "") + chemin;
}

/** Lit le panier depuis localStorage. Retourne un tableau [{id, qte}]. */
function lirePanier() {
  try {
    return JSON.parse(localStorage.getItem(CLE_PANIER)) || [];
  } catch (e) {
    return [];
  }
}

/** Enregistre le panier et met à jour l'affichage du compteur. */
function ecrirePanier(panier) {
  localStorage.setItem(CLE_PANIER, JSON.stringify(panier));
  majCompteur();
}

/** Retourne un produit à partir de son identifiant. */
function trouverProduit(id) {
  return PRODUITS.find((p) => p.id === id);
}

/** Affiche une petite notification en bas de l'écran. */
function notifier(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notifier._timer);
  notifier._timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* ---------- 3. Panier ---------- */

/** Ajoute un produit au panier (ou augmente sa quantité). */
function ajouterAuPanier(id) {
  const produit = trouverProduit(id);
  if (!produit || produit.disponible === false) return notifier("Produit indisponible pour le moment");
  const panier = lirePanier();
  const ligne = panier.find((l) => l.id === id);
  if (ligne) {
    ligne.qte += 1;
  } else {
    panier.push({ id: id, qte: 1 });
  }
  ecrirePanier(panier);
  notifier(trouverProduit(id).nom + " ajouté au panier ✔");
}

/** Change la quantité d'une ligne (delta = +1 ou -1). */
function changerQuantite(id, delta) {
  let panier = lirePanier();
  const ligne = panier.find((l) => l.id === id);
  if (!ligne) return;
  ligne.qte += delta;
  if (ligne.qte < 1) panier = panier.filter((l) => l.id !== id);
  ecrirePanier(panier);
  afficherPanier();
}

/** Supprime complètement une ligne du panier. */
function supprimerDuPanier(id) {
  ecrirePanier(lirePanier().filter((l) => l.id !== id));
  afficherPanier();
  notifier("Article retiré du panier");
}

/** Vide le panier. */
function viderPanier() {
  ecrirePanier([]);
  afficherPanier();
  notifier("Panier vidé");
}

/** Calcule le total du panier. */
function totalPanier() {
  return lirePanier().reduce((somme, l) => {
    const p = trouverProduit(l.id);
    return p ? somme + p.prix * l.qte : somme;
  }, 0);
}

/** Met à jour tous les compteurs d'articles visibles dans la page. */
function majCompteur() {
  const total = lirePanier().reduce((s, l) => s + l.qte, 0);
  document.querySelectorAll(".cart-count").forEach((el) => (el.textContent = total));
}

/* ---------- 4. Affichage des produits ---------- */

/** Construit le HTML d'une carte produit. */
function carteProduit(p) {
  return `
    <article class="product-card${p.disponible === false ? " is-out" : ""}">
      <div class="product-thumb">
        ${p.disponible === false ? `<span class="product-tag out">Rupture</span>` : p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
        <img src="${urlImage(p.image)}" alt="${p.nom}" loading="lazy" width="400" height="400" />
      </div>
      <div class="product-body">
        <span class="product-cat">${p.categorie}</span>
        <h3 class="product-name">${p.nom}</h3>
        ${p.desc ? `<p class="product-desc">${p.desc}</p>` : ""}
        <div class="product-foot">
          <span class="product-price">${prix(p.prix)}</span>
          ${
            p.disponible === false
              ? `<button class="add-btn" disabled>Indisponible</button>`
              : `<button class="add-btn" data-add="${p.id}">Ajouter au panier</button>`
          }
        </div>

      </div>
    </article>`;
}

/**
 * Affiche une liste de produits dans un conteneur donné.
 * @param {string} selecteur - sélecteur CSS du conteneur
 * @param {Array} liste - produits à afficher
 */
function afficherProduits(selecteur, liste) {
  const zone = document.querySelector(selecteur);
  if (!zone) return;
  zone.innerHTML = liste.length
    ? liste.map(carteProduit).join("")
    : `<p class="empty">Aucun produit ne correspond à votre recherche.</p>`;
}

/** Filtre les produits selon la catégorie et le texte recherché. */
function filtrer(categorie, recherche) {
  const texte = (recherche || "").trim().toLowerCase();
  return PRODUITS.filter((p) => {
    const okCat = !categorie || categorie === "Tous" || p.categorie === categorie;
    const okTexte = !texte || p.nom.toLowerCase().includes(texte) || p.categorie.toLowerCase().includes(texte);
    return okCat && okTexte;
  });
}

/* ---------- 5. Page Produits ---------- */
function initPageProduits() {
  const grille = document.querySelector("#grille-produits");
  if (!grille) return;

  // État courant des filtres
  let categorieActive = new URLSearchParams(location.search).get("categorie") || "Tous";
  let rechercheActive = "";

  // Génération des puces de filtre
  const zoneFiltres = document.querySelector("#filtres");
  zoneFiltres.innerHTML = ["Tous", ...CATEGORIES.map((c) => c.nom)]
    .map((nom) => `<button class="chip${nom === categorieActive ? " active" : ""}" data-cat="${nom}">${nom}</button>`)
    .join("");

  // Rendu initial
  const rendre = () => afficherProduits("#grille-produits", filtrer(categorieActive, rechercheActive));
  rendre();

  // Clic sur une puce de catégorie
  zoneFiltres.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    categorieActive = btn.dataset.cat;
    zoneFiltres.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
    rendre();
  });

  // Recherche locale à la page produits
  const champ = document.querySelector("#recherche-produits");
  if (champ) {
    champ.addEventListener("input", () => {
      rechercheActive = champ.value;
      rendre();
    });
  }
}

/* ---------- 6. Page d'accueil ---------- */
function initAccueil() {
  const zoneCat = document.querySelector("#grille-categories");
  if (zoneCat) {
    zoneCat.innerHTML = CATEGORIES.map(
      (c) => `
      <a class="category-card" href="pages/produits.html?categorie=${encodeURIComponent(c.nom)}">
        <span class="icon">${c.icone}</span>
        <strong>${c.nom}</strong>
      </a>`,
    ).join("");
  }

  // Sélection de produits mis en avant sur l'accueil
  afficherProduits("#grille-populaires", PRODUITS.filter((p) => p.tag).slice(0, 8));
}

/* ---------- 7. Page Panier ---------- */
function afficherPanier() {
  const zone = document.querySelector("#liste-panier");
  if (!zone) return;

  const panier = lirePanier();

  if (!panier.length) {
    zone.innerHTML = `<p class="empty">Votre panier est vide.<br><br>
      <a class="btn btn-primary" href="produits.html">Voir les produits</a></p>`;
  } else {
    zone.innerHTML = panier
      .map((l) => {
        const p = trouverProduit(l.id);
        if (!p) return "";
        return `
        <div class="cart-item">
          <div class="cart-thumb"><img src="${urlImage(p.image)}" alt="${p.nom}" loading="lazy" /></div>
          <div>
            <span class="product-cat">${p.categorie}</span>
            <h3 class="product-name">${p.nom}</h3>
            <span class="product-price">${prix(p.prix * l.qte)}</span>
          </div>
          <div class="cart-actions">
            <span class="qty">
              <button data-minus="${p.id}" aria-label="Diminuer la quantité">−</button>
              <span>${l.qte}</span>
              <button data-plus="${p.id}" aria-label="Augmenter la quantité">+</button>
            </span>
            <button class="remove" data-remove="${p.id}">Retirer</button>
          </div>
        </div>`;
      })
      .join("");
  }

  // Mise à jour du récapitulatif
  const sousTotal = totalPanier();
  // Livraison offerte à Abidjan dès 50 000 FCFA d'achat
  const livraison = fraisLivraison(sousTotal);
  const set = (sel, val) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = val;
  };
  set("#sous-total", prix(sousTotal));
  set("#livraison", livraison === 0 ? "Gratuite" : prix(livraison));
  set("#total", prix(sousTotal + livraison));
}

function initPagePanier() {
  if (!document.querySelector("#liste-panier")) return;
  afficherPanier();

  // Boutons du récapitulatif
  const btnVider = document.querySelector("#vider-panier");
  if (btnVider) btnVider.addEventListener("click", viderPanier);

  const btnCommander = document.querySelector("#commander");
  if (btnCommander) {
    btnCommander.addEventListener("click", () => {
      const panier = lirePanier();
      if (!panier.length) return notifier("Votre panier est vide");

      // Construction du récapitulatif de commande envoyé sur WhatsApp
      const lignes = panier
        .map((l) => {
          const p = trouverProduit(l.id);
          if (!p) return "";
          return `• ${p.nom} × ${l.qte} — ${prix(p.prix * l.qte)}`;
        })
        .filter(Boolean);

      const sousTotal = totalPanier();
      const livraison = fraisLivraison(sousTotal);

      const message = [
        "Bonjour Univers de Jeux chez Scherif 👋",
        "Je souhaite passer la commande suivante :",
        "",
        ...lignes,
        "",
        "Sous-total : " + prix(sousTotal),
        "Livraison : " + (livraison === 0 ? "Gratuite" : prix(livraison)),
        "TOTAL : " + prix(sousTotal + livraison),
        "",
        "Merci de me confirmer la disponibilité et la livraison.",
      ].join("\n");

      window.open("https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(message), "_blank");
      notifier("Commande envoyée sur WhatsApp 🟢");
    });
  }

}

/* ---------- 8. Page Contact ---------- */
function initContact() {
  const form = document.querySelector("#form-contact");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nom = form.nom.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const zoneMsg = document.querySelector("#message-form");

    // Validation simple côté client
    if (nom.length < 2) return (zoneMsg.textContent = "Merci d'indiquer votre nom.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return (zoneMsg.textContent = "Adresse e-mail invalide.");
    if (message.length < 10) return (zoneMsg.textContent = "Votre message doit contenir au moins 10 caractères.");

    zoneMsg.textContent = "Merci " + nom + " ! Votre message a bien été envoyé.";
    form.reset();
    notifier("Message envoyé ✔");
  });
}

/* ---------- 9. Éléments communs (menu, recherche globale) ---------- */
/** Ajoute le bouton WhatsApp flottant (présent sur toutes les pages). */
function initWhatsApp() {
  if (document.querySelector(".whatsapp-float")) return;
  const lien = document.createElement("a");
  lien.className = "whatsapp-float";
  lien.href = "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(WHATSAPP_MESSAGE);
  lien.target = "_blank";
  lien.rel = "noopener";
  lien.setAttribute("aria-label", "Nous contacter sur WhatsApp");
  lien.innerHTML = `
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="currentColor">
      <path d="M20.5 3.5A11.9 11.9 0 0012 0C5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6c1.7.9 3.7 1.4 5.8 1.4 6.6 0 12-5.4 12-12 0-3.2-1.2-6.2-3.5-8.3zM12 21.8c-1.8 0-3.6-.5-5.2-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 012.2 12C2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 7 2.9a9.7 9.7 0 012.8 6.9c0 5.4-4.4 9.8-9.8 9.8zm5.4-7.3c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.5-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5 0-.2 0-.4 0-.5 0-.2-.7-1.7-1-2.3-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.2 4.9 4.4 2.4 1 2.9.8 3.4.8.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.2-.2-.5-.3z"/>
    </svg>
    <span>WhatsApp</span>`;
  document.body.appendChild(lien);
}

/** Remplace le texte du logo par l'image officielle de la boutique. */
function initLogo() {
  const cfg = window.UDJ_CONFIG;
  if (!cfg || !cfg.logo) return;
  document.querySelectorAll("a.logo").forEach((a) => {
    a.innerHTML = `<img src="${cfg.logo}" alt="Univers de Jeux chez Scherif" width="52" height="52" /><span class="logo-text">Univers de Jeux<small>chez Scherif</small></span>`;
  });
}

function initCommun() {
  initWhatsApp();
  majCompteur();

  // Menu mobile
  const burger = document.querySelector("#burger");
  const liens = document.querySelector("#nav-links");
  if (burger && liens) {
    burger.addEventListener("click", () => liens.classList.toggle("open"));
  }

  // Barre de recherche de l'en-tête : redirige vers la page produits
  document.querySelectorAll("form.search-bar").forEach((form) => {
    form.addEventListener("submit", (e) => {
      const champ = form.querySelector("input");
      // Sur la page produits, le filtrage est déjà instantané
      if (document.querySelector("#grille-produits")) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      const base = location.pathname.includes("/pages/") ? "produits.html" : "pages/produits.html";
      location.href = base + "?q=" + encodeURIComponent(champ.value);
    });
  });

  // Délégation globale : bouton « Ajouter » des cartes produits
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) return ajouterAuPanier(Number(add.dataset.add));

    const plus = e.target.closest("[data-plus]");
    if (plus) return changerQuantite(Number(plus.dataset.plus), 1);

    const minus = e.target.closest("[data-minus]");
    if (minus) return changerQuantite(Number(minus.dataset.minus), -1);

    const rem = e.target.closest("[data-remove]");
    if (rem) return supprimerDuPanier(Number(rem.dataset.remove));
  });
}

/* ---------- 10. Démarrage ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  initCommun();
  initLogo();
  await Promise.all([chargerProduits(), chargerParametres()]);
  initAccueil();
  initPageProduits();
  initPagePanier();
  initContact();

  // Pré-remplissage de la recherche depuis l'URL (?q=...)
  const q = new URLSearchParams(location.search).get("q");
  const champ = document.querySelector("#recherche-produits");
  if (q && champ) {
    champ.value = q;
    champ.dispatchEvent(new Event("input"));
  }
});
