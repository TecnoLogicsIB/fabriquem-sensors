// SIMULADOR DEL SENSOR D'INCLINACIÓ: BOLA EN UN TUB

(function () {

  function iniciaSimulador() {
    var simulador = document.getElementById("sim-inclinacio-tub");
    if (!simulador) return;

    // Control de l'angle
    var angle = document.getElementById("tub-angle");
    var valor = document.getElementById("tub-valor");
    var reinicia = document.getElementById("tub-reinicia");

    // Elements del dibuix
    var tub = document.getElementById("tub-gir");
    var bola = document.getElementById("tub-bola");
    var contacte = document.getElementById("tub-contacte");

    // Indicadors de l'estat del circuit
    var estat = document.getElementById("tub-estat");
    var circuit = document.getElementById("tub-circuit");
    var punt = document.getElementById("tub-punt");

    // La bola comença a l'extrem esquerre del tub.
    var contacteTancat = false;

    function actualitza() {
      var inclinacio = Number(angle.value);

      // Girem el tub i els seus contactes.
      tub.setAttribute("transform", "rotate(" + inclinacio + " 300 170)");

      // Mostrem l'angle respecte de l'horitzontal.
      valor.textContent =
        (inclinacio > 0 ? "+" : inclinacio < 0 ? "−" : "") +
        Math.abs(inclinacio) + "°";

      // La bola sempre va cap a l'extrem més baix.
      // Si el tub està horitzontal, conserva la darrera posició.
      if (inclinacio > 0) {
        contacteTancat = true;
      } else if (inclinacio < 0) {
        contacteTancat = false;
      }

      // Modifiquem la posició de la bola.
      bola.setAttribute("cx", contacteTancat ? "408" : "177");

      // Actualitzem l'estat del circuit.
      contacte.setAttribute("display", contacteTancat ? "inline" : "none");
      estat.textContent = contacteTancat
        ? "Sensor activat"
        : "Sensor desactivat";
      circuit.textContent = contacteTancat
        ? "Circuit tancat"
        : "Circuit obert";

      if (contacteTancat) {
        punt.classList.add("closed");
      } else {
        punt.classList.remove("closed");
      }
    }

    // El control respon mentre arrosseguem el lliscador.
    angle.addEventListener("input", actualitza);
    angle.addEventListener("change", actualitza);

    // Recuperem la posició inicial.
    reinicia.addEventListener("click", function () {
      angle.value = "-15";
      contacteTancat = false;
      actualitza();
    });

    actualitza();
  }

  // Implementació compatible amb la càrrega diferida i normal del fitxer.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciaSimulador);
  } else {
    iniciaSimulador();
  }

})();
