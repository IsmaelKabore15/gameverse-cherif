import { validatePhoto, validateDimensions, photoVersions } from './photo-rules.js';

const el = (id) => document.getElementById(id);
let originalFile = null, resultFile = null, originalUrl = '', resultUrl = '', chosen = 'original', existing = null;
let worker = null, timeout = null, openedFromEditor = false, importing = false;
const urls = new Set();
function blobUrl(file) { const url = URL.createObjectURL(file); urls.add(url); return url; }
function status(message) { el('studio-message').textContent = message; }
function busy(value) {
  el('studio-process').disabled = value || !originalUrl || importing;
  el('studio-file').disabled = value;
  el('studio-import').disabled = value;
  el('studio-shadow').disabled = value;
  el('studio-use').disabled = value || !(resultFile || resultUrl);
  el('studio-original').disabled = value || !originalUrl;
  el('studio-cancel').hidden = !value;
  el('studio-download').hidden = value || !resultUrl;
  el('enregistrer').disabled = value || importing;
  el('studio-add-product').disabled = value || importing || !originalUrl;
}
function preview() {
  el('studio-before').src = originalUrl;
  el('studio-after').src = resultUrl;
  el('studio-before').hidden = !originalUrl;
  el('studio-after').hidden = !resultUrl;
  el('studio-download').href = resultUrl;
  busy(false);
}
function cancel() { worker?.terminate(); worker = null; clearTimeout(timeout); busy(false); }
function reset(product) {
  cancel(); urls.forEach((url) => URL.revokeObjectURL(url)); urls.clear();
  existing = product; originalFile = null; resultFile = null;
  originalUrl = product?.original_image || product?.image || '';
  resultUrl = product?.optimized_image || '';
  chosen = product?.optimized_image && product.image === product.optimized_image ? 'optimized' : 'original';
  el('studio-file').value = ''; el('studio-filename').textContent = ''; el('studio-progress').value = 0;
  status(''); preview();
}
async function importPhoto(file) {
  if (!file || worker) return;
  importing = true; el('enregistrer').disabled = true;
  try {
    validatePhoto(file);
    const image = await createImageBitmap(file);
    try { validateDimensions(image.width, image.height); } finally { image.close(); }
    originalFile = file; resultFile = null; originalUrl = blobUrl(file); resultUrl = ''; chosen = 'original';
    el('studio-filename').textContent = `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} Mo`;
    el('apercu').src = originalUrl;
    status('Photo importée. Vous pouvez nettoyer le fond ou conserver l’originale.');
  } catch (error) {
    el('form-produit').fichier.value = '';
    status(error.message || 'Impossible d’ouvrir cette photo.');
    el('msg-produit').textContent = error.message;
  } finally { importing = false; preview(); }
}
function open(fromEditor) {
  if (el('vue-admin').hidden) return;
  openedFromEditor = fromEditor;
  if (fromEditor) el('editeur').close();
  el('studio-dialog').showModal();
}
function close() {
  cancel(); el('studio-dialog').close();
  if (openedFromEditor && !el('vue-admin').hidden) el('editeur').showModal();
}
async function payload(upload) {
  if (worker || importing) throw new Error('Attendez la fin du traitement de la photo.');
  if (!originalFile && !resultFile) {
    if (chosen === 'optimized' && resultUrl) return photoVersions(existing, originalUrl, resultUrl, true);
    if (originalUrl && existing) return photoVersions(existing, originalUrl, resultUrl, false);
    return null;
  }
  const original = originalFile ? await upload(originalFile) : originalUrl;
  const optimized = resultFile ? await upload(resultFile) : resultUrl || null;
  return photoVersions(existing, original, optimized, chosen === 'optimized');
}
el('studio-process').addEventListener('click', async () => {
  if (worker || importing || !originalUrl) return;
  if (!originalFile) {
    importing = true; busy(true);
    try {
      const response = await fetch(originalUrl);
      if (!response.ok) throw new Error('Photo originale inaccessible. Importez-la à nouveau.');
      const blob = await response.blob();
      const file = new File([blob], 'originale', {type:blob.type});
      validatePhoto(file);
      const image = await createImageBitmap(file);
      try { validateDimensions(image.width,image.height); } finally { image.close(); }
      originalFile = file;
    } catch(error) { status(error.message); importing = false; busy(false); return; }
    importing = false;
  }
  resultFile = null; resultUrl = ''; el('studio-after').hidden = true;
  chosen = 'original'; busy(true); status('Chargement du modèle local… le premier téléchargement peut être long.');
  el('studio-progress').value = 0;
  worker = new Worker('../js/photo-worker.js', { type: 'module' });
  timeout = setTimeout(() => { cancel(); status('Le traitement prend trop de temps sur cet appareil. Conservez l’originale ou réessayez sur ordinateur.'); }, 600000);
  worker.onmessage = ({ data }) => {
    if (data.progress) {
      el('studio-progress').value = data.progress.progress;
      status(({preparing:'Analyse de votre produit…',downloading:'Téléchargement du modèle local…',processing:'Suppression de l’arrière-plan…',finishing:'Préparation du fond blanc…'})[data.progress.stage]);
    } else if (data.blob) {
      resultFile = new File([data.blob], 'gameverse-studio.png', {type:'image/png'});
      resultUrl = blobUrl(resultFile); cancel(); preview(); el('studio-progress').value = 1;
      status('Votre photo est prête. Vérifiez les contours, câbles et inscriptions avant de la valider.');
    } else if (data.error) { cancel(); status('Photo non traitée : ' + data.error + ' Vous pouvez conserver l’originale.'); }
  };
  worker.onerror = () => { cancel(); status('Le moteur local n’a pas pu démarrer. Vérifiez votre connexion et réessayez sur un navigateur récent, ou conservez l’originale.'); };
  worker.postMessage({ file: originalFile, shadow: el('studio-shadow').checked });
});
el('studio-cancel').addEventListener('click', () => { cancel(); status('Traitement annulé. Photo originale conservée.'); });
el('studio-import').addEventListener('click', () => el('studio-file').click());
el('studio-file').addEventListener('change', (event) => importPhoto(event.target.files[0]));
el('studio-drop').addEventListener('dragover', (event) => { event.preventDefault(); });
el('studio-drop').addEventListener('drop', (event) => { event.preventDefault(); importPhoto(event.dataTransfer.files[0]); });
el('studio-use').addEventListener('click', () => {
  if (!resultUrl) return;
  if (!confirm('Avez-vous vérifié que les contours, câbles, boutons et inscriptions sont intacts ? En cas de doute, conservez l’originale.')) return;
  chosen = 'optimized'; el('apercu').src = resultUrl;
  status('Résultat sélectionné. Enregistrez le produit pour publier cette photo.');
  if (openedFromEditor) close();
});
el('studio-original').addEventListener('click', () => {
  chosen = 'original'; el('apercu').src = originalUrl;
  status('Photo originale sélectionnée. Enregistrez le produit pour confirmer.');
  if (openedFromEditor) close();
});
el('studio-close').addEventListener('click', close);
el('studio-dialog').addEventListener('cancel', (event) => { event.preventDefault(); close(); });
el('btn-studio').addEventListener('click', () => open(false));
el('photo-studio-open').addEventListener('click', () => open(true));
el('studio-add-product').addEventListener('click', () => {
  el('studio-dialog').close(); openedFromEditor = false;
  window.dispatchEvent(new CustomEvent('studio-add-product'));
});
window.PhotoStudio = { reset, importPhoto, payload, open, cancel };
el('studio-download').addEventListener('click', async (event) => {
  if (!resultUrl || resultUrl.startsWith('blob:')) return;
  event.preventDefault();
  try {
    const response = await fetch(resultUrl);
    if (!response.ok) throw new Error('Photo inaccessible.');
    const link = document.createElement('a');
    link.href = blobUrl(await response.blob()); link.download = 'gameverse-studio.png'; link.click();
  } catch { status('Téléchargement impossible. Réessayez avec une connexion stable.'); }
});
reset(null);