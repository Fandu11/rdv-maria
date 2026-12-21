// Dessine les étoiles et le jardin. Tout est du SVG créé par le code.
const SVG = "http://www.w3.org/2000/svg";

function dessine(parent, nom, attributs = {}) {
  const element = document.createElementNS(SVG, nom);
  for (const [cle, valeur] of Object.entries(attributs)) element.setAttribute(cle, valeur);
  parent.append(element);
  return element;
}

// Hasard « fixe » : le décor est le même à chaque visite.
function creeHasard(graine) {
  return (min = 0, max = 1) => {
    graine = (graine * 16807) % 2147483647;
    return min + (graine / 2147483647) * (max - min);
  };
}

function semeEtoiles() {
  const ciel = document.querySelector("#etoiles");
  const hasard = creeHasard(18);
  ciel.replaceChildren();
  for (let i = 0; i < 130; i += 1) {
    const etoile = dessine(ciel, "circle", {
      cx: `${hasard(0, 100)}%`,
      cy: `${hasard(0, 1) ** 1.4 * 100}%`,
      r: hasard(0.4, 1.5).toFixed(2),
      opacity: hasard(0.35, 1).toFixed(2),
    });
    if (i % 5 === 0) {
      etoile.classList.add("vive");
      etoile.style.animationDelay = `${-hasard(0, 4)}s`;
    }
  }
}

// Les fleurs : on répète un pétale tout autour du cœur.
const PETALES = {
  cosmos: { nombre: 8, coeur: 4.5, forme: "M0 0C-4-6-8.5-14-6-20.5L-3-19.5 0-22 3-19.5 6-20.5C8.5-14 4-6 0 0Z" },
  coquelicot: { nombre: 4, coeur: 4, forme: "M0 0C-17-3-19-19-8-22-3-24 3-24 8-22 19-19 17-3 0 0Z" },
  marguerite: { nombre: 13, coeur: 5.5, forme: "M0 0C-3.5-6-4-17 0-20 4-17 3.5-6 0 0Z" },
};

function dessineCorolle(parent, espece) {
  const { nombre, coeur, forme } = PETALES[espece];
  const corolle = dessine(parent, "g", { class: `corolle ${espece}` });
  for (let i = 0; i < nombre; i += 1) {
    dessine(corolle, "path", { class: "petale", d: forme, transform: `rotate(${(360 / nombre) * i})` });
  }
  dessine(corolle, "circle", { class: "coeur", r: coeur });
  return corolle;
}

function poseFleurSechee() {
  const cadre = document.querySelector("#fleur-sechee");
  dessine(cadre, "path", { class: "tige", d: "M62 50C70 95 58 130 74 184" });
  dessine(cadre, "path", { class: "feuille", d: "M66 112C50 104 38 92 34 74 52 78 64 92 66 112ZM65 138C78 128 92 122 104 104 88 104 70 114 65 138Z" });
  dessineCorolle(dessine(cadre, "g", { transform: "translate(60 44) rotate(-12) scale(1.75 1.6)" }), "cosmos");
}

// ---------- Le jardin ----------
const ESPECES = [
  ["cosmos", ["#f08db5", "#f9c6d8", "#c73b78"]],
  ["coquelicot", ["#ee4a34", "#f2694b"]],
  ["marguerite", ["#fffaf0"]],
  ["tulipe", ["#ffb052", "#f47c93"]],
  ["lavande", ["#8c78d6", "#a58ee6"]],
];

function plante(jardin, hasard, x, sol, hauteur, largeur) {
  const [espece, couleurs] = ESPECES[Math.floor(hasard(0, ESPECES.length))];
  const penche = hasard(-0.18, 0.18) * hauteur;
  const taille = hasard(0.85, 1.35) * Math.min(1.25, 0.75 + largeur / 2200);
  const groupe = dessine(jardin, "g", { class: "plante" });
  groupe.style.setProperty("--c", couleurs[Math.floor(hasard(0, couleurs.length))]);
  // Le soleil se lève à gauche : les fleurs s'ouvrent de gauche à droite.
  groupe.style.setProperty("--attente", `${(0.8 + (x / largeur) * 1.8 + hasard(0, 0.4)).toFixed(2)}s`);
  groupe.style.transformOrigin = `${x}px ${sol}px`;
  groupe.style.animationDelay = `${-hasard(0, 7).toFixed(1)}s`;

  const teteX = x + penche;
  const teteY = sol - hauteur;
  dessine(groupe, "path", { class: "tige", d: `M${x} ${sol + 8}Q${x - penche * 0.3} ${sol - hauteur * 0.55} ${teteX} ${teteY}` });
  if (espece !== "lavande") {
    for (const cote of [-1, 1]) {
      const y = sol - hauteur * hasard(0.15, 0.4);
      const l = hasard(16, 30) * taille;
      dessine(groupe, "path", { class: "feuille", d: `M${x} ${y}q${cote * l * 0.2} ${-l * 0.8} ${cote * l} ${-l}q${-cote * l * 0.1} ${l * 0.75} ${-cote * l} ${l}z` });
    }
  }

  const angle = (penche / hauteur) * 90 + hasard(-14, 14);
  const tete = dessine(groupe, "g", { transform: `translate(${teteX} ${teteY}) rotate(${angle}) scale(${taille} ${taille * 0.84})` });
  if (espece === "tulipe") {
    const corolle = dessine(tete, "g", { class: "corolle tulipe" });
    dessine(corolle, "path", { class: "petale fond", d: "M0 2C-9-6-8-22 0-29 8-22 9-6 0 2Z" });
    dessine(corolle, "path", { class: "petale", d: "M0 3C-15 3-16-14-11-27-3-21 1-9 0 3ZM0 3C15 3 16-14 11-27 3-21-1-9 0 3Z" });
  } else if (espece === "lavande") {
    const corolle = dessine(tete, "g", { class: "corolle lavande" });
    for (let i = 0; i < 8; i += 1) {
      const cote = i % 2 ? 1 : -1;
      dessine(corolle, "ellipse", { class: "petale", rx: 4.4 - i * 0.25, ry: 6.5 - i * 0.35, transform: `translate(${cote * (3.6 - i * 0.35)} ${10 - i * 6}) rotate(${cote * 24})` });
    }
  } else {
    dessineCorolle(tete, espece);
  }
}

