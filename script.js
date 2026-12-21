// Le déroulé : enveloppe → lettre → heure → billet.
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

// ---------- Le « Non » qui s'échappe toujours ----------
const oui = $("#oui");
const non = $("#non");
const TAQUINERIES = ["Hop, raté…", "Presque !"];
// Puis, tant qu'elle reste sur la lettre : [secondes depuis le premier essai, message].
const PATIENCE = [
  [4, "Tu n’y arriveras pas, tu sais…"],
  [10, "Toujours pas ! Il est trop rapide."],
  [17, "Même toute la nuit, tu ne l’auras pas."],
  [25, "Vraiment : impossible à cliquer 😄"],
  [34, "Le « Oui », lui, ne bouge pas…"],
];
let messageDuTemps = false;

function lanceMessages() {
  PATIENCE.forEach(([secondes, message]) => {
    setTimeout(() => {
      messageDuTemps = true;
      $("#taquin").textContent = message;
    }, secondes * 1000);
  });
}
let fuites = 0;

function sEchappe(evenement) {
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
  if (fuites === 0) lanceMessages();
  if (!messageDuTemps) $("#taquin").textContent = TAQUINERIES[Math.min(fuites, TAQUINERIES.length - 1)];
  fuites += 1;
}

// Souris : il fuit au survol. Doigt : au toucher. Clavier (detail 0) : à la touche Entrée.
non.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") sEchappe(e); });
non.addEventListener("pointerdown", sEchappe);
non.addEventListener("click", (e) => { if (e.detail === 0) sEchappe(e); });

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
