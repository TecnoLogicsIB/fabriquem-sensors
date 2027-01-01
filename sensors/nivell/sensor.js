const nivell = document.getElementById("nivell");
const valorNivell = document.getElementById("valorNivell");

const aigues = document.querySelectorAll(".aigua");

const flotadorB = document.getElementById("flotadorB");
const flotadorC = document.getElementById("flotadorC");
const bracC = document.getElementById("bracC");

const contacteFixC = document.getElementById("contacteFixC");
const contacteMobilC = document.getElementById("contacteMobilC");
const cableC = document.getElementById("cableC");

const colorActiu = "#FF4F04";
const colorInactiu = "#C5CDD3";
const colorContacte = "#81909A";


function actualitza() {

  const valor = Number(nivell.value);

  valorNivell.textContent = valor + " %";

  // Calculem l'altura de l'aigua
  const altura = valor * 1.1;
  const superficie = 160 - altura;


  // ACTUALITZEM L'AIGUA DELS TRES RECIPIENTS

  aigues.forEach(aigua => {

    aigua.setAttribute("y", superficie);
    aigua.setAttribute("height", altura);

  });


  // MODEL A: ELÈCTRODES

  const llindars = [20, 50, 80];

  let nivellsDetectats = 0;

  llindars.forEach((llindar, i) => {

    const actiu = valor >= llindar;

    const indicador =
      document.getElementById("indicador" + (i + 1));

    indicador.setAttribute(
      "fill",
      actiu ? colorActiu : colorInactiu
    );

    if (actiu) {
      nivellsDetectats++;
    }

  });

  document.getElementById("resultatA").textContent =
    nivellsDetectats + " / 3";


  // MODEL B: FLOTADOR VERTICAL

  const posicioB = Math.min(137, superficie - 18);

  flotadorB.setAttribute(
    "transform",
    "translate(0," + posicioB + ")"
  );

  // Activació al 70 %

  const actiuB = valor >= 70;

  document.getElementById("indicadorB").setAttribute(
    "fill",
    actiuB ? colorActiu : colorInactiu
  );

  document.getElementById("resultatB").textContent =
    actiuB ? "Activat" : "En repòs";


  // MODEL C: FLOTADOR ARTICULAT

  // Coordenades de l'eix de gir

  const eixX = 43;
  const eixY = 95;

  // Longitud dels dos braços de la palanca

  const longitudBrac = 90;
  const longitudContacte = 24;

  // Posició del flotador
  // El contacte fix limita el moviment del braç

  const yLliure = superficie - 3;
  const y = Math.min(151, yLliure);

  const x = eixX + Math.sqrt(
    longitudBrac ** 2 - (y - eixY) ** 2
  );

  // Posició de l'extrem oposat de la palanca

  const contacteX = eixX -
    (x - eixX) * longitudContacte / longitudBrac;

  const contacteY = eixY -
    (y - eixY) * longitudContacte / longitudBrac;


  // Actualitzem la posició del braç

  bracC.setAttribute("x1", contacteX);
  bracC.setAttribute("y1", contacteY);
  bracC.setAttribute("x2", x);
  bracC.setAttribute("y2", y);


  // Actualitzem la posició del flotador

  flotadorC.setAttribute("cx", x);
  flotadorC.setAttribute("cy", y);


  // Actualitzem el contacte mòbil

  contacteMobilC.setAttribute("cx", contacteX);
  contacteMobilC.setAttribute("cy", contacteY);


  // Actualitzem el cable del contacte mòbil

  cableC.setAttribute(
    "d",
    `M${contacteX} ${contacteY} L43 95 L29 78 V22`
  );


  // Activació quan la palanca arriba al topall

  const actiuC = yLliure <= 69;


  // Color del contacte fix

  contacteFixC.setAttribute(
    "fill",
    actiuC ? colorActiu : colorContacte
  );


  // Color del contacte mòbil

  contacteMobilC.setAttribute(
    "fill",
    actiuC ? colorActiu : colorContacte
  );


  // Color de l'indicador

  document.getElementById("indicadorC").setAttribute(
    "fill",
    actiuC ? colorActiu : colorInactiu
  );


  // Resultat de la detecció

  document.getElementById("resultatC").textContent =
    actiuC ? "Activat" : "En repòs";

}


// Actualitzem en moure el control

nivell.addEventListener("input", actualitza);


// Estat inicial

actualitza();