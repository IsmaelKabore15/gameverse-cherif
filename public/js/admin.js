/* =========================================================
   Espace propriétaire — gestion des produits (base de données réelle)
   Seul le compte propriétaire (rôle admin) peut modifier : la base le vérifie.
   ========================================================= */
const cfg = window.UDJ_CONFIG;
const sb = window.supabase.createClient(cfg.url, cfg.key);
const $ = (s) => document.querySelector(s);
let produits = [];
let enEdition = null;

const fcfa = (v) => Math.round(v).toLocaleString("fr-FR").replace(/\u202f/g, " ") + " FCFA";
const urlImg = (c) => (!c ? "../images/hero.jpg" : /^https?:|^\//.test(c) ? c : "../" + c);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200);
}

function montrer(vue) {
  ["#vue-connexion", "#vue-refus", "#vue-admin"].forEach((v) => ($(v).hidden = v !== vue));
  $("#deconnexion").hidden = vue === "#vue-connexion";
  if (vue !== '#vue-admin') {
    window.PhotoStudio?.cancel();
    $('#studio-dialog').close();
    $('#editeur').close();
  }
}

/* ---------- Session et rôle ---------- */
async function verifier() {
  const { data, error } = await sb.auth.getUser();
  if (error || !data.user) return montrer("#vue-connexion");
  const { data: estAdmin, error: roleError } = await sb.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
  if (roleError || !estAdmin) return montrer("#vue-refus");
  $("#compte-connecte").textContent = data.user.email;
  montrer("#vue-admin");
  await Promise.all([charger(), demarrerCommun()]);
}

$("#form-connexion").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("#msg-auth").textContent = "Connexion...";
  const { error } = await sb.auth.signInWithPassword({ email: $("#a-email").value.trim(), password: $("#a-mdp").value });
  $("#msg-auth").textContent = error ? "Identifiants incorrects, e-mail non confirmé, ou compte pas encore créé : utilise « Créer mon compte propriétaire »." : "";
  if (!error) verifier();
});

$("#btn-inscription").addEventListener("click", async () => {
  const email = $("#a-email").value.trim(), password = $("#a-mdp").value;
  if (!email || password.length < 8) return ($("#msg-auth").textContent = "Saisis un e-mail et un mot de passe (8 caractères min.).");
  const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } });
  if (error) return ($("#msg-auth").textContent = error.message);
  $("#msg-auth").textContent = data.session ? "" : "Compte créé ! Clique sur le lien reçu par e-mail, puis connecte-toi.";
  if (data.session) verifier();
});

$("#deconnexion").addEventListener("click", async () => { await sb.auth.signOut(); montrer("#vue-connexion"); });

/* ---------- Liste des produits ---------- */
async function charger() {
  const { data, error } = await sb.from("products").select("*").order("ordre").order("id");
  if (error) return toast("Erreur de chargement");
  produits = data;
  const cats = [...new Set(produits.map((p) => p.categorie))].sort();
  $("#liste-cats").innerHTML = cats.map((c) => `<option value="${esc(c)}">`).join("");
  const sel = $("#a-filtre-cat"), cur = sel.value;
  sel.innerHTML = `<option value="">Toutes les catégories</option>` + cats.map((c) => `<option ${c === cur ? "selected" : ""}>${esc(c)}</option>`).join("");
  rendre();
}

function rendre() {
  const q = $("#a-recherche").value.trim().toLowerCase(), cat = $("#a-filtre-cat").value;
  const liste = produits.filter((p) => (!cat || p.categorie === cat) && (!q || p.nom.toLowerCase().includes(q)));
  $("#stats").textContent = `${produits.length} produits · ${produits.filter((p) => !p.disponible).length} en rupture`;
  $("#liste-admin").innerHTML = liste.map((p) => `
    <div class="admin-row ${p.disponible ? "" : "off"}">
      <img src="${esc(urlImg(p.image))}" alt="" loading="lazy" />
      <div><div class="cat">${esc(p.categorie)}${p.tag ? " · " + esc(p.tag) : ""}</div><div class="nom">${esc(p.nom)}</div></div>
      <div class="prix-cell"><input class="prix-input" type="number" min="0" value="${p.prix}" data-prix="${p.id}" aria-label="Prix en FCFA" /></div>
      <div class="row-actions">
        <button class="mini ${p.disponible ? "on" : ""}" data-dispo="${p.id}">${p.disponible ? "● En stock" : "○ Rupture"}</button>
        <button class="mini" data-edit="${p.id}">Modifier</button>
        <button class="mini danger" data-suppr="${p.id}">Supprimer</button>
      </div>
    </div>`).join("") || `<p class="empty">Aucun produit.</p>`;
}

$("#a-recherche").addEventListener("input", rendre);
$("#a-filtre-cat").addEventListener("change", rendre);

/* Modification rapide du prix (validée à la sortie du champ ou avec Entrée) */
$("#liste-admin").addEventListener("change", async (e) => {
  const id = e.target.dataset.prix;
  if (!id) return;
  const prix = parseInt(e.target.value, 10);
  if (!(prix >= 0)) return toast("Prix invalide");
  const { error } = await sb.from("products").update({ prix }).eq("id", id);
  if (error) return toast("Erreur : prix non enregistré");
  produits.find((p) => p.id == id).prix = prix;
  toast("Prix mis à jour : " + fcfa(prix));
});

