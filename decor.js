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

semeEtoiles();
poseFleurSechee();
