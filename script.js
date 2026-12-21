// Le déroulé : enveloppe → lettre → heure → billet.
const page = document.body;
const $ = (selecteur) => document.querySelector(selecteur);
const calme = matchMedia("(prefers-reduced-motion: reduce)");
const attends = (ms) => new Promise((fini) => setTimeout(fini, calme.matches ? 0 : ms));

const enveloppe = $("#enveloppe");

enveloppe.addEventListener("click", async () => {
  if (enveloppe.classList.contains("ouverte")) return;
  enveloppe.classList.add("ouverte");
  await attends(1900);
});