$("#liste-admin").addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.dispo) {
    const p = produits.find((x) => x.id == b.dataset.dispo);
    const { error } = await sb.from("products").update({ disponible: !p.disponible }).eq("id", p.id);
    if (error) return toast("Erreur");
    p.disponible = !p.disponible; rendre();
    toast(p.disponible ? "Produit remis en stock" : "Produit marqué en rupture");
  }
  if (b.dataset.edit) ouvrir(produits.find((x) => x.id == b.dataset.edit));
  if (b.dataset.suppr) {
    const p = produits.find((x) => x.id == b.dataset.suppr);
    if (!confirm(`Supprimer définitivement « ${p.nom} » ?`)) return;
    const { error } = await sb.from("products").delete().eq("id", p.id);
    if (error) return toast("Erreur : suppression impossible");
    produits = produits.filter((x) => x.id !== p.id); rendre(); toast("Produit supprimé");
  }
});

/* ---------- Ajout / modification complète ---------- */
const form = $("#form-produit");
function ouvrir(p, keepStudio = false) {
  enEdition = p || null;
  $("#titre-editeur").textContent = p ? "Modifier le produit" : "Nouveau produit";
  form.reset();
  form.nom.value = p?.nom ?? "";
  form.categorie.value = p?.categorie ?? "";
  form.prix.value = p?.prix ?? "";
  form.tag.value = p?.tag ?? "";
  form.ordre.value = p?.ordre ?? (produits.length ? Math.max(...produits.map((x) => x.ordre)) + 1 : 0);
  form.disponible.checked = p ? p.disponible : true;
  form.description.value = p?.description ?? "";
  form.image.value = p?.image ?? "";
  $("#apercu").src = urlImg(p?.image);
  $("#msg-produit").textContent = "";
  if (!keepStudio) window.PhotoStudio?.reset(p);
  $("#editeur").showModal();
}
$("#btn-nouveau").addEventListener("click", () => ouvrir(null));
window.addEventListener('studio-add-product', () => ouvrir(null, true));
$("#annuler").addEventListener("click", () => $("#editeur").close());
form.fichier.addEventListener("change", async () => {
  const f = form.fichier.files[0];
  if (f && window.PhotoStudio) { await window.PhotoStudio.importPhoto(f); window.PhotoStudio.open(true); }
});
form.image.addEventListener('input', () => { form.fichier.value = ''; window.PhotoStudio?.reset(null); });

/** Envoie une photo et renvoie un lien durable (10 ans). */
async function envoyerImage(fichier) {
  if (fichier.size > 5 * 1024 * 1024) throw new Error("Image trop lourde (5 Mo max).");
  const ext = (fichier.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const chemin = `produits/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const up = await sb.storage.from("product-images").upload(chemin, fichier, { contentType: fichier.type });
  if (up.error) throw up.error;
  const { data, error } = await sb.storage.from("product-images").createSignedUrl(chemin, 60 * 60 * 24 * 365 * 10);
  if (error) throw error;
  return data.signedUrl;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = $("#msg-produit");
  const prix = parseInt(form.prix.value, 10);
  if (!form.nom.value.trim() || !form.categorie.value.trim() || !(prix >= 0)) return (msg.textContent = "Nom, catégorie et prix sont obligatoires.");
  $("#enregistrer").disabled = true;
  msg.textContent = "Enregistrement...";
  try {
    let image = form.image.value.trim();
    const versions = await window.PhotoStudio?.payload(envoyerImage);
    if (versions) image = versions.image;
    else if (form.fichier.files[0]) {
      const file = form.fichier.files[0];
      if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Choisissez une photo JPG, PNG ou WEBP.');
      image = await envoyerImage(file);
    }
    const ligne = {
      nom: form.nom.value.trim(),
      categorie: form.categorie.value.trim(),
      prix,
      tag: form.tag.value.trim(),
      ordre: parseInt(form.ordre.value, 10) || 0,
      disponible: form.disponible.checked,
      description: form.description.value.trim(),
      image,
      ...(versions || (image !== enEdition?.image ? { original_image: image, optimized_image: null } : {})),
    };
    const req = enEdition ? sb.from("products").update(ligne).eq("id", enEdition.id) : sb.from("products").insert(ligne);
    const { error } = await req;
    if (error) throw error;
    $("#editeur").close();
    toast(enEdition ? "Produit modifié ✔" : "Produit ajouté ✔");
    charger();
  } catch (err) {
    msg.textContent = "Erreur : " + (err.message || "enregistrement impossible");
  } finally {
    $("#enregistrer").disabled = false;
  }
});

/* Logo dans l'en-tête */
document.querySelectorAll("a.logo").forEach((a) => {
  a.innerHTML = `<img src="${cfg.logo}" alt="Univers de Jeux chez Scherif" width="52" height="52" /><span class="logo-text">Univers de Jeux<small>chez Scherif</small></span>`;
});

sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_IN" || ev === "SIGNED_OUT" || ev === "USER_UPDATED") setTimeout(verifier, 0); });
verifier();
