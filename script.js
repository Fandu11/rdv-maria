// Le déroulé : étoiles → enveloppe → lettre → heure → billet.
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

// ---------- Les cinq étoiles ----------
// Les souvenirs arrivent dans l'ordre, quelle que soit l'étoile touchée.
const SOUVENIRS = [
  ["26 juillet", "Je venais juste regarder un tournoi de volley. Et puis tu es arrivée."],
  ["4 août", "23 h, ton arrêt de bus. On attendait, et tu t’es mise à chanter."],
  ["15 août", "Au pied de la grande roue, je t’ai dit ce que j’avais sur le cœur."],
  ["18 août", "Une passerelle au bord de la Garonne. Tu sais."],
  ["2 septembre", "Tu as dit oui."],
];
const PLACES = [[3, 30], [26, 6], [74, 6], [97, 30], [50, 97]]; // en % du carré, sur le tracé du cœur
const cielCoeur = $("#ciel-coeur");
let trouvees = 0;

function montreSouvenir([date, phrase]) {
  const jour = document.createElement("strong");
  jour.textContent = date;
  $("#souvenir-texte").replaceChildren(jour, phrase);
}

async function relieLesEtoiles() {
  await attends(1600);
  cielCoeur.classList.add("relie");
  $("#reste").textContent = "« Constellations », ta chanson.";
  $("#vers-lettre").textContent = "Il y a une lettre pour toi";
  $("#vers-lettre").className = "bouton bouton-ciel";
}

PLACES.forEach(([x, y], i) => {
  const etoile = document.createElement("button");
  etoile.type = "button";
  etoile.className = "etoile";
  etoile.style.cssText = `left:${x}%;top:${y}%;--retard:${-i * 0.7}s`;
  etoile.setAttribute("aria-label", `Étoile ${i + 1} sur 5`);
  etoile.innerHTML = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-11C.8-2.5 2.5-.8 11 0 2.5.8.8 2.5 0 11-.8 2.5-2.5.8-11 0-2.5-.8-.8-2.5 0-11z"/></svg>';
  let souvenir = null;
  etoile.addEventListener("click", () => {
    if (!souvenir) {
      souvenir = SOUVENIRS[trouvees];
      trouvees += 1;
      etoile.classList.add("trouvee");
      const reste = SOUVENIRS.length - trouvees;
      $("#reste").textContent = reste > 1 ? `Encore ${reste} étoiles` : reste ? "Encore une étoile" : "Elles y sont toutes.";
      if (!reste) relieLesEtoiles();
    }
    cielCoeur.querySelector(".active")?.classList.remove("active");
    etoile.classList.add("active");
    montreSouvenir(souvenir);
  });
  cielCoeur.append(etoile);
});

$("#vers-lettre").addEventListener("click", () => {
  va("enveloppe");
  enveloppe.focus({ preventScroll: true, focusVisible: false });
});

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
