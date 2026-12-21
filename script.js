// Le déroulé : enveloppe → lettre → heure → billet (ou « non »).
const page = document.body;
const $ = (selecteur) => document.querySelector(selecteur);
const calme = matchMedia("(prefers-reduced-motion: reduce)");
const attends = (ms) => new Promise((fini) => setTimeout(fini, calme.matches ? 0 : ms));

// Affiche une seule vue et place le lecteur d'écran sur son titre.
function va(etape) {
  page.dataset.etape = etape;
  document.querySelectorAll("[data-vue]").forEach((vue) => {
    vue.hidden = vue.dataset.vue !== etape;
  });
  scrollTo(0, 0);
  $(`[data-vue="${etape}"] h1`)?.focus({ preventScroll: true });
}

// ---------- Enveloppe ----------
const enveloppe = $("#enveloppe");

enveloppe.addEventListener("click", async () => {
  if (enveloppe.classList.contains("ouverte")) return;
  enveloppe.classList.add("ouverte");
  await attends(1900);
  va("lettre");
});

// ---------- Le « Non » qui s'échappe trois fois, puis se laisse attraper ----------
const oui = $("#oui");
const non = $("#non");
const TAQUINERIES = ["Hop, raté…", "Presque !", "Bon, d’accord : il ne bouge plus."];
let fuites = 0;
let derniereFuite = 0;

function sEchappe(evenement) {
  if (fuites >= TAQUINERIES.length) return;
  const { width, height } = non.getBoundingClientRect();
  const depart = { x: non.offsetLeft, y: non.offsetTop };
  const origine = non.offsetParent.getBoundingClientRect();
  const interdit = oui.getBoundingClientRect();
  const marge = 12;

  for (let essai = 0; essai < 100; essai += 1) {
    const x = marge + Math.random() * (innerWidth - width - 2 * marge);
    const y = marge + Math.random() * (innerHeight - height - 2 * marge);
    const surOui = x < interdit.right + marge && x + width > interdit.left - marge
      && y < interdit.bottom + marge && y + height > interdit.top - marge;
    const presDuDoigt = Math.hypot(x + width / 2 - evenement.clientX, y + height / 2 - evenement.clientY) < 130;
    if (surOui || presDuDoigt) continue;
    non.style.translate = `${x - origine.left - depart.x}px ${y - origine.top - depart.y}px`;
    break;
  }
  $("#taquin").textContent = TAQUINERIES[fuites];
  fuites += 1;
  derniereFuite = performance.now();
}

// Souris : il fuit au survol. Doigt : il fuit au toucher.
non.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") sEchappe(e); });
non.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sEchappe(e); });
non.addEventListener("click", (e) => {
  // Le clic du doigt qui vient de le faire fuir ne compte pas ; au clavier (detail 0), il compte toujours.
  if (e.detail !== 0 && performance.now() - derniereFuite < 500) return;
  va("non");
});

// ---------- Le « Oui » lève le soleil ----------
oui.addEventListener("click", () => {
  page.dataset.ciel = "aube";
  bougeSoleil("aube", 3200);
  va("heure");
});

document.querySelectorAll("[data-heure]").forEach((bouton) => {
  bouton.addEventListener("click", () => {
    const { heure } = bouton.dataset;
    page.dataset.ciel = `matin${heure}`;
    bougeSoleil(heure, 2600);
    $("#heure-choisie").textContent = `${heure}\u00a0h`;
    // Sans numéro dans l'adresse, WhatsApp demande à qui envoyer le message.
    const message = `Oui, avec plaisir ! Viens me voir demain à ${heure} h 💕`;
    $("#whatsapp").href = `https://wa.me/?text=${encodeURIComponent(message)}`;
    faitVolerPetales();
    va("billet");
  });
});

$("#changer").addEventListener("click", () => {
  page.dataset.ciel = "aube";
  bougeSoleil("aube", 1600);
  va("heure");
});

$("#revenir").addEventListener("click", () => {
  non.style.translate = "";
  $("#taquin").textContent = "";
  va("lettre");
});
