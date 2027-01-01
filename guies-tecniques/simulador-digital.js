document.querySelectorAll(".pull-card").forEach(card => {

  const tipus = card.dataset.pull;
  const boto = card.querySelector(".boto-contacte");
  const estat = card.querySelector(".estat-contacte");
  const valor = card.querySelector(".valor-digital");

  let tancat = false;

  boto.addEventListener("click", () => {

    tancat = !tancat;

    card.classList.toggle("tancat", tancat);

    estat.textContent = tancat
      ? "Contacte tancat"
      : "Contacte obert";

    boto.textContent = tancat
      ? "Obre el contacte"
      : "Tanca el contacte";

    let lectura;

    if (tipus === "up") {
      lectura = tancat ? 0 : 1;
    } else {
      lectura = tancat ? 1 : 0;
    }

    valor.textContent = "P0 = " + lectura;

  });

});