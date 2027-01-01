/* SIMULADOR DEL SENSOR DE PRESSIÓ
   La força és relativa: el llindar és un valor il·lustratiu, no mesurat.
   La placa i l'alumini comparteixen la mateixa corba (estan enganxats).
*/
const control = document.getElementById('pressio');

if (control) {
  const llindar = 70;
  const $ = id => document.getElementById(id);

  function actualitzaSensor() {
    const força = Number(control.value);
    const t = Math.min(força / llindar, 1);
    const tancat = força >= llindar;

    // Posició de la cara inferior del conductor superior.
    // Als extrems els separadors es comprimeixen; al centre la placa flexiona.
    const y = x => 105 + 20 * t + 50 * t * (1 - ((x - 300) / 210) ** 2);

    // Corba quadràtica exacta i dues cares paral·leles amb el mateix desplaçament.
    function capa(x1, x2, offsetSuperior, offsetInferior) {
      const mig = (x1 + x2) / 2;
      const puntControl = 2 * y(mig) - (y(x1) + y(x2)) / 2;
      return `M${x1} ${y(x1)-offsetSuperior} Q${mig} ${puntControl-offsetSuperior} ${x2} ${y(x2)-offsetSuperior} L${x2} ${y(x2)-offsetInferior} Q${mig} ${puntControl-offsetInferior} ${x1} ${y(x1)-offsetInferior} Z`;
    }
    $('placa').setAttribute('d', capa(80, 520, 21, 6));
    $('conductor').setAttribute('d', capa(90, 510, 6, 0));

    // Els separadors tenen la cara superior adaptada a la placa deformada.
    function separador(x1, x2) {
      const mig = (x1+x2)/2;
      const q = 2*y(mig)-(y(x1)+y(x2))/2;
      return `M${x1} ${y(x1)} Q${mig} ${q} ${x2} ${y(x2)} V175 H${x1} Z`;
    }
    $('separador1').setAttribute('d', separador(90,126));
    $('separador2').setAttribute('d', separador(474,510));
    $('cable').setAttribute('d', `M510 ${y(510)-3} H548 V71`);
    const fiFletxa = y(300) - 29;
    $('fletxa').setAttribute('d', `M300 34 V${fiFletxa} M290 ${fiFletxa - 10} L300 ${fiFletxa} L310 ${fiFletxa - 10}`);
    $('forca').setAttribute('visibility', força > 0 ? 'visible' : 'hidden');
    $('contacte').setAttribute('visibility', tancat ? 'visible' : 'hidden');

    // Actualitza l'estat de la bombeta
    $('raigs').setAttribute('visibility', tancat ? 'visible' : 'hidden');
    $('bombeta-vidre').setAttribute('fill', tancat ? '#FFE066' : '#E9EDF2');
    $('bombeta-vidre').setAttribute('stroke', tancat ? '#E09F00' : '#667F92');
    $('bombeta-filament').setAttribute('stroke', tancat ? '#B35C00' : '#667F92');
    $('estat').textContent = tancat ? 'Sensor activat' : força > 0 ? 'Sota pressió' : 'En repòs';
    $('circuit').textContent = tancat ? 'Circuit tancat' : 'Circuit obert';
    $('punt-estat').classList.toggle('closed', tancat);
    control.setAttribute('aria-valuetext', `${força} de 100, ${tancat ? 'circuit tancat' : 'circuit obert'}`);
  }

  control.addEventListener('input', actualitzaSensor);
  $('botoSensor').addEventListener('click', () => { control.value = llindar; actualitzaSensor(); });
  $('botoReset').addEventListener('click', () => { control.value = 0; actualitzaSensor(); });
  actualitzaSensor();
}