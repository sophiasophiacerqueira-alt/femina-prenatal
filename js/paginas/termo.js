/* Página Termo (termo.html?id=...): leitura, autorizações e assinatura na tela. */
(function () {
  carregarDados();
  const $ = id => document.getElementById(id);
  const g = gestantePorId(parametro('id'));

  if (!g) {
    $('conteudo-termo').hidden = true;
    $('nao-encontrada').hidden = false;
    $('trilha-nome').textContent = 'Não encontrada';
    return;
  }

  document.title = `Termo de ${g.nome} · Femina Pré-natal`;
  $('trilha-nome').textContent = g.nome;
  $('texto-termo').innerHTML = textoDoTermo(g);

  /* Termo já assinado: só mostra. */
  if (g.termo.ok) {
    $('titulo-termo').textContent = 'Termo formalizado';
    $('sub-termo').textContent = `${g.nome} assinou em ${dataNumerica(deISO(g.termo.em))} às ${g.termo.hora}.`;
    $('area-assinatura').innerHTML = `<div class="assinatura-salva">${assinaturaHTML(g)}</div>
      <div class="acoes"><a class="botao contorno" href="${linkGestante(g, 'termo')}">Voltar para a caderneta</a></div>`;
    return;
  }

  /* Termo pendente: autorizações + área de assinatura. */
  $('sub-termo').textContent = `${g.nome} lê o termo, marca as duas autorizações e assina na área pontilhada.`;
  $('area-assinatura').innerHTML = `
    <label class="confirmacao"><input type="checkbox" id="ciente"><span>Li o termo e tirei minhas dúvidas com a equipe.</span></label>
    <label class="confirmacao"><input type="checkbox" id="autorizo"><span>Autorizo o uso dos meus dados de saúde neste acompanhamento.</span></label>
    <div class="area-assinar">
      <canvas id="assinatura" aria-label="Área para assinar com o dedo, a caneta ou o mouse"></canvas>
      <span class="assine-aqui">assine aqui</span><span class="linha-base"></span>
    </div>
    <p class="mudo pequeno" style="margin-top:6px">Assinatura de ${seguro(g.nome)} · ${dataNumerica(HOJE)}</p>
    <div class="acoes" style="justify-content:flex-end;margin-top:12px">
      <button type="button" class="botao discreto" id="limpar">Limpar assinatura</button>
      <button type="button" class="botao" id="formalizar" disabled>Formalizar termo</button>
    </div>`;

  const tela = $('assinatura'), pincel = tela.getContext('2d');
  let assinou = false, desenhando = false, ultimo = null, largura = 0;

  function conferir() {
    $('formalizar').disabled = !(assinou && $('ciente').checked && $('autorizo').checked);
  }
  function prepararTela() {
    const r = tela.getBoundingClientRect(), escala = window.devicePixelRatio || 1;
    largura = r.width;
    tela.width = Math.round(r.width * escala);
    tela.height = Math.round(r.height * escala);
    pincel.setTransform(escala, 0, 0, escala, 0, 0);
    pincel.lineWidth = 2.4;
    pincel.lineCap = 'round';
    pincel.lineJoin = 'round';
    pincel.strokeStyle = '#1E3A9E';
    assinou = false;
    conferir();
  }
  const ponto = e => { const r = tela.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  tela.addEventListener('pointerdown', e => {
    desenhando = true;
    try { tela.setPointerCapture(e.pointerId); } catch (erro) { /* ignora */ }
    ultimo = ponto(e);
    e.preventDefault();
  });
  tela.addEventListener('pointermove', e => {
    if (!desenhando) return;
    const p = ponto(e);
    pincel.beginPath();
    pincel.moveTo(ultimo.x, ultimo.y);
    pincel.lineTo(p.x, p.y);
    pincel.stroke();
    ultimo = p;
    if (!assinou) { assinou = true; conferir(); }
  });
  ['pointerup', 'pointercancel'].forEach(tipo => tela.addEventListener(tipo, () => { desenhando = false; }));
  $('ciente').addEventListener('change', conferir);
  $('autorizo').addEventListener('change', conferir);
  $('limpar').addEventListener('click', prepararTela);
  // Se a largura da tela mudar (ex.: girar o celular), a área é refeita.
  window.addEventListener('resize', () => {
    if (Math.abs(tela.getBoundingClientRect().width - largura) > 1) {
      const jaTinhaAssinado = assinou;
      prepararTela();
      if (jaTinhaAssinado) avisar('A tela mudou de tamanho. Assine de novo, por favor.');
    }
  });

  $('formalizar').addEventListener('click', () => {
    if (!assinou) return;
    const agora = new Date();
    g.termo = { ok: true, em: hojeISO, hora: `${doisDigitos(agora.getHours())}:${doisDigitos(agora.getMinutes())}`, assinatura: tela.toDataURL('image/png') };
    salvarDados();
    irPara(linkGestante(g, 'termo'), 'Termo formalizado');
  });

  prepararTela();
})();
