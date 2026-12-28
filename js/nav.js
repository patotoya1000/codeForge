// Right-side navigation drawer. A modal dialog gives focus trapping, Escape and focus return.
const menu = document.querySelector('#menu'), drawer = document.querySelector('#navdrawer');
menu.addEventListener('click', () => {
  const tools = document.querySelector('#tools[aria-expanded=true]');
  tools?.click();
  drawer.showModal();
});
// A link, the close button or the backdrop closes it.
drawer.addEventListener('click', e => { if (e.target === drawer || e.target.closest('a, button')) drawer.close(); });
