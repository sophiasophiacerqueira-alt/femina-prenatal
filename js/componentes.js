/* =============================================================
   componentes.js
   Pedaços de HTML usados em mais de uma página: links, barra da
   gestação, etiquetas, cartões de gestante e de plano, e o termo.
   ============================================================= */

const icone = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONES = {
  seta: icone('<path d="M9 6l6 6-6 6"/>'),
  mais: icone('<path d="M12 5v14M5 12h14"/>')
};

/* ---------- Links entre as páginas ---------- */
const linkGestante = (g, secao) => `gestante.html?id=${encodeURIComponent(g.id)}${secao ? '#' + secao : ''}`;
const linkTermo = g => `termo.html?id=${encodeURIComponent(g.id)}`;
const linkPlanos = g => (g ? `planos.html?id=${encodeURIComponent(g.id)}` : 'planos.html');

/* ---------- Barra da gestação (0 a 42 semanas) ---------- */
function barraGestacao(g) {
  const pos = Math.min(100, Math.max(0, idadeGestacional(g).dias / 294 * 100)).toFixed(1);
  return `<span class="barra" aria-hidden="true"><i style="left:${pos}%"></i><b style="left:${pos}%"></b></span>`;
}

/* ---------- Etiquetas de situação ---------- */
const etiquetaTermo = g => (g.termo.ok ? '<span class="etiqueta ok">Termo formalizado</span>' : '<span class="etiqueta caneta">Termo pendente</span>');
function etiquetaContrato(c) {
  if (!c) return '<span class="etiqueta caneta">Sem contrato</span>';
  if (c.status === 'vencido') return '<span class="etiqueta alerta">Contrato vencido</span>';
  if (c.status !== 'ativo') return `<span class="etiqueta">Contrato ${nomeDaSituacao(c).toLowerCase()}</span>`;
  return c.auto ? '<span class="etiqueta ok">Renovação automática</span>' : '<span class="etiqueta">Renovação manual</span>';
}

/* ---------- Cartão de uma gestante (lista de gestantes) ---------- */
function cartaoGestante(g) {
  const ig = idadeGestacional(g), c = g.contrato;
  return `<a class="ficha" href="${linkGestante(g)}">
    <span class="avatar">${iniciais(g.nome)}</span>
    <span class="ficha-nome"><b>${seguro(g.nome)}</b><small>${g.idade ? g.idade + ' anos · ' : ''}${c ? planoPorId(c.plano).nome : 'Plano a definir'}</small></span>
    <span class="ficha-ig"><strong>${ig.semanas}s ${ig.resto}d</strong><small>DPP ${dataNumerica(dataProvavelParto(g))}</small></span>
    ${barraGestacao(g)}
    <span class="etiquetas">${etiquetaTermo(g)}${etiquetaContrato(c)}</span>
  </a>`;
}

/* ---------- Cartão de plano ---------- */
function cartaoPlano(p, opcoes = {}) {
  const atual = opcoes.atual === p.id;
  const botao = opcoes.escolher
    ? `<button type="button" class="botao${p.id === 'comp' ? '' : ' contorno'}" data-escolher="${p.id}">${atual ? 'Manter' : 'Escolher'} ${p.nome}</button>`
    : '';
  return `<article class="plano${p.id === 'comp' ? ' destaque' : ''}">
    <h3>${p.nome}</h3>
    <p class="preco">${reaisInteiros(p.valor)}<small> por mês</small></p>
    <ul>${p.itens.map(i => `<li>${i}</li>`).join('')}</ul>
    ${atual ? '<span class="etiqueta ok">Plano atual</span>' : ''}
    ${botao}
  </article>`;
}

/* ---------- Renovações registradas ---------- */
const linhaRenovacao = r => `<li><time>${quandoFoi(deISO(r.em))}</time><span><b>${seguro(nomeDaGestante(r.id))}</b> · contrato ${seguro(r.texto)}</span></li>`;

/* ---------- Termo de consentimento ---------- */
function textoDoTermo(g) {
  const nome = g ? `<b>${seguro(g.nome)}</b>` : 'a gestante abaixo assinada';
  const plano = g && g.contrato ? planoPorId(g.contrato.plano).nome : 'contratado';
  const data = g && g.termo.ok ? deISO(g.termo.em) : HOJE;
  return `<div class="texto-termo">
    <h3>Termo de Consentimento Livre e Esclarecido</h3>
    <p class="mudo pequeno" style="margin-top:4px">Acompanhamento pré-natal · Femina Caraguá</p>
    <p>Eu, ${nome}, declaro que fui informada pela equipe Femina Caraguá sobre o acompanhamento pré-natal do plano ${plano}: a frequência das consultas, os exames de rotina de cada trimestre e os sinais de alerta que pedem atendimento de urgência.</p>
    <p>Entendo que as condutas podem mudar conforme a evolução da gestação e que serei informada e consultada antes de qualquer procedimento.</p>
    <p>Autorizo o registro e o uso dos meus dados de saúde somente para este acompanhamento, nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018), e sei que posso revogar esta autorização quando quiser.</p>
    <p>Estou ciente de que o contrato é mensal, com renovação automática até o fim do puerpério, e de que posso cancelá-lo conforme as condições do contrato.</p>
    <p>Caraguatatuba, ${dataPorExtenso(data)}.</p>
  </div>`;
}
const assinaturaHTML = g => (g.termo.assinatura
  ? `<img src="${seguro(g.termo.assinatura)}" alt="Assinatura de ${seguro(g.nome)}">`
  : `<span class="assinatura-nome">${seguro(g.nome)}</span>`);
