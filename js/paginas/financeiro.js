/* Página Financeiro: resumo do mês, planos e mensalidades. */
(function () {
  carregarDados();
  const $ = id => document.getElementById(id);
  const mes = HOJE.getMonth(), ano = HOJE.getFullYear();
  const botoes = document.querySelectorAll('[data-filtro]');
  let filtro = ['todas', 'abertas', 'pagas'].includes(parametro('filtro')) ? parametro('filtro') : 'todas';

  $('fin-sub').textContent = `Planos, mensalidades e o que entra em ${formatar(HOJE, { month: 'long' })}.`;
  $('planos').innerHTML = PLANOS.map(p => cartaoPlano(p)).join('');

  function desenharResumo() {
    const todas = BANCO.gestantes.flatMap(g => g.mensalidades);
    const doMes = todas.filter(m => { const d = deISO(m.venc); return d.getMonth() === mes && d.getFullYear() === ano; });
    const soma = lista => lista.reduce((t, m) => t + m.valor, 0);
    $('resumo-fin').innerHTML = `
      <div class="principal"><dt>Previsto no mês</dt><dd>${reais(soma(doMes))}</dd></div>
      <div><dt>Recebido no mês</dt><dd>${reais(soma(doMes.filter(m => m.pago)))}</dd></div>
      <div><dt>Em aberto</dt><dd>${reais(soma(todas.filter(m => !m.pago)))}</dd></div>`;
  }

  function desenharTabela() {
    botoes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filtro === filtro)));
    const linhas = BANCO.gestantes
      .flatMap(g => g.mensalidades.map((m, i) => ({ g, m, i })))
      .filter(o => filtro === 'todas' || (filtro === 'abertas' ? !o.m.pago : o.m.pago))
      .sort((a, b) => (a.m.pago - b.m.pago) || b.m.venc.localeCompare(a.m.venc));
    if (!linhas.length) {
      $('mensalidades').innerHTML = `<p class="vazio">${filtro === 'abertas' ? 'Nenhuma mensalidade em aberto.' : filtro === 'pagas' ? 'Nenhuma mensalidade paga ainda.' : 'Nenhuma mensalidade ainda.'}</p>`;
      return;
    }
    $('mensalidades').innerHTML = `<div class="tabela-rolagem"><table class="empilhada">
      <thead><tr><th>Gestante</th><th>Plano</th><th>Vencimento</th><th class="num">Valor</th><th>Situação</th></tr></thead>
      <tbody>${linhas.map(({ g, m, i }) => `<tr>
        <td data-rotulo="Gestante"><a href="${linkGestante(g, 'contrato')}">${seguro(g.nome)}</a></td>
        <td data-rotulo="Plano">${g.contrato ? planoPorId(g.contrato.plano).nome : '—'}</td>
        <td data-rotulo="Vencimento" class="nw">${dataNumerica(deISO(m.venc))}</td>
        <td data-rotulo="Valor" class="num">${reais(m.valor)}</td>
        <td data-rotulo="Situação">${m.pago
          ? `<span class="celula-acoes"><span class="etiqueta ok">Pago</span><button type="button" class="link" data-gestante="${g.id}" data-indice="${i}">Desfazer</button></span>`
          : `<button type="button" class="botao contorno pequeno" data-gestante="${g.id}" data-indice="${i}">Marcar como pago</button>`}</td>
      </tr>`).join('')}</tbody></table></div>`;
  }

  botoes.forEach(b => b.addEventListener('click', () => { filtro = b.dataset.filtro; desenharTabela(); }));
  $('mensalidades').addEventListener('click', e => {
    const botao = e.target.closest('[data-gestante]');
    if (!botao) return;
    const g = gestantePorId(botao.dataset.gestante);
    const m = g && g.mensalidades[Number(botao.dataset.indice)];
    if (!m) return;
    m.pago = !m.pago;
    salvarDados();
    desenharResumo();
    desenharTabela();
    avisar(m.pago ? `Mensalidade de ${g.nome} marcada como paga` : 'Pagamento desfeito');
  });

  desenharResumo();
  desenharTabela();
})();
