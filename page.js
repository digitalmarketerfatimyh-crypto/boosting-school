/* menu button on the inner pages */
(() => {
  const burger = document.getElementById('burger'), links = document.getElementById('links');
  const set = open => { links.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => set(!links.classList.contains('open')));
})();
