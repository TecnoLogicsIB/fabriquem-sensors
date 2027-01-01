// SIMULADOR DEL SENSOR TÀCTIL: MODES RESISTIU I CAPACITIU

(function () {

  function iniciaSimulador() {
    var sim = document.getElementById("sim-tactil");
    if (!sim) return;

    function el(id) {
      return document.getElementById(id);
    }

    var distancia = el("tactil-distancia");
    var superficie = el("tactil-superficie");
    var material = el("tactil-material");
    var gruix = el("tactil-gruix");
    var reinicia = el("tactil-reinicia");
    var mode = sim.dataset.mode || "capacitiu";
    var botonsMode = sim.querySelectorAll(".tactil-mode");

    var electrode = el("tactil-electrode");
    var cable = el("tactil-cable");
    var recobriment = el("tactil-recobriment");
    var dit = el("tactil-dit");
    var camp = el("tactil-camp");
    var liniesCamp = camp.querySelectorAll("path");
    var dibuixCapacitiu = el("tactil-capacitiu-dibuix");
    var dibuixResistiu = el("tactil-resistiu-dibuix");
    var pont = el("tactil-pont");
    var respostaCapacitiu = el("tactil-resposta-capacitiu");
    var respostaResistiu = el("tactil-resposta-resistiu");
    var circuit = el("tactil-circuit");
    var motiu = el("tactil-motiu");
    var esquema = el("tactil-esquema");

    var cota = el("tactil-cota");
    var cotaLinia = el("tactil-cota-linia");
    var guiaDit = el("tactil-guia-dit");
    var guiaSuperficie = el("tactil-guia-superficie");
    var cotaText = el("tactil-cota-text");
    var contacte = el("tactil-contacte");

    var barra = el("tactil-barra");
    var mesurador = sim.querySelector(".tactil-mesurador");
    var estat = el("tactil-estat");
    var punt = el("tactil-punt");
    var estatCaixa = estat.closest(".contact-state");

    // Factors dielèctrics merament il·lustratius:
    // no són dades mesurades ni valors de calibratge de la micro:bit.
    var materials = {
      cap:     { factor: 1,   color: "#FFFFFF", vora: "#FFFFFF" },
      paper:   { factor: 2.5, color: "#F2E3C9", vora: "#B79D78" },
      cartro:  { factor: 1.8, color: "#CBAA79", vora: "#98794F" },
      plastic: { factor: 2.8, color: "#CAE4EB", vora: "#7CA7B5" },
      feltre:  { factor: 1.4, color: "#D9C6DE", vora: "#AA83B4" },
      eva:     { factor: 1.7, color: "#A6CEC0", vora: "#649B88" }
    };

    // Escala interna del model, sense unitats físiques.
    var llindarSimulat = 28;
    var format = new Intl.NumberFormat("ca-ES", {
      maximumFractionDigits: 1
    });

    function limita(x, min, max) {
      return Math.max(min, Math.min(max, x));
    }

    function actualitza() {
      var d = Number(distancia.value);
      var area = Number(superficie.value);
      var senseRecobriment = material.value === "cap";
      var t = senseRecobriment ? 0 : Number(gruix.value);
      var mat = materials[material.value];
      var esResistiu = mode === "resistiu";

      // El canvi de mode conserva tots els valors per facilitar la comparació.
      sim.dataset.mode = mode;
      botonsMode.forEach(function (boto) {
        boto.setAttribute("aria-pressed", String(boto.dataset.mode === mode));
      });
      dibuixCapacitiu.setAttribute("display", esResistiu ? "none" : "inline");
      dibuixResistiu.setAttribute("display", esResistiu ? "inline" : "none");
      camp.setAttribute("display", esResistiu ? "none" : "inline");
      respostaCapacitiu.hidden = esResistiu;
      respostaResistiu.hidden = !esResistiu;
      el("tactil-llegenda-capacitiu").hidden = esResistiu;
      el("tactil-llegenda-resistiu").hidden = !esResistiu;
      esquema.setAttribute("aria-label", esResistiu
        ? "Dos elèctrodes connectats a P0 i GND. Un dit pot tocar-los simultàniament."
        : "Un elèctrode i un dit que s'apropa a través d'un recobriment aïllant.");

      el("tactil-distancia-valor").textContent =
        d === 0 ? "0 mm" : format.format(d) + " mm";
      el("tactil-superficie-valor").textContent =
        format.format(area) + " cm²";
      el("tactil-gruix-valor").textContent = format.format(t) + " mm";
      superficie.setAttribute("aria-valuetext",
        area + " centímetres quadrats");
      distancia.setAttribute("aria-valuetext",
        d === 0 ? "Contacte, zero mil·límetres" : d + " mil·límetres");
      // La superfície i el gruix no determinen la detecció en aquest model
      // resistiu idealitzat. Es mantenen els valors per tornar al capacitiu.
      superficie.disabled = esResistiu;
      gruix.disabled = esResistiu || senseRecobriment;
      el("tactil-control-superficie").classList.toggle("tactil-inactiu", superficie.disabled);
      el("tactil-control-gruix").classList.toggle("tactil-inactiu", gruix.disabled);

      // Amplada visual proporcional a l'arrel quadrada de la superfície.
      var centre = 244;
      var amplada = Math.sqrt(area) * 29;
      var x = centre - amplada / 2;
      electrode.setAttribute("x", x);
      electrode.setAttribute("width", amplada);

      // El cable acompanya l'elèctrode quan en canvia la mida.
      // L'elèctrode s'estén fins a una única connexió.
      cable.setAttribute("d",
        "M" + x + " 263.5 H35 Q25 263.5 25 273.5 V291");

      // Escala visual més compacta; no modifica el model de sensibilitat.
      var yElectrode = 260;
      var gruixVisual = t === 0 ? 0 : 4 + t * 3;
      var ySuperficie = yElectrode - gruixVisual;
      var yDit = ySuperficie - d * 2.2;

      recobriment.setAttribute("y", ySuperficie);
      recobriment.setAttribute("height", gruixVisual);
      recobriment.setAttribute("fill", mat.color);
      recobriment.setAttribute("stroke", mat.vora);
      recobriment.setAttribute("display", senseRecobriment ? "none" : "inline");
      el("tactil-llegenda-material").textContent = senseRecobriment ? "Sense recobriment" : "Recobriment";
      el("tactil-color-material").style.background = senseRecobriment ? "transparent" : mat.color;
      el("tactil-color-material").style.borderStyle = senseRecobriment ? "dashed" : "solid";

      dit.setAttribute("transform", "translate(" + centre + " " + yDit + ")");

      // Model qualitatiu de l'acoblament:
      // creix amb la superfície i disminueix amb la separació efectiva.
      // La mida efectiva queda saturada per la mida finita del dit.
      var factorArea = 0.28 + 0.72 * (1 - Math.exp(-area / 25));
      var separacioEfectiva = 2.5 + d + t / mat.factor;
      var variacio = limita(100 * factorArea * 2.5 / separacioEfectiva, 0, 100);
      // El dit idealitzat és prou ample per tocar els dos elèctrodes resistius.
      // Només tanca el circuit si no hi ha espai ni recobriment aïllant.
      var actiu = esResistiu
        ? (d === 0 && senseRecobriment)
        : variacio >= llindarSimulat;
      pont.setAttribute("display", esResistiu && actiu ? "inline" : "none");
      circuit.textContent = actiu ? "Tancat" : "Obert";
      circuit.classList.toggle("tactil-circuit-tancat", actiu);
      motiu.textContent = actiu
        ? "El dit estableix el contacte elèctric entre els dos elèctrodes."
        : (senseRecobriment
          ? "El dit no toca els dos elèctrodes."
          : "El recobriment aïllant impedeix el contacte elèctric.");
      el("tactil-nota").textContent = esResistiu
        ? "Model qualitatiu amb dos elèctrodes accessibles. Les variables de superfície i gruix només s’ajusten en mode capacitiu."
        : "Model qualitatiu, no calibrat. El dibuix no és a escala i el llindar de detecció és il·lustratiu.";

      // Esquema visual del camp: no és un càlcul de línies de camp.
      liniesCamp.forEach(function (linia, i) {
        var fraccio = (i - 3) / 3;
        var origenX = centre + fraccio * amplada * 0.44;
        var finalX = centre + fraccio * 22;
        var finalY = yDit - 5 - Math.abs(fraccio) * 7;
        var corbaX = centre + fraccio * (amplada * 0.44 + 12);
        var migY = (yElectrode + finalY) / 2;
        linia.setAttribute("d",
          "M" + origenX + " " + yElectrode +
          " Q" + corbaX + " " + migY + " " + finalX + " " + finalY);
        linia.style.opacity = String(limita(0.12 + variacio / 110, 0.14, 0.88));
      });

      // Cota visible quan hi ha un espai entre la mà i el recobriment.
      guiaDit.setAttribute("y1", yDit);
      guiaDit.setAttribute("y2", yDit);
      guiaSuperficie.setAttribute("y1", ySuperficie);
      guiaSuperficie.setAttribute("y2", ySuperficie);
      cotaLinia.setAttribute("y1", yDit);
      cotaLinia.setAttribute("y2", ySuperficie);
      cota.setAttribute("display", d > 0 ? "inline" : "none");

      cotaLinia.setAttribute("display", d > 5 ? "inline" : "none");
      cotaText.setAttribute("y", d > 7 ? (yDit + ySuperficie) / 2 + 4 : yDit - 7);
      cotaText.textContent = d === 0 ? "Contacte" : format.format(d) + " mm";
      contacte.setAttribute("cx", centre);
      contacte.setAttribute("cy", ySuperficie);
      contacte.setAttribute("display", d === 0 && !(esResistiu && actiu) ? "inline" : "none");
      contacte.setAttribute("fill", actiu ? "#237B4B" : "#7B8794");

      // Indicadors. La barra no mostra capacitances mesurades.
      var intensitat = variacio >= 60 ? "Alta" : variacio >= llindarSimulat ? "Mitjana" : "Baixa";
      barra.style.width = variacio.toFixed(1) + "%";
      mesurador.classList.toggle("actiu", actiu);
      mesurador.setAttribute("aria-valuenow", Math.round(variacio));
      mesurador.setAttribute("aria-valuetext", intensitat);
      el("tactil-intensitat").textContent = intensitat;
      estat.textContent = actiu ? "Sensor activat" : "Sensor desactivat";
      punt.classList.toggle("closed", actiu);
      estatCaixa.classList.toggle("actiu", actiu);
    }

    [distancia, superficie, gruix].forEach(function (control) {
      control.addEventListener("input", actualitza);
    });

    material.addEventListener("change", actualitza);
    botonsMode.forEach(function (boto) {
      boto.addEventListener("click", function () {
        mode = boto.dataset.mode;
        actualitza();
      });
    });

    reinicia.addEventListener("click", function () {
      distancia.value = "6";
      superficie.value = "25";
      material.value = "paper";
      gruix.value = "1";
      actualitza();
    });

    actualitza();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciaSimulador);
  } else {
    iniciaSimulador();
  }

})();
