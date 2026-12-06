/* Dossiers privés : la base vérifie les droits des deux propriétaires. */
let reparations = [];
const statutsReparation = ['Nouvelle demande', 'En cours', 'Terminée', 'Refusée'];

async function chargerReparations() {
  const { data, error } = await sb.from('repair_requests').select('*').order('created_at', { ascending: false });
  if (error) return toast('Impossible de charger les demandes de réparation.');
  reparations = data || [];
  rendreReparations();
}

function rendreReparations() {
  const filtre = $('#r-filtre').value;
  $('#liste-reparations').innerHTML = reparations.filter(r => !filtre || r.status === filtre).map(r => {
    let numero = r.whatsapp.replace(/\D/g, '');
    if (numero.length === 10) numero = '225' + numero;
    if (numero.startsWith('00')) numero = numero.slice(2);
    const message = encodeURIComponent(`Bonjour ${r.full_name}, concernant votre demande de ${r.service_type.toLowerCase()} pour ${r.console_type} chez Univers de Jeux chez Scherif.`);
    return `<article class="order-row repair-row">
      <div><strong>${esc(r.full_name)}</strong>
        <p class="muted">${esc(r.whatsapp)} · ${esc(new Date(r.created_at).toLocaleString('fr-FR'))}</p>
        <p>${esc(r.console_type)} · ${esc(r.service_type)}</p>
        <details><summary>Consulter le dossier</summary>
          <p class="order-articles">${esc(r.description)}</p>
          <p class="muted">Dossier ${esc(r.id)}</p>
          ${r.photo_path ? `<button type="button" class="mini" data-photo-repair="${esc(r.id)}">Voir la photo</button><div data-photo-result="${esc(r.id)}"></div>` : ''}
        </details>
      </div>
      <div class="repair-actions">
        <a class="mini" href="https://wa.me/${numero}?text=${message}" target="_blank" rel="noopener noreferrer">Contacter sur WhatsApp</a>
        <select class="admin-search" data-repair-status="${esc(r.id)}" aria-label="Statut de la demande de ${esc(r.full_name)}">
          ${statutsReparation.map(s => `<option${s === r.status ? ' selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
    </article>`;
  }).join('') || '<p class="empty">Aucune demande de réparation.</p>';
}

document.getElementById('r-filtre').addEventListener('change', rendreReparations);
document.getElementById('liste-reparations').addEventListener('change', async e => {
  const select = e.target;
  const id = select.dataset.repairStatus;
  if (!id || !statutsReparation.includes(select.value)) return;
  select.disabled = true;
  try {
    const { data, error } = await sb.from('repair_requests').update({ status: select.value }).eq('id', id).select('id');
    if (error || !data?.length) throw new Error('Update failed');
    toast('Statut enregistré');
  } catch { toast('Statut non enregistré. Réessaie.'); }
  finally { await chargerReparations(); }
});
document.getElementById('liste-reparations').addEventListener('click', async e => {
  const button = e.target.closest('[data-photo-repair]');
  if (!button) return;
  const dossier = reparations.find(r => r.id === button.dataset.photoRepair);
  if (!dossier?.photo_path) return;
  button.disabled = true;
  try {
    const { data, error } = await sb.storage.from('repair-photos').createSignedUrl(dossier.photo_path, 300);
    if (error || !data) throw new Error('Photo unavailable');
    const image = document.createElement('img');
    image.className = 'repair-photo'; image.alt = 'Photo jointe au dossier'; image.src = data.signedUrl;
    button.nextElementSibling.replaceChildren(image);
  } catch { toast('Photo indisponible. Réessaie.'); }
  finally { button.disabled = false; }
});