/* Página Contratos: renovação automática, contratos pendentes e histórico de renovações. */
(function () {
  carregarDados();
  const $ = id => document.getElementById(id);

  function desenhar() {
    const G = BANCO.gestantes;
    const comContrato = G.filter(g => g.contrato).sort((a, b) => a.contrato.venc.localeCompare(b.contrato.venc));
    const semContrato = G.filter(g => !g.contrato);

    $('contratos').innerHTML = comContrato.length ? comContrato.map(g => {
      const c = g.contrato, d = diasEntre(HOJE, deISO(c.venc));
      return `<article class="cartao contrato-linha">
        <div class="cl-nome"><b>${seguro(g.nome)}</b><span>${planoPorId(c.plano).nome} · ${reais(c.valor)} por mês</span></div>
        <div class="cl-quando">${c.status === 'ativo'
          ? `<span>${c.auto ? 'Renova sozinho' : 'Vence'}</span><b>${d === 0 ? 'hoje' : 'em ' + plural(d, 'dia', 'dias')}</b><small>${dataNumerica(deISO(c.venc))}</small>`
          : `<span>Situação</span><b>${nomeDaSituacao(c)}</b>`}</div>
        <label class="chave"><input type="checkbox" data-auto="${g.id}"${c.auto ? ' checked' : ''} aria-label="Renovação automática de ${seguro(g.nome)}"><span class="alavanca"></span><span>Automático</span></label>
        <a class="botao discreto pequeno" href="${linkGestante(g, 'contrato')}">Abrir</a>
      </article>`;
    }).join('') : '<p class="vazio">Nenhum contrato ainda.</p>';

    $('sem-contrato-cartao').hidden = !semContrato.length;
    $('sem-contrato').innerHTML = semContrato.map(g => `<li>
        <span class="avatar pequeno">${iniciais(g.nome)}</span>
        <div><b>${seguro(g.nome)}</b><span class="mudo">Apresente os planos para criar o contrato.</span></div>
        <a class="botao contorno pequeno" href="${linkPlanos(g)}">Apresentar</a>
      </li>`).join('');

    $('renovacoes').innerHTML = BANCO.renovacoes.length
      ? BANCO.renovacoes.slice(0, 10).map(linhaRenovacao).join('')
      : '<li class="vazio">Nenhuma renovação ainda.</li>';
  }

  $('contratos').addEventListener('change', e => {
    const caixa = e.target;
    if (!caixa.dataset.auto) return;
    const g = gestantePorId(caixa.dataset.auto);
    if (!g || !g.contrato) return;
    g.contrato.auto = caixa.checked;
    if (caixa.checked && g.contrato.status === 'vencido') g.contrato.status = 'ativo';
    renovarContratos();
    salvarDados();
    desenhar();
    avisar(caixa.checked ? `Renovação automática ligada para ${g.nome}` : `Renovação automática desligada para ${g.nome}`);
  });

  desenhar();
})();
