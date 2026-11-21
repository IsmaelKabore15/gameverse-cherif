/* Conseiller IA : envoie la demande du client au serveur et affiche les produits recommandés. */
(function () {
  const form = document.getElementById("conseiller-form");
  if (!form) return;
  const champ = document.getElementById("conseiller-texte");
  const msg = document.getElementById("conseiller-message");
  const bouton = form.querySelector("button");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const demande = champ.value.trim();
    if (demande.length < 3) { msg.textContent = "Décris un peu plus ce que tu cherches."; return; }
    bouton.disabled = true; msg.textContent = "Je cherche les meilleurs produits pour toi…";
    try {
      const rep = await fetch("/api/public/recommend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ demande }) });
      const data = await rep.json();
      if (!rep.ok) throw new Error(data.error || "Erreur");
      const choix = data.ids.map((id) => PRODUITS.find((p) => p.id === id)).filter(Boolean);
      msg.textContent = choix.length ? data.message : "Aucun produit ne correspond, essaie une autre description.";
      afficherProduits("#conseiller-resultats", choix);
    } catch (err) {
      msg.textContent = err.message || "Le conseiller est indisponible pour le moment.";
    } finally { bouton.disabled = false; }
  });
})();
