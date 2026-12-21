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

semeEtoiles();
