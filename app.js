const toast = document.querySelector('.toast');
let toastTimer;
function announce(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

document.querySelector('.menu-toggle').addEventListener('click', () => {
  const nav = document.querySelector('.main-nav');
  nav.classList.toggle('open');
  document.querySelector('.menu-toggle').setAttribute('aria-expanded', nav.classList.contains('open'));
});

document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => document.querySelector('.main-nav').classList.remove('open')));
document.querySelectorAll('.match-link').forEach(button => button.addEventListener('click', () => announce(button.dataset.match)));
document.querySelectorAll('.county-item').forEach(button => button.addEventListener('click', () => announce(`${button.dataset.county} county team selected`)));
document.querySelector('.search-toggle').addEventListener('click', () => {
  const term = window.prompt('Search counties, fixtures, or results');
  if (term?.trim()) announce(`Showing matches for “${term.trim()}”`);
});
