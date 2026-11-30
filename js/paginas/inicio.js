/* Página Início (index.html): o painel do dia. */
(function () {
  carregarDados();
  const $ = id => document.getElementById(id);
  const G = BANCO.gestantes;

  /* Saudação e data */
  const hora = new Date().getHours();
  $('saudacao').textContent = `${hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'}, equipe Femina`;
  $('data-hoje').textContent = primeiraMaiuscula(diaDaSemana(HOJE));

  /* Números do dia */
  const agenda = G.filter(temConsultaHoje).sort((a, b) => a.agenda.hora.localeCompare(b.agenda.hora));
  const renovamLogo = G.filter(g => g.contrato && g.contrato.status === 'ativo' && diasEntre(HOJE, deISO(g.contrato.venc)) <= 7);
  const emAberto = G.flatMap(g => g.mensalidades.filter(m => !m.pago));
  const totalEmAberto = emAberto.reduce((t, m) => t + m.valor, 0);
  $('numeros').innerHTML = [
    ['Consultas hoje', agenda.length],
    ['Termos a formalizar', G.filter(g => !g.termo.ok).length],
    ['Renovam em 7 dias', renovamLogo.length],
    ['Em aberto', reaisInteiros(totalEmAberto)]
  ].map(([rotulo, valor]) => `<div><dt>${rotulo}</dt><dd>${valor}</dd></div>`).join('');

  /* Linha da gestação, desenhada como uma fita métrica de 0 a 42 semanas */
  $('linha-resumo').textContent = G.length
    ? `${plural(G.length, 'gestante', 'gestantes')} por semana de gestação. Toque nas iniciais para abrir a caderneta.`
    : 'Nenhuma gestante cadastrada ainda.';
  $('fita').innerHTML = desenharFita(G);

  /* Agenda de hoje */
  $('agenda').innerHTML = agenda.length
    ? agenda.map(g => `<li><a class="linha-agenda" href="${linkGestante(g)}">
        <time>${g.agenda.hora}</time>
        <span><b>${seguro(g.nome)}</b><small>${seguro(g.agenda.motivo || 'Consulta')} · <span class="nw">${textoIG(g)}</span></small></span>
        ${foiAtendidaHoje(g) ? '<span class="etiqueta ok">Atendida</span>' : `<span class="seta">${ICONES.seta}</span>`}
      </a></li>`).join('')
    : '<li class="vazio">Nenhuma consulta marcada para hoje.</li>';

  /* Próximos partos */
  const partos = G.map(g => ({ g, d: diasEntre(HOJE, dataProvavelParto(g)) }))
    .filter(o => o.d >= -14).sort((a, b) => a.d - b.d).slice(0, 3);
  $('partos').innerHTML = partos.length
    ? partos.map(({ g, d }) => `<li><time>${dataCurta(dataProvavelParto(g))}</time><span><b>${seguro(g.nome)}</b> · ${d > 0 ? 'em ' + plural(d, 'dia', 'dias') : d === 0 ? 'DPP hoje' : 'passou da DPP'}${g.contrato && g.contrato.plano === 'parto' ? ' · disponibilidade obstétrica' : ''}</span></li>`).join('')
    : '<li class="vazio">Nenhum parto previsto.</li>';

  /* Pendências */
  const itens = [];
  G.forEach(g => {
    const c = g.contrato;
    if (!c) itens.push([g, 'Apresentar os planos de pré-natal', linkPlanos(g), 'Apresentar', 'contorno']);
    if (!g.termo.ok) itens.push([g, 'Termo de consentimento a formalizar', linkTermo(g), 'Formalizar', 'contorno']);
    if (c && c.status === 'ativo') {
      const d = diasEntre(HOJE, deISO(c.venc));
      if (d <= 7) itens.push([g, c.auto ? `Contrato renova sozinho em ${plural(d, 'dia', 'dias')}` : `Contrato vence em ${plural(d, 'dia', 'dias')}, renovação manual`, linkGestante(g, 'contrato'), 'Ver', 'discreto']);
    }
    if (c && c.status === 'vencido') itens.push([g, 'Contrato vencido', linkGestante(g, 'contrato'), 'Ver', 'discreto']);
  });
  let pendencias = itens.map(([g, texto, endereco, rotulo, estilo]) => `<li>
      <span class="avatar pequeno">${iniciais(g.nome)}</span>
      <div><b>${seguro(g.nome)}</b><span class="mudo">${texto}</span></div>
      <a class="botao ${estilo} pequeno" href="${endereco}">${rotulo}</a>
    </li>`).join('');
  if (emAberto.length) {
    pendencias += `<li><span class="avatar pequeno">R$</span><div><b>${plural(emAberto.length, 'mensalidade', 'mensalidades')} em aberto</b><span class="mudo">${reais(totalEmAberto)} no total</span></div><a class="botao discreto pequeno" href="financeiro.html?filtro=abertas">Ver</a></li>`;
  }
  $('pendencias').innerHTML = pendencias || '<li class="vazio">Tudo em dia.</li>';

  /* Renovações automáticas */
  $('renovacoes').innerHTML = BANCO.renovacoes.length
    ? BANCO.renovacoes.slice(0, 3).map(linhaRenovacao).join('')
    : '<li class="vazio">Nenhuma renovação ainda.</li>';

  function desenharFita(lista) {
    const ALTURA = 48;
    const pos = s => (s / 42 * 100).toFixed(2) + '%';
    const pinos = lista.map(g => ({ g, s: Math.min(42, Math.max(0, idadeGestacional(g).dias / 7)) })).sort((a, b) => a.s - b.s);
    // Gestantes muito próximas na linha sobem um degrau para não se sobrepor.
    const fileiras = [];
    pinos.forEach(p => {
      let f = 0;
      while (fileiras[f] !== undefined && p.s - fileiras[f] < 6) f++;
      fileiras[f] = p.s;
      p.f = f;
    });
    const n = Math.max(1, fileiras.length);
    let riscos = '', numeros = '';
    for (let s = 0; s < 42; s++) {
      riscos += `<i class="${s === 40 ? 'dpp' : s % 4 === 0 ? 'forte' : ''}" style="left:${pos(s)}"></i>`;
      if (s % 4 === 0 && s < 40) numeros += `<span class="${s % 8 ? 'so-computador' : ''}" style="left:${pos(s)}${s === 0 ? ';transform:none' : ''}">${s}</span>`;
    }
    numeros += `<span class="dpp so-computador" style="left:${pos(40)}">40</span><span class="dpp so-celular" style="left:${pos(40)}">DPP</span>`;
    return `<div class="fita" style="padding-top:${n * ALTURA}px">
      ${pinos.map(p => `<a class="pino" href="${linkGestante(p.g)}" style="left:${Math.max(4, Math.min(96, p.s / 42 * 100)).toFixed(2)}%;top:${(n - 1 - p.f) * ALTURA}px" title="${seguro(p.g.nome)} · ${textoIG(p.g)}" aria-label="${seguro(p.g.nome)}, ${textoIG(p.g)}"><span>${iniciais(p.g.nome)}</span><i style="height:${ALTURA - 40 + p.f * ALTURA}px"></i></a>`).join('')}
      <div class="faixa">
        <div class="trimestres"><span class="t1">1º tri<em>mestre</em></span><span class="t2">2º tri<em>mestre</em></span><span class="t3">3º tri<em>mestre</em></span></div>
        <span class="marco" style="left:${pos(40)}"></span>
        <span class="dpp-texto" style="right:calc(${(2 / 42 * 100).toFixed(2)}% + 8px)">DPP</span>
        <div class="regua" aria-hidden="true">${riscos}</div>
      </div>
      <div class="semanas" aria-hidden="true">${numeros}</div>
    </div>`;
  }
})();
