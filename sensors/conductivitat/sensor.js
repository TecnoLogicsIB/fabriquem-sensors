const concentracio = document.getElementById("concentracio");
const grup = document.getElementById("particules");
const conductivitat = document.getElementById("conductivitat");
const resistencia = document.getElementById("resistencia");
const barraConductivitat = document.getElementById("barra-conductivitat");
const barraResistencia = document.getElementById("barra-resistencia");
const botoReset = document.getElementById("botoReset");
const botoAnimacio = document.getElementById("botoAnimacio");
const opcions = document.querySelectorAll('input[name="substancia"]');
const llegendaIons = document.querySelectorAll(".llegenda-ions");
const llegendaSucre = document.getElementById("llegenda-sucre");
const movimentReduit = window.matchMedia("(prefers-reduced-motion: reduce)");

const svgNS = "http://www.w3.org/2000/svg";
const limitEsquerre = 141;
const limitDret = 359;
let particules = [];
let enMoviment = !movimentReduit.matches;
let fotograma = null;
let tempsAnterior = null;

function elementSVG(nom, atributs) {
  const element = document.createElementNS(svgNS, nom);
  for (const [clau, valor] of Object.entries(atributs)) {
    element.setAttribute(clau, valor);
  }
  return element;
}

function dibuixaParticula(x, y, carrega, index) {
  const element = elementSVG("g", {});
  const color = carrega > 0 ? "#E8A15B" :
                carrega < 0 ? "#69A58C" : "#FFFFFF";

  element.appendChild(elementSVG("circle", {
    cx: 0, cy: 0, r: carrega === 0 ? 6.5 : 8,
    fill: color,
    stroke: carrega === 0 ? "#76889A" : "none",
    "stroke-width": 1.4
  }));

  if (carrega !== 0) {
    const signe = elementSVG("text", {
      x: 0, y: 4, "text-anchor": "middle", "font-size": 13,
      "font-weight": "bold", fill: "#FFFFFF"
    });
    signe.textContent = carrega > 0 ? "+" : "−";
    element.appendChild(signe);
  }

  grup.appendChild(element);
  const particula = { element, x, y, carrega, index };
  particules.push(particula);
  situa(particula, 0);
}

function situa(p, temps) {
  // Moviment desordenat local, limitat per mantenir la sonda llegible.
  const y = p.y + Math.sin(temps * 1.6 + p.index * 1.7) * 1.8;
  p.element.setAttribute("transform", "translate(" + p.x + " " + y + ")");
}

function actualitza() {
  const ambSal = document.querySelector('input[name="substancia"]:checked').value === "sal";
  const valor = Number(concentracio.value);

  grup.replaceChildren();
  particules = [];

  // Posicions alternades; els ions no es representen agrupats en parelles.
  // El model conserva el mateix nombre de càrregues positives i negatives.
  const quantitat = Math.round(valor * 0.14);
  const total = ambSal ? quantitat * 2 : quantitat;
  for (let i = 0; i < total; i++) {
    const posicio = (i * 13 + 5) % 35;
    const x = 151 + (posicio % 7) * 31 + Math.sin(i * 2.4) * 3;
    const y = 124 + Math.floor(posicio / 7) * 27 + Math.cos(i * 1.5) * 3;
    const carrega = ambSal ? (i % 2 === 0 ? 1 : -1) : 0;
    dibuixaParticula(x, y, carrega, i);
  }

  llegendaIons.forEach(llegenda => llegenda.hidden = !ambSal);
  llegendaSucre.hidden = ambSal;

  // Indicadors qualitatius: no són lectures ni magnituds calibrades.
  const nivell = ambSal ? valor : 0;
  let c, r;
  if (nivell <= 5) {
    c = "Molt baixa"; r = "Molt elevada";
  } else if (nivell <= 30) {
    c = "Baixa"; r = "Elevada";
  } else if (nivell <= 60) {
    c = "Moderada"; r = "Moderada";
  } else if (nivell <= 85) {
    c = "Elevada"; r = "Baixa";
  } else {
    c = "Molt elevada"; r = "Molt baixa";
  }
  conductivitat.textContent = c;
  resistencia.textContent = r;
  barraConductivitat.style.width = (5 + nivell * 0.9) + "%";
  barraResistencia.style.width = (95 - nivell * 0.9) + "%";
}

function anima(ms) {
  if (!enMoviment) {
    fotograma = null;
    return;
  }
  const dt = tempsAnterior === null ? 0 : Math.min((ms - tempsAnterior) / 1000, 0.06);
  tempsAnterior = ms;
  for (const p of particules) {
    // L'elèctrode positiu és a l'esquerra i el negatiu, a la dreta.
    // Les càrregues positives es desplacen cap a la dreta i les negatives cap a l'esquerra.
    if (p.carrega !== 0) {
      p.x += p.carrega * (16 + (p.index % 3) * 3) * dt;
      // Recirculació gràfica per mostrar de manera contínua el sentit del moviment.
      if (p.x > limitDret) p.x -= limitDret - limitEsquerre;
      if (p.x < limitEsquerre) p.x += limitDret - limitEsquerre;
    } else {
      // Les molècules neutres es mouen sense deriva elèctrica.
      p.x += Math.sin(ms / 1000 * 1.3 + p.index * 1.7) * dt * 2;
      p.x = Math.max(limitEsquerre, Math.min(limitDret, p.x));
    }
    situa(p, ms / 1000);
  }
  fotograma = requestAnimationFrame(anima);
}

function canviaMoviment(actiu) {
  enMoviment = actiu;
  botoAnimacio.textContent = actiu ? "Pausa el moviment" : "Reprèn el moviment";
  if (fotograma !== null) cancelAnimationFrame(fotograma);
  fotograma = null;
  tempsAnterior = null;
  if (actiu) fotograma = requestAnimationFrame(anima);
}

concentracio.addEventListener("input", actualitza);
opcions.forEach(opcio => opcio.addEventListener("change", actualitza));

botoAnimacio.addEventListener("click", () => canviaMoviment(!enMoviment));

botoReset.addEventListener("click", () => {
  document.querySelector('input[name="substancia"][value="sal"]').checked = true;
  concentracio.value = 40;
  actualitza();
  canviaMoviment(!movimentReduit.matches);
});

movimentReduit.addEventListener("change", event => canviaMoviment(!event.matches));

actualitza();
canviaMoviment(enMoviment);
