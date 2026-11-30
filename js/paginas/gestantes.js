/* Página Gestantes: lista com busca e filtros. */
(function () {
  carregarDados();
  const busca = document.getElementById('busca');
  const lista = document.getElementById('lista');
  const contagem = document.getElementById('contagem');
  const botoes = document.querySelectorAll('[data-filtro]');
  let filtro = 'todas';

  function passaNoFiltro(g) {
    if (filtro === 'todas') return true;
    if (filtro === 'pendencias') return !g.termo.ok || !g.contrato || g.contrato.status === 'vencido';
    return String(trimestre(idadeGestacional(g).semanas)) === filtro;
  }

  function desenhar() {
    const termo = semAcento(busca.value.trim());
    const encontradas = BANCO.gestantes
      .filter(g => semAcento(g.nome).includes(termo) && passaNoFiltro(g))
      .sort((a, b) => idadeGestacional(b).dias - idadeGestacional(a).dias);
    const total = BANCO.gestantes.length;
    contagem.textContent = encontradas.length === total
      ? `${plural(total, 'gestante', 'gestantes')} em acompanhamento`
      : `${encontradas.length} de ${total} gestantes`;
    lista.innerHTML = encontradas.length
      ? encontradas.map(cartaoGestante).join('')
      : `<p class="vazio">${total ? 'Nenhuma gestante encontrada com essa busca.' : 'Nenhuma gestante cadastrada ainda.'}</p>`;
  }

  busca.addEventListener('input', desenhar);
  botoes.forEach(b => b.addEventListener('click', () => {
    filtro = b.dataset.filtro;
    botoes.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    desenhar();
  }));
  desenhar();
})();
