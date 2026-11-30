/* tema.js
   Escolhe o tema (claro ou escuro) antes de a página aparecer, para não piscar.
   Usa a escolha salva no navegador; se ainda não houver, segue o tema do aparelho. */
(function () {
  var tema = null;
  try { tema = localStorage.getItem('femina-tema'); } catch (e) { tema = null; }
  if (tema !== 'claro' && tema !== 'escuro') {
    tema = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }
  document.documentElement.setAttribute('data-tema', tema);
})();
