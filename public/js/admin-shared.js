/* Données communes aux deux propriétaires, protégées par les droits Cloud. */
let commandes = [];
let chargementCommun = false;
let timerCommun;

async function chargerCommun() {
  await chargerReparations();
  const [orders, settings] = await Promise.all([
    sb.from('orders').select('*').order('created_at', { ascending: false }),
    sb.from('site_settings').select('*').eq('id', 1).maybeSingle(),
  ]);
  if (orders.error || settings.error) return toast('Impossible de charger les commandes ou les paramètres.');
  commandes = orders.data || [];
  rendreCommandes();
  const form = $('#form-parametres');
  if (!form.contains(document.activeElement)) {
    form.delivery_fee.value = settings.data?.delivery_fee ?? 2000;
    form.free_delivery_threshold.value = settings.data?.free_delivery_threshold ?? 50000;
  }
  rendreMaintenance(settings.data?.maintenance_mode === true);
}

let maintenanceActive = false;
function rendreMaintenance(on) {
  maintenanceActive = on;
  $('#maintenance-etat').textContent = on ? '🔒 La boutique est en maintenance : les visiteurs voient la page d\'indisponibilité.' : '✅ La boutique est ouverte au public.';
  $('#btn-maintenance').textContent = on ? 'Réactiver la boutique' : 'Mettre la boutique en maintenance';
}

function rendreCommandes() {
  $('#liste-commandes').innerHTML = commandes.map((c) => `
    <article class="order-row">
      <div><strong>${esc(c.customer_name)}</strong><p class="muted">${esc(c.phone)} · ${esc(new Date(c.created_at).toLocaleDateString('fr-FR'))}</p>
      <p class="order-articles">${esc(c.articles)}</p></div>
      <strong>${fcfa(c.total)}</strong>
      <select class="admin-search" aria-label="Statut de la commande de ${esc(c.customer_name)}" data-statut="${c.id}">
      ${['Nouvelle','Confirmée','Livrée','Annulée'].map((s) => `<option ${c.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <button class="mini danger" data-delete-order="${c.id}">Supprimer</button>
    </article>`).join('') || '<p class="empty">Aucune commande enregistrée.</p>';
}

async function demarrerCommun() {
  if (!chargementCommun) {
    chargementCommun = true;
    $('#form-commande').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.currentTarget;
      const total = Number(f.total.value);
      if (!Number.isSafeInteger(total) || total < 0) return toast('Total invalide.');
      const b = f.querySelector('[type=submit]');
      b.disabled = true;
      const { error } = await sb.from('orders').insert({ customer_name: f.customer_name.value.trim(), phone: f.phone.value.trim(), articles: f.articles.value.trim(), total });
      b.disabled = false;
      if (error) return toast('Commande non enregistrée.');
      f.reset();
      await chargerCommun();
      toast('Commande enregistrée');
    });
    $('#liste-commandes').addEventListener('change', async (e) => {
      if (!e.target.dataset.statut) return;
      const { error } = await sb.from('orders').update({ status: e.target.value }).eq('id', e.target.dataset.statut);
      if (error) toast('Statut non enregistré.');
      await chargerCommun();
    });
    $('#liste-commandes').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-delete-order]');
      if (!b || !confirm('Supprimer cette commande ?')) return;
      const { error } = await sb.from('orders').delete().eq('id', b.dataset.deleteOrder);
      if (error) return toast('Suppression impossible.');
      await chargerCommun();
    });
    $('#form-parametres').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.currentTarget;
      const delivery_fee = Number(f.delivery_fee.value), free_delivery_threshold = Number(f.free_delivery_threshold.value);
      if (![delivery_fee, free_delivery_threshold].every((n) => Number.isSafeInteger(n) && n >= 0)) return toast('Montants invalides.');
      const { error } = await sb.from('site_settings').upsert({ id: 1, delivery_fee, free_delivery_threshold });
      toast(error ? 'Paramètres non enregistrés.' : 'Paramètres enregistrés');
    });
    $('#btn-maintenance').addEventListener('click', async (e) => {
      const next = !maintenanceActive;
      if (next && !confirm('Mettre la boutique en maintenance ? Les visiteurs ne verront plus les produits.')) return;
      e.currentTarget.disabled = true;
      const { error } = await sb.from('site_settings').update({ maintenance_mode: next }).eq('id', 1);
      e.currentTarget.disabled = false;
      if (error) return toast('Changement non enregistré.');
      rendreMaintenance(next);
      toast(next ? 'Boutique en maintenance' : 'Boutique réactivée');
    });
    document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('[data-panel]').forEach((p) => p.hidden = p.dataset.panel !== b.dataset.tab);
      document.querySelectorAll('[data-tab]').forEach((t) => t.setAttribute('aria-selected', String(t === b)));
      chargerCommun();
    }));
    $('#actualiser').addEventListener('click', () => { charger(); chargerCommun(); });
  }
  await chargerCommun();
  clearInterval(timerCommun);
  timerCommun = setInterval(async () => {
    if (document.hidden || $('#vue-admin').hidden || $('#editeur').open || document.activeElement?.matches('input,textarea,select')) return;
    const { data, error } = await sb.auth.getUser();
    if (error || !data.user) return montrer('#vue-connexion');
    const role = await sb.rpc('has_role', { _user_id: data.user.id, _role: 'admin' });
    if (role.error || !role.data) return montrer('#vue-refus');
    await Promise.all([charger(), chargerCommun()]);
  }, 15000);
}