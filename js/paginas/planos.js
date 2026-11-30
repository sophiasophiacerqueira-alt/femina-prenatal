/* Página Planos: apresentação dos planos para a gestante escolher. */
(function () {
  carregarDados();
  const $ = id => document.getElementById(id);
  const G = BANCO.gestantes;

  if (!G.length) {
    $('apresentacao').hidden = true;
    $('sem-gestantes').hidden = false;
    return;
  }

  const seletor = $('para-quem');
  const inicial = gestantePorId(parametro('id')) || G.find(g => !g.contrato) || G[0];
  seletor.innerHTML = G.map(g => `<option value="${g.id}"${g.id === inicial.id ? ' selected' : ''}>${seguro(g.nome)}</option>`).join('');

  function desenhar() {
    const g = gestantePorId(seletor.value);
    const atual = g && g.contrato && g.contrato.status === 'ativo' ? g.contrato.plano : null;
    $('plano-atual').textContent = !g ? '' : atual
      ? `${g.nome} está no plano ${planoPorId(atual).nome}. Escolher outro plano troca o valor das próximas mensalidades.`
      : `${g.nome} ainda não tem um contrato ativo.`;
    $('planos').innerHTML = PLANOS.map(p => cartaoPlano(p, { escolher: true, atual })).join('');
  }

  seletor.addEventListener('change', desenhar);
  $('planos').addEventListener('click', e => {
    const botao = e.target.closest('[data-escolher]');
    if (!botao) return;
    const g = gestantePorId(seletor.value);
    if (!g) return;
    const p = escolherPlano(g, botao.dataset.escolher);
    if (!p) return;
    salvarDados();
    if (!g.termo.ok) irPara(linkTermo(g), `Plano ${p.nome} escolhido. Agora falta assinar o termo.`);
    else irPara(linkGestante(g, 'contrato'), `Plano ${p.nome} confirmado para ${g.nome}`);
  });

  desenhar();
})();
