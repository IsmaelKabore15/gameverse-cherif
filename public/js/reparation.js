/* Demandes de réparation : indépendantes des commandes, enregistrées dans la base. */
(() => {
  const cfg = window.UDJ_CONFIG;
  const sb = window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: false } });
  const form = document.getElementById("form-reparation");
  const msg = document.getElementById("msg-reparation");
  const bloc = document.getElementById("demande");
  const ouvrir = () => { bloc.hidden = false; bloc.scrollIntoView({ behavior: "smooth" }); form.full_name.focus({ preventScroll: true }); };
  document.getElementById("ouvrir-demande").addEventListener("click", ouvrir);
  if (location.hash === "#demande") ouvrir();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = {
      full_name: form.full_name.value.trim(),
      whatsapp: form.whatsapp.value.trim(),
      console_type: form.console_type.value,
      service_type: form.service_type.value,
      description: form.description.value.trim(),
    };
    if (d.full_name.length < 2 || d.full_name.length > 120) return (msg.textContent = "Indique ton nom et prénom (120 caractères maximum).");
    if (!/^[0-9 +().-]{8,25}$/.test(d.whatsapp)) return (msg.textContent = "Numéro WhatsApp invalide.");
    if (!d.console_type || d.console_type.length > 60 || !['Entretien','Réparation','Diagnostic'].includes(d.service_type)) return (msg.textContent = "Choisis la console et le type de service.");
    if (d.description.length < 5 || d.description.length > 2000) return (msg.textContent = "Décris la panne en 5 à 2 000 caractères.");
    const photo = form.photo.files[0];
    if (photo && (photo.size > 5 * 1024 * 1024 || !photo.type.startsWith("image/"))) return (msg.textContent = "Photo invalide (image de 5 Mo max).");
    const btn = form.querySelector("[type=submit]");
    btn.disabled = true; msg.textContent = "Envoi en cours…";
    try {
      if (photo) {
        const ext = (photo.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
        const chemin = `demandes/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
        const up = await sb.storage.from("repair-photos").upload(chemin, photo, { contentType: photo.type });
        if (up.error) throw up.error;
        d.photo_path = chemin;
      }
      const { error } = await sb.from("repair_requests").insert(d);
      if (error) throw error;
      form.reset();
      msg.textContent = "✔ Demande envoyée ! Nous te contactons sur WhatsApp après étude de ta demande.";
    } catch {
      msg.textContent = "Envoi impossible pour le moment. Réessaie ou écris-nous sur WhatsApp.";
    } finally { btn.disabled = false; }
  });
})();
