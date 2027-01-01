/* Ressalta l'apartat de l'índex que s'està consultant. */

const links = [...document.querySelectorAll('.sidebar nav a[href^="#"]')];

const sections = links
  .map(a => document.getElementById(a.getAttribute('href').slice(1)))
  .filter(Boolean);

function actualitzaIndex() {
  if (sections.length === 0) return;

  let actual = null;

  for (const section of sections) {
    if (section.getBoundingClientRect().top <= 130) {
      actual = section;
    }
  }

  links.forEach(a => {
    a.classList.toggle('active', actual !== null && a.getAttribute('href') === '#' + actual.id);});
}

window.addEventListener('scroll', actualitzaIndex, { passive: true });

actualitzaIndex();