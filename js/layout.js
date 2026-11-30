/* =============================================================
   layout.js
   Partes comuns a todas as páginas: botões de tema claro/escuro,
   avisos (mensagens rápidas), "Restaurar exemplo" e a confirmação
   em dois cliques usada antes de apagar algo.
   ============================================================= */

/* ---------- Tema claro / escuro ---------- */
const CHAVE_TEMA = 'femina-tema';
const temaSalvo = () => { try { return localStorage.getItem(CHAVE_TEMA); } catch (e) { return null; } };

function aplicarTema(tema, guardar) {
  document.documentElement.setAttribute('data-tema', tema);
  document.querySelectorAll('[data-tema-opcao]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.temaOpcao === tema)));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', tema === 'escuro' ? '#1C1611' : '#F1EADA');
  if (guardar) { try { localStorage.setItem(CHAVE_TEMA, tema); } catch (e) { /* sem acesso ao armazenamento */ } }
}

aplicarTema(document.documentElement.getAttribute('data-tema') === 'escuro' ? 'escuro' : 'claro', false);
document.querySelectorAll('[data-tema-opcao]').forEach(b => b.addEventListener('click', () => aplicarTema(b.dataset.temaOpcao, true)));

// Sem escolha salva, o site acompanha o tema do aparelho quando ele muda.
if (window.matchMedia) {
  const sistema = window.matchMedia('(prefers-color-scheme: dark)');
  const acompanhar = e => { if (!temaSalvo()) aplicarTema(e.matches ? 'escuro' : 'claro', false); };
  if (sistema.addEventListener) sistema.addEventListener('change', acompanhar);
  else if (sistema.addListener) sistema.addListener(acompanhar);
}
// Se o tema mudar em outra aba, esta aba acompanha.
window.addEventListener('storage', e => {
  if (e.key === CHAVE_TEMA && (e.newValue === 'claro' || e.newValue === 'escuro')) aplicarTema(e.newValue, false);
});

/* ---------- Avisos rápidos ---------- */
let temporizadorAviso;
function avisar(mensagem) {
  const caixa = document.getElementById('aviso');
  if (!caixa) return;
  caixa.textContent = mensagem;
  caixa.classList.add('visivel');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => caixa.classList.remove('visivel'), 3200);
}
function avisarNaProximaPagina(mensagem) { try { sessionStorage.setItem('femina-aviso', mensagem); } catch (e) { /* ignora */ } }
function irPara(endereco, mensagem) {
  if (mensagem) avisarNaProximaPagina(mensagem);
  location.href = endereco;
}
const parametro = nome => new URLSearchParams(location.search).get(nome);

/* ---------- Confirmação em dois cliques ---------- */
function pedirConfirmacao(botao, texto, acao) {
  if (botao.dataset.confirmando === 'sim') { acao(); return; }
  const original = botao.innerHTML;
  botao.dataset.confirmando = 'sim';
  botao.textContent = texto;
  setTimeout(() => {
    if (botao.isConnected && botao.dataset.confirmando === 'sim') {
      botao.dataset.confirmando = '';
      botao.innerHTML = original;
    }
  }, 4000);
}

/* ---------- Mensagem vinda da página anterior e rodapé ---------- */
(function () {
  let mensagem = null;
  try { mensagem = sessionStorage.getItem('femina-aviso'); sessionStorage.removeItem('femina-aviso'); } catch (e) { mensagem = null; }
  if (mensagem) setTimeout(() => avisar(mensagem), 150);

  const restaurar = document.getElementById('restaurar');
  if (restaurar) {
    restaurar.addEventListener('click', () => pedirConfirmacao(restaurar, 'Toque de novo para confirmar', () => {
      restaurarExemplo();
      irPara('index.html', 'Dados de exemplo restaurados');
    }));
  }
})();
