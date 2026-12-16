// Runs before the first paint, so refreshing a Casual Wear page never flashes the light theme.
// Same rule as themeOf() in src/sections.js.
(function () {
  var first = location.pathname.split('/')[1];
  var last = null;
  try { last = localStorage.getItem('upod:section'); } catch { /* storage is blocked */ }
  document.documentElement.dataset.section = first === 'casual' || (first === 'track' && last === 'casual') ? 'casual' : 'lifestyle';
})();
