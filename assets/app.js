(function () {
  var url = window.BROKIT_LINE_URL;
  document.querySelectorAll('[data-line]').forEach(function (a) {
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
    else { a.addEventListener('click', function (e) { e.preventDefault(); }); }
  });
})();
