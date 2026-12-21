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

// Les fleurs : on répète un pétale tout autour du cœur, couche après couche.
// couches : [nombre de pétales, taille, décalage en degrés, nuance (0 = sombre, 2 = claire)]
const PETALES = {
  rose: {
    forme: "M0 2C-17 1-18-17-8-21-4-23.5 4-23.5 8-21 18-17 17 1 0 2Z",
    couches: [[5, 1, 0, 0], [5, 0.8, 36, 1], [4, 0.6, 12, 0], [3, 0.42, 50, 2]],
    spirale: "M-3.5 1.5C-4-3.5 3-5 4.2-1 5 2.5 0 4-1.5 1.5-2.4-.5.5-2 1.5-.3",
  },
  pivoine: {
    forme: "M0 1C-13-2-16-15-10-20L-7-18.8-3.8-22 0-19.8 3.8-22 7-18.8 10-20C16-15 13-2 0 1Z",
    couches: [[7, 1.12, 0, 1], [7, 0.88, 26, 2], [6, 0.64, 8, 1], [5, 0.42, 30, 2], [4, 0.24, 0, 1]],
  },
  marguerite: { forme: "M0 0C-3.5-6-4-17 0-20 4-17 3.5-6 0 0Z", couches: [[13, 1, 0, 1]], coeur: 5.5 },
};

function dessineCorolle(parent, espece) {
  const { forme, couches, spirale, coeur } = PETALES[espece];
  const corolle = dessine(parent, "g", { class: `corolle ${espece}` });
  for (const [nombre, taille, decalage, nuance] of couches) {
    for (let i = 0; i < nombre; i += 1) {
      const angle = decalage + (360 / nombre) * i;
      dessine(corolle, "path", { class: `petale nuance${nuance}`, d: forme, transform: `rotate(${angle.toFixed(1)}) scale(${taille})` });
    }
  }
  if (spirale) dessine(corolle, "path", { class: "spirale", d: spirale });
  if (coeur) dessine(corolle, "circle", { class: "coeur", r: coeur });
  return corolle;
}

function poseFleurSechee() {
  const cadre = document.querySelector("#fleur-sechee");
  dessine(cadre, "path", { class: "tige", d: "M62 50C70 95 58 130 74 184" });
  dessine(cadre, "path", { class: "feuille", d: "M66 112C50 104 38 92 34 74 52 78 64 92 66 112ZM65 138C78 128 92 122 104 104 88 104 70 114 65 138Z" });
  dessineCorolle(dessine(cadre, "g", { transform: "translate(60 44) rotate(-12) scale(1.8 1.7)" }), "rose");
}

// ---------- La grande roue ----------
function monteRoue() {
  const roue = document.querySelector("#roue");
  dessine(roue, "path", { class: "roue-pieds", d: "M0 0L-34 112M0 0L34 112" });
  const jante = dessine(roue, "g", { class: "roue-jante" });
  dessine(jante, "circle", { r: 70 });
  dessine(jante, "circle", { r: 60 });
  const cabines = 14;
  const rayons = Array.from({ length: cabines }, (_, i) => {
    const angle = (i / cabines) * 2 * Math.PI;
    return [Math.cos(angle) * 70, Math.sin(angle) * 70];
  });
  dessine(jante, "path", { d: rayons.map(([x, y]) => `M0 0L${x.toFixed(1)} ${y.toFixed(1)}`).join("") });
  rayons.forEach(([x, y], i) => dessine(jante, "circle", { class: `cabine cabine${i % 2}`, cx: x.toFixed(1), cy: y.toFixed(1), r: 5.5 }));
  dessine(roue, "circle", { class: "cabine cabine1", r: 6 });
}

// ---------- Le jardin ----------
const ESPECES = [
  ["rose", ["#a3142f", "#8a1029"]],
  ["pivoine", ["#f0a3bd", "#f7c6d4", "#a82a4e"]],
  ["rose", ["#a3142f", "#b51c38"]],
  ["pivoine", ["#e87fa5", "#f0a3bd"]],
  ["marguerite", ["#fffaf0"]],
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
  if (espece === "lavande") {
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
    petale.style.cssText = `top:${hasard(-10, 55)}%;width:${hasard(9, 17)}px;background:${["#a3142f", "#c8354f", "#7d0f26"][i % 3]};animation-duration:${hasard(9, 17)}s;animation-delay:${hasard(0.5, 9)}s`;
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
monteRoue();
installe();
addEventListener("resize", installe);
