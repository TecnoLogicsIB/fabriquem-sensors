const resistenciaSensor = document.getElementById("resistencia-sensor");
const valorResistencia = document.getElementById("valor-resistencia");

const resistenciaUp = document.getElementById("resistencia-up");
const resistenciaDown = document.getElementById("resistencia-down");

const tensioUp = document.getElementById("tensio-up");
const tensioDown = document.getElementById("tensio-down");

const resetDivisor = document.getElementById("reset-divisor");

// Constants del circuit

const V = 3;    // Tensió d'alimentació (V)
const R = 12;   // Resistència fixa (kΩ)

function actualitzaDivisor() {

  // Resistència del sensor (kΩ)

  const Rs = Number(resistenciaSensor.value);

  // Càlcul de les tensions

  const Vup = V * Rs / (R + Rs);
  const Vdown = V * R / (R + Rs);

  // Actualització dels valors de resistència

  valorResistencia.textContent = Rs + " kΩ";
  resistenciaUp.textContent = Rs + " kΩ";
  resistenciaDown.textContent = Rs + " kΩ";

  // Actualització dels valors de tensió

  tensioUp.textContent =
    Vup.toFixed(2).replace(".", ",") + " V";

  tensioDown.textContent =
    Vdown.toFixed(2).replace(".", ",") + " V";

}

// Canvis en el control lliscant

resistenciaSensor.addEventListener("input", actualitzaDivisor);

// Restabliment del simulador

resetDivisor.addEventListener("click", function () {
  resistenciaSensor.value = 12;
  actualitzaDivisor();
});

// Inicialització

actualitzaDivisor();