function planteJardin() {
  const jardin = document.querySelector("#jardin");
  const largeur = innerWidth;
  const sol = Math.max(130, Math.min(300, innerHeight * 0.32));
  const hasard = creeHasard(2027);
  jardin.replaceChildren();
  jardin.setAttribute("viewBox", `0 0 ${largeur} ${sol}`);
  jardin.style.height = `${sol}px`;

  const herbe = (classe, haut) => {
    let d = "";
    for (let x = -10; x < largeur + 10; x += hasard(4, 9)) {
      const h = sol * hasard(haut * 0.5, haut);
      const p = hasard(-16, 16);
      d += `M${x.toFixed(1)} ${sol}q${(p * 0.2).toFixed(1)} ${(-h * 0.6).toFixed(1)} ${p.toFixed(1)} ${(-h).toFixed(1)}q${(6 - p * 0.3).toFixed(1)} ${(h * 0.5).toFixed(1)} ${(6 - p).toFixed(1)} ${h.toFixed(1)}z`;
    }
    dessine(jardin, "path", { class: classe, d });
  };

  herbe("herbe-loin", 0.42);
  // Plus haut sur les bords qu'au centre, pour encadrer la scène ; les grandes derrière.
  const nombre = Math.round(Math.max(15, Math.min(48, largeur / 30)));
  const places = Array.from({ length: nombre }, (_, i) => {
    const x = ((i + hasard(0.1, 0.9)) / nombre) * largeur;
    const bord = Math.abs(x / largeur - 0.5) * 2;
    return { x, h: sol * (0.26 + 0.36 * bord ** 1.5 + hasard(0, 0.2)) };
  }).sort((a, b) => b.h - a.h);
  places.forEach(({ x, h }, i) => {
    if (i === Math.floor(nombre * 0.6)) herbe("herbe-milieu", 0.3);
    plante(jardin, hasard, x, sol, h, largeur);
  });
  herbe("herbe-pres", 0.17);
}

// ---------- Le soleil suit un arc : t = 0 à l'horizon, t = 1 tout à droite ----------
const HEURES = { nuit: -0.12, aube: 0.17, 8: 0.33, 10: 0.7 };
let positionSoleil = HEURES.nuit;

function pointSurArc(t) {
  const courbe = (a, b, c) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t ** 2 * c;
  return { x: courbe(0.04, 0.28, 1) * innerWidth, y: courbe(0.84, 0.3, 0.26) * innerHeight };
}

function placeSoleil(t) {
  positionSoleil = t;
  const { x, y } = pointSurArc(t);
  document.querySelector("#soleil").style.translate = `${x}px ${y}px`;
}

function bougeSoleil(moment, duree) {
  const depart = positionSoleil;
  const arrivee = HEURES[moment];
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return placeSoleil(arrivee);
  const debut = performance.now();
  requestAnimationFrame(function avance(maintenant) {
    const p = Math.max(0, Math.min(1, (maintenant - debut) / duree));
    placeSoleil(depart + (arrivee - depart) * (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2));
    if (p < 1) requestAnimationFrame(avance);
  });
}

// L'arc en pointillés et les deux boutons d'heure sont posés sur la même courbe.
function traceArc() {
  const points = Array.from({ length: 41 }, (_, i) => pointSurArc(i / 40));
  document.querySelector("#arc path").setAttribute("d", `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`);
  document.querySelectorAll("[data-heure]").forEach((bouton) => {
    const { x, y } = pointSurArc(HEURES[bouton.dataset.heure]);
    bouton.style.left = `${x}px`;
    bouton.style.top = `${y}px`;
  });
}

// Quelques pétales portés par le vent, pour le billet final.
function faitVolerPetales() {
  const envol = document.querySelector("#envol");
  if (envol.children.length) return;
  const hasard = creeHasard(8);
  for (let i = 0; i < 14; i += 1) {
    const petale = document.createElement("i");
    petale.style.cssText = `top:${hasard(-10, 55)}%;width:${hasard(9, 17)}px;background:${["#f08db5", "#f9c6d8", "#f2694b"][i % 3]};animation-duration:${hasard(9, 17)}s;animation-delay:${hasard(0.5, 9)}s`;
    envol.append(petale);
  }
}

let largeurPlantee = 0;
function installe() {
  traceArc();
  placeSoleil(positionSoleil);
  // Sur téléphone, la barre d'adresse change la hauteur : on ne replante que si la largeur change.
  if (largeurPlantee !== innerWidth) {
    largeurPlantee = innerWidth;
    planteJardin();
  }
}

semeEtoiles();
poseFleurSechee();
installe();
addEventListener("resize", installe);
