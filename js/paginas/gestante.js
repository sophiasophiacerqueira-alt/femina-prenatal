/* Página da gestante (gestante.html?id=...): a caderneta completa. */
(function () {
  carregarDados();
  const $ = id => document.getElementById(id);
  const g = gestantePorId(parametro('id'));

  if (!g) {
    $('pagina-gestante').hidden = true;
    $('nao-encontrada').hidden = false;
    $('trilha-nome').textContent = 'Não encontrada';
    return;
  }

  /* ---------- Cabeçalho: nome, situação e idade gestacional ---------- */
  function desenharCabecalho() {
    document.title = `${g.nome} · Femina Pré-natal`;
    $('trilha-nome').textContent = g.nome;
    const ig = idadeGestacional(g), dpp = dataProvavelParto(g), faltam = diasEntre(HOJE, dpp), c = g.contrato;
    const marcada = consultaMarcada(g);
    const textoConsulta = marcada ? ` · consulta ${marcada.data === hojeISO ? 'hoje' : 'em ' + dataCurta(deISO(marcada.data))} às ${marcada.hora}` : '';
    $('cabecalho').innerHTML = `
      <div class="cg-info">
        <h1>${seguro(g.nome)}</h1>
        <p class="mudo">${g.idade ? g.idade + ' anos · ' : ''}${c ? 'Plano ' + planoPorId(c.plano).nome : 'Plano a definir'}${textoConsulta}</p>
        <div class="etiquetas">${etiquetaTermo(g)}${etiquetaContrato(c)}</div>
        <div class="acoes">
          <a class="botao" href="#historico" data-ir-formulario>Registrar consulta</a>
          ${!c || c.status !== 'ativo' ? `<a class="botao contorno" href="${linkPlanos(g)}">Apresentar planos</a>` : ''}
          ${!g.termo.ok ? `<a class="botao contorno" href="${linkTermo(g)}">Formalizar termo</a>` : ''}
        </div>
      </div>
      <div class="resumo-ig">
        <div><strong class="grande">${ig.semanas}<small> sem</small> ${ig.resto}<small> d</small></strong><span class="tri-nome">${trimestre(ig.semanas)}º trimestre</span></div>
        <div class="dpp-bloco"><span class="mudo pequeno">Data provável do parto</span><b>${dataPorExtenso(dpp)}</b><span class="nota-caneta">${faltam > 0 ? 'faltam ' + plural(faltam, 'dia', 'dias') : faltam === 0 ? 'é hoje' : 'passou ' + plural(-faltam, 'dia', 'dias')}</span></div>
        ${barraGestacao(g)}
      </div>`;
  }

  /* ---------- Pré-natal: sinais da última consulta, próxima consulta e exames ---------- */
  function desenharPreNatal() {
    const u = ultimaConsulta(g), ig = idadeGestacional(g), sugerida = proximaConsultaSugerida(g), marcada = consultaMarcada(g);
    const vitais = [
      ['Peso', u && u.peso !== '' ? mostrarNumero(u.peso) + ' kg' : '—'],
      ['Pressão', u && u.pa ? u.pa : '—'],
      ['Altura uterina', u && u.au !== '' ? mostrarNumero(u.au) + ' cm' : '—'],
      ['BCF', u && u.bcf !== '' ? u.bcf + ' bpm' : '—']
    ];
    const quando = d => (paraISO(d) === hojeISO ? 'Hoje' : primeiraMaiuscula(diaDaSemana(d)));
    $('pre-natal-conteudo').innerHTML = `
      <dl class="vitais">${vitais.map(([k, v]) => `<div><dt>${k}</dt><dd>${seguro(v)}</dd></div>`).join('')}</dl>
      <p class="mudo pequeno" style="margin-top:8px">${u ? `Última consulta em ${dataNumerica(deISO(u.data))}, com ${idadeGestacional(g, deISO(u.data)).semanas} semanas.` : 'Nenhuma consulta registrada ainda.'}</p>
      <div class="proxima">
        <span>${marcada ? 'Consulta marcada' : 'Próxima consulta sugerida'}</span>
        <b>${marcada ? `${quando(deISO(marcada.data))} às ${marcada.hora}` : quando(sugerida)}</b>
        <small>${marcada ? `${seguro(marcada.motivo)}. Pelo ritmo, a sugestão seria ${dataCurta(sugerida)}. ` : ''}Ritmo ${ritmoDasConsultas(ig.semanas)}.</small>
        <div class="acoes">
          <a class="botao pequeno" href="#historico" data-ir-formulario>Registrar consulta</a>
          <a class="botao contorno pequeno" href="#dados" data-ir-agenda>${marcada ? 'Remarcar' : 'Marcar consulta'}</a>
        </div>
      </div>
      <h3>Exames do pré-natal</h3>
      <p class="mudo pequeno" style="margin-bottom:8px">Rotina de referência; a equipe ajusta para cada gestante.</p>
      ${EXAMES.map(([titulo, lista]) => `<fieldset class="exames"><legend>${titulo}</legend>${lista.map(([id, nome]) => `<label><input type="checkbox" data-exame="${id}"${g.exames[id] ? ' checked' : ''}><span>${nome}</span></label>`).join('')}</fieldset>`).join('')}
      <label>Observações da equipe<textarea id="observacoes" rows="3">${seguro(g.obs)}</textarea></label>`;
  }

  /* ---------- Contrato e mensalidades ---------- */
  function desenharContrato() {
    const c = g.contrato;
    if (!c) {
      $('contrato-conteudo').innerHTML = `<p>${seguro(g.nome)} ainda não tem contrato. Apresente os planos e, na escolha, o contrato é criado já com renovação automática.</p>
        <div class="acoes" style="margin-top:14px"><a class="botao" href="${linkPlanos(g)}">Apresentar planos</a></div>`;
      return;
    }
    const lista = g.mensalidades.map((m, i) => ({ m, i })).reverse();
    $('contrato-conteudo').innerHTML = `
      <div class="dados-contrato">
        <div class="linha-dados"><div><span>Plano</span><b>${planoPorId(c.plano).nome}</b></div><div class="direita"><span>Mensalidade</span><b>${reais(c.valor)}</b></div></div>
        <div class="linha-dados"><div><span>Início</span><b>${dataNumerica(deISO(c.inicio))}</b></div><div class="direita"><span>${c.status === 'ativo' ? (c.auto ? 'Próxima renovação' : 'Vencimento') : 'Situação'}</span><b>${c.status === 'ativo' ? dataNumerica(deISO(c.venc)) : nomeDaSituacao(c)}</b></div></div>
        <label class="chave"><input type="checkbox" id="renovacao-automatica"${c.auto ? ' checked' : ''}><span class="alavanca"></span><span>Renovação automática<small>Renova todo mês até o fim do puerpério, em ${dataNumerica(fimDoPuerperio(g))}.</small></span></label>
        <div class="acoes"><a class="botao discreto pequeno" href="${linkPlanos(g)}">${c.status === 'ativo' ? 'Trocar de plano' : 'Novo contrato'}</a></div>
      </div>
      ${lista.length ? `<h3>Mensalidades</h3><ul class="mensalidades">${lista.map(({ m, i }) => `<li>
          <span>Vence ${dataNumerica(deISO(m.venc))}</span><b>${reais(m.valor)}</b>
          ${m.pago
            ? `<span class="celula-acoes"><span class="etiqueta ok">Pago</span><button type="button" class="link" data-pagar="${i}">Desfazer</button></span>`
            : `<button type="button" class="botao contorno pequeno" data-pagar="${i}">Marcar como pago</button>`}
        </li>`).join('')}</ul>` : ''}`;
  }

  /* ---------- Termo de consentimento ---------- */
  function desenharTermo() {
    $('termo-conteudo').innerHTML = g.termo.ok
      ? `<p class="mudo pequeno">Formalizado em ${dataNumerica(deISO(g.termo.em))} às ${g.termo.hora}</p>
         <div class="assinatura-salva">${assinaturaHTML(g)}</div>
         <a class="botao contorno pequeno" href="${linkTermo(g)}">Ver termo assinado</a>`
      : `<p>O termo de consentimento ainda não foi assinado.</p>
         <div class="acoes" style="margin-top:14px"><a class="botao" href="${linkTermo(g)}">Formalizar termo</a></div>`;
  }

  /* ---------- Histórico de consultas e formulário ---------- */
  function desenharHistorico() {
    const linhas = g.consultas.map((c, i) => ({ c, i })).reverse();
    const tabela = linhas.length
      ? `<div class="tabela-rolagem"><table class="empilhada">
          <thead><tr><th>Data</th><th>IG</th><th class="num">Peso</th><th class="num">PA</th><th class="num">AU</th><th class="num">BCF</th><th>Notas</th><th><span class="sr">Ações</span></th></tr></thead>
          <tbody>${linhas.map(({ c, i }) => `<tr>
            <td data-rotulo="Data" class="nw">${dataNumerica(deISO(c.data))}</td>
            <td data-rotulo="IG" class="nw">${textoIG(g, deISO(c.data))}</td>
            <td data-rotulo="Peso (kg)" class="num">${mostrarNumero(c.peso)}</td>
            <td data-rotulo="PA (mmHg)" class="num">${seguro(c.pa || '—')}</td>
            <td data-rotulo="AU (cm)" class="num">${mostrarNumero(c.au)}</td>
            <td data-rotulo="BCF (bpm)" class="num">${mostrarNumero(c.bcf)}</td>
            <td data-rotulo="Notas">${seguro(c.nota)}</td>
            <td data-rotulo=""><button type="button" class="link" data-remover="${i}">Remover</button></td>
          </tr>`).join('')}</tbody></table></div>
        <p class="mudo pequeno" style="margin-top:6px">Peso em kg, pressão em mmHg, altura uterina em cm e BCF em batimentos por minuto.</p>`
      : '<p class="vazio">Nenhuma consulta ainda. A primeira aparece aqui assim que for salva.</p>';
    $('historico-conteudo').innerHTML = `${tabela}
      <h3>Registrar consulta</h3>
      <form class="formulario" id="form-consulta" novalidate>
        <div class="campos">
          <label>Data<input id="c-data" name="data" type="date" value="${hojeISO}" min="${g.dum}" max="${hojeISO}"></label>
          <label>Peso (kg)<input id="c-peso" name="peso" inputmode="decimal" placeholder="64,5"></label>
          <label>Pressão (mmHg)<input id="c-pa" name="pa" placeholder="110/70"></label>
          <label>Altura uterina (cm)<input id="c-au" name="au" inputmode="decimal"></label>
          <label>BCF (bpm)<input id="c-bcf" name="bcf" inputmode="numeric"></label>
        </div>
        <label>Observações<textarea id="c-nota" name="nota" rows="2"></textarea></label>
        <div class="acoes"><button class="botao" type="submit">Salvar no histórico</button></div>
      </form>`;
  }

  /* ---------- Dados da gestante: editar, marcar consulta e excluir ---------- */
  function desenharDados() {
    const a = consultaMarcada(g) || {};
    $('dados-conteudo').innerHTML = `
      <form class="formulario" id="form-dados" novalidate>
        <label>Nome completo<input id="d-nome" name="nome" value="${seguro(g.nome)}" autocomplete="off"></label>
        <div class="campos">
          <label>Idade<input id="d-idade" name="idade" type="number" min="10" max="60" inputmode="numeric" value="${g.idade || ''}"></label>
          <label>Última menstruação (DUM)<input id="d-dum" name="dum" type="date" value="${g.dum}" min="${paraISO(somarDias(HOJE, -294))}" max="${hojeISO}"></label>
        </div>
        <fieldset class="grupo"><legend>Consulta marcada</legend>
          <div class="campos">
            <label>Data<input id="d-ag-data" name="agData" type="date" value="${a.data || ''}" min="${hojeISO}"></label>
            <label>Hora<input id="d-ag-hora" name="agHora" type="time" value="${a.hora || ''}"></label>
            <label>Motivo<input id="d-ag-motivo" name="agMotivo" value="${seguro(a.motivo || '')}" placeholder="Consulta de rotina"></label>
          </div>
        </fieldset>
        <div class="acoes"><button class="botao" type="submit">Salvar alterações</button></div>
      </form>
      <div class="zona-perigo">
        <p class="mudo pequeno" style="margin-bottom:10px">Excluir apaga a caderneta, o contrato, as mensalidades e o termo desta gestante.</p>
        <button type="button" class="botao perigo" id="excluir">Excluir gestante</button>
      </div>`;
  }

  function desenharTudo() {
    desenharCabecalho();
    desenharPreNatal();
    desenharContrato();
    desenharTermo();
    desenharHistorico();
    desenharDados();
  }

  /* ---------- Ações ---------- */
  function registrarConsulta(form) {
    const f = new FormData(form);
    const data = String(f.get('data') || hojeISO);
    if (data < g.dum) return avisar('A data da consulta é anterior à DUM.');
    if (data > hojeISO) return avisar('A data da consulta ainda não chegou.');
    const consulta = {
      data,
      peso: lerNumero(f.get('peso')),
      pa: String(f.get('pa') || '').trim().replace(/\s*[xX×]\s*/, '/'),
      au: lerNumero(f.get('au')),
      bcf: lerNumero(f.get('bcf')),
      nota: String(f.get('nota') || '').trim()
    };
    if (consulta.peso === '' && !consulta.pa && consulta.au === '' && consulta.bcf === '' && !consulta.nota) return avisar('Preencha pelo menos um campo da consulta.');
    if (consulta.peso !== '' && (consulta.peso < 30 || consulta.peso > 250)) return avisar('Confira o peso.');
    if (consulta.pa && !/^\d{2,3}\/\d{2,3}$/.test(consulta.pa)) return avisar('Escreva a pressão assim: 110/70.');
    if (consulta.au !== '' && (consulta.au < 5 || consulta.au > 50)) return avisar('Confira a altura uterina.');
    if (consulta.bcf !== '' && (consulta.bcf < 60 || consulta.bcf > 220)) return avisar('Confira o BCF.');
    g.consultas.push(consulta);
    g.consultas.sort((a, b) => a.data.localeCompare(b.data));
    salvarDados();
    desenharTudo();
    avisar('Consulta salva no histórico');
  }

  function salvarDadosDaGestante(form) {
    const r = lerFormularioGestante(form, g.consultas);
    if (r.erro) {
      avisar(r.erro);
      if (form.elements[r.campo]) form.elements[r.campo].focus();
      return;
    }
    g.nome = r.nome;
    g.idade = r.idade;
    g.dum = r.dum;
    g.agenda = r.agenda;
    renovarContratos();
    salvarDados();
    desenharTudo();
    avisar('Dados salvos');
  }

  const pagina = $('pagina-gestante');
  pagina.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.exame) {
      g.exames[t.dataset.exame] = t.checked;
      salvarDados();
      avisar(t.checked ? 'Exame marcado como feito' : 'Exame desmarcado');
    } else if (t.id === 'observacoes') {
      g.obs = t.value.trim();
      salvarDados();
      avisar('Observações salvas');
    } else if (t.id === 'renovacao-automatica') {
      g.contrato.auto = t.checked;
      if (t.checked && g.contrato.status === 'vencido') g.contrato.status = 'ativo';
      renovarContratos();
      salvarDados();
      desenharCabecalho();
      desenharContrato();
      avisar(t.checked ? 'Renovação automática ligada' : 'Renovação automática desligada');
    }
  });

  pagina.addEventListener('click', e => {
    const alvo = e.target.closest('a, button');
    if (!alvo) return;
    if (alvo.hasAttribute('data-ir-formulario')) { setTimeout(() => $('c-peso') && $('c-peso').focus({ preventScroll: true }), 400); return; }
    if (alvo.hasAttribute('data-ir-agenda')) { setTimeout(() => $('d-ag-data') && $('d-ag-data').focus({ preventScroll: true }), 400); return; }
    if (alvo.dataset.pagar !== undefined) {
      const m = g.mensalidades[Number(alvo.dataset.pagar)];
      if (!m) return;
      m.pago = !m.pago;
      salvarDados();
      desenharContrato();
      avisar(m.pago ? 'Mensalidade marcada como paga' : 'Pagamento desfeito');
      return;
    }
    if (alvo.dataset.remover !== undefined) {
      pedirConfirmacao(alvo, 'Confirmar', () => {
        g.consultas.splice(Number(alvo.dataset.remover), 1);
        salvarDados();
        desenharTudo();
        avisar('Consulta removida');
      });
      return;
    }
    if (alvo.id === 'excluir') {
      pedirConfirmacao(alvo, 'Toque de novo para excluir', () => {
        BANCO.gestantes = BANCO.gestantes.filter(x => x.id !== g.id);
        BANCO.renovacoes = BANCO.renovacoes.filter(r => r.id !== g.id);
        salvarDados();
        irPara('gestantes.html', `${g.nome} foi excluída`);
      });
    }
  });

  pagina.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'form-consulta') registrarConsulta(e.target);
    if (e.target.id === 'form-dados') salvarDadosDaGestante(e.target);
  });

  desenharTudo();
  // Se o endereço aponta para uma seção (ex.: #contrato), rola até ela depois de desenhar.
  if (location.hash) {
    const secao = document.getElementById(location.hash.slice(1));
    if (secao) setTimeout(() => secao.scrollIntoView(), 0);
  }
})();